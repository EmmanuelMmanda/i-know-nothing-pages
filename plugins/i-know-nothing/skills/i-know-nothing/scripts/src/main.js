import { renderLanding } from './landing.js'
import { renderLedger } from './ledger.js'

const app = document.getElementById('app')
const scope = 'store:' + location.pathname + ':'
const memory = new Map()
const storage = {
  get(key) {
    if(memory.has(key))return JSON.parse(memory.get(key))
    try { return JSON.parse(sessionStorage.getItem(scope + key)) } catch { return null }
  },
  set(key, data) {
    const value=JSON.stringify(data)
    memory.set(key,value)
    try { sessionStorage.setItem(scope + key,value) } catch { /* Keep this page usable if tab storage is blocked. */ }
  }
}
let lang = storage.get('lang') === 'en' ? 'en' : 'sw'
let config, user, revision = 0, pending = false
const remember = target => storage.set('resume',target)
let authBus
try { authBus = new BroadcastChannel(scope+'session') } catch { /* The server checks the session on each request. */ }
const t = (sw,en) => lang === 'sw' ? sw : en
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c])
const money = amount => 'TSh ' + Number(amount).toLocaleString('en-US')
const slotName = slot => slot === 'am' ? t('Asubuhi','Morning') : t('Alasiri','Afternoon')
const dayAt = offset => new Date(Date.now()+10800000+offset*86400000).toISOString().slice(0,10)
const showDay = day => new Date(day+'T12:00:00Z').toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', {weekday:'short',month:'long',day:'numeric',year:'numeric',timeZone:'Africa/Dar_es_Salaam'})
const icon = name => {
  const path = {
    person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
    bag:'M4 8h16l1 13H3L4 8ZM8 10V7a4 4 0 0 1 8 0v3',
    orders:'M5 3h14v18l-3-2-4 2-4-2-3 2ZM9 9h6m-6 4h4',
    plus:'M5 12h14m-7-7v14',minus:'M5 12h14',
    tick:'m4 12 5 5L20 6',
    sun:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    moon:'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',
    wave:'M2 9c6-11 14 11 20 0M2 15c6-11 14 11 20 0',
    shop:'M4 12v9h16v-9M2 8l2-5h16l2 5q-2 6-7 1-3 5-6 0-5 5-7-1Zm8 13v-6h4v6',
    shirts:'m3 5 5-2q4 5 8 0l5 2 2 6-5 2v8H6v-8l-5-2 2-6Z',
    edit:'M14 6l4 4m-2-6a3 3 0 0 1 4 4L8 20l-5 1 1-5Z'
  }[name]
  return `<svg aria-hidden="true" class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>`
}

const blank = () => ({qty:{}, day:dayAt(1), slot:'am', note:'', customer:'', key:crypto.randomUUID(), owner:null})
let draft = blank()
const chosen = () => config.items.filter(p => draft.qty[p.id] > 0)
const count = () => chosen().reduce((n,p)=> n + draft.qty[p.id],0)
const total = () => chosen().reduce((n,p)=> n + draft.qty[p.id]*p.price,0)
function save(edit=false) {
  if(edit) draft.key = crypto.randomUUID()
  draft.owner = user?.id ?? null
  storage.set('draft',draft)
}
function restore(){
  const d=storage.get('draft')
  draft=blank()
  if(!d || (d.owner !== null && d.owner!==user?.id) || typeof d.qty !== 'object' || !d.qty)return
  for(const {id} of config.items)if(Number.isInteger(d.qty[id]) && d.qty[id]>0 && d.qty[id]<=99)draft.qty[id]=d.qty[id]
  if(typeof d.day==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d.day))draft.day=d.day
  if(d.slot==='pm')draft.slot='pm'
  if(typeof d.note==='string')draft.note=d.note.slice(0,200)
  if(user?.role==='staff' && typeof d.customer==='string')draft.customer=d.customer.slice(0,60)
  if(typeof d.key==='string' && /^[a-f0-9-]{36}$/i.test(d.key))draft.key=d.key
  save()
}
const routeNow = () => location.hash.slice(1) || 'home'
function go(route){
  if(routeNow()===route)render()
  else location.hash=route
}
function replace(route) {
  history.replaceState(null,'','#'+route)
  render()
}
function errorText(code) {
  return ({
    credentials: t('Jina la mtumiaji au nenosiri si sahihi. Jaribu tena.','Check your username and password and try again.'),
    invalid: t('Kagua taarifa ulizoweka kisha ujaribu tena.','Check your details and try again.'),
    duplicate: t('Jina hili la mtumiaji linatumika. Chagua lingine au ingia.','That username is taken. Choose another one or sign in.'),
    limit: t('Umejaribu mara nyingi. Subiri kidogo kisha ujaribu tena.','Too many attempts. Wait a little before trying again.'),
    denied: t('Huna ruhusa ya kufanya hivyo.','Your account cannot complete this action.'),
    conflict: t('Taarifa zimebadilika. Kagua oda zako kabla ya kujaribu tena.','Details changed. Check your orders before trying again.'),
    login: t('Ingia tena ili kuendelea.','Sign in again to continue.')
  })[code] || t('Imeshindikana kupata uthibitisho. Kagua mtandao kisha ujaribu tena.','No confirmation received. Check your connection and retry.')
}
async function api(route,body){
  const response = await fetch('./api/'+route, {
    method:body ? 'POST':'GET', cache:'no-store', credentials:'same-origin',
    headers:body ? {'Content-Type':'application/json','X-IKN':'1'}:{},
    body:body ? JSON.stringify(body):undefined,
    signal:AbortSignal.timeout(20000)
  }).catch(()=>{throw Error('network')})
  const data = await response.json().catch(()=>{throw Error('network')})
  if(!response.ok){
    if((response.status===401 || data.error==='login') && route.startsWith('orders')){
      if(user)remember(routeNow())
      user=null
      draft=blank()
      replace('login')
    }
    throw Error(data.error || 'network')
  }
  return data
}
function displayError(root,message){
  const box=root.querySelector('[data-error]')
  if(box){box.textContent=message;box.hidden=false;box.focus()}
}
const warning='<p class="ui-error" data-error role="alert" tabindex="-1" hidden></p>'
async function submit(root,run){
  if(pending)return
  pending=true
  app.setAttribute('aria-busy','true')
  const targets=[...root.querySelectorAll('button,input,textarea')].filter(el=>!el.disabled)
  const box=root.querySelector('[data-error]')
  if(box)box.hidden=true
  const live=root.querySelector('[data-progress]')
  if(live)live.textContent=t('Subiri kidogo…','Please wait…')
  targets.forEach(el=>el.disabled=true)
  try{await run()}catch(err){displayError(root,errorText(err.message))}
  finally{
    pending=false
    app.removeAttribute('aria-busy')
    targets.forEach(el=>el.disabled=false)
    if(live)live.textContent=''
  }
}
const feedback = warning+'<span data-progress class="ui-progress" role="status"></span>'
function brand(){
  return `<a class="ui-brand" href="#home"><span class="ui-mark">${icon(config.kind==='shop'?'shop':'wave')}</span><span>${esc(config.name)}</span></a>`
}
function navigation(route){
  const dash=user?.role==='staff'
  const bookLabel=t('Oda mpya','New order')
  const accountLabel=user ? t('Akaunti','Account'):t('Ingia','Sign in')
  const nav=(target,content,cls='')=>`<a class="${cls}" href="#${target}" ${route===target?'aria-current="page"':''}>${content}</a>`
  return `<header class="ui-top"><div class="wrap ui-nav">
    ${brand()}
    <nav aria-label="${t('Kurasa','Navigation')}">
      ${nav('home',t('Mwanzo','Home'),'ui-home')}
      ${nav('orders',icon('orders')+(dash?t('Oda zote','All orders'):t('Oda zangu','My orders')))}
      ${nav('book',icon('bag')+bookLabel+`<b data-cart ${count()?'':'hidden'}>${count()}</b>`,'ui-new')}
    </nav>
    <div class="ui-tools">
      <button type="button" class="ui-lang" data-lang lang="${t('en','sw')}">${t('English','Kiswahili')}</button>
      ${nav(user?'account':'login',icon('person')+accountLabel,'ui-account')}
    </div></div></header>`
}
function footer(){
  const other=config.hosted && /^\/[a-z\d-]+\/$/i.test(config.other || '')
  return `<footer class="ui-foot"><div class="wrap"><span>${esc(config.name)} · ${esc(config.city)}</span>
    ${other?`<a href="${esc(config.other)}">${t('Jaribu tovuti nyingine','Try the other design')}</a>`:''}
    <a href="${user ? '#account':'#staff'}">${user?t('Akaunti yangu','My account'):t('Ingia kama mhudumu','Staff sign in')}</a>
    </div></footer>`
}
function account(root){
  root.innerHTML=`<div class="wrap ui-inner"><section class="ui-profile">
    <div class="ui-id">${icon(user.role==='staff'?'shop':'person')}<div><p class="eyebrow">${user.role==='staff'?t('Mhudumu','Staff'):t('Mteja','Customer')}</p><h1>${esc(user.name)}</h1></div></div>
    <div class="ui-options"><a href="#orders" class="btn">${icon('orders')}${user.role==='staff'?t('Oda zote','All orders'):t('Oda zangu','My orders')}</a>
    <a class="btn outline" href="#book">${icon('bag')}${t('Oda mpya','New order')}</a></div>
    <p class="muted">${config.hosted?t('Ukifunga eneo hili, utaendelea kuwa umeingia kwenye ChatGPT.','Closing this workspace keeps you signed in to ChatGPT.'):t('Ukitoka, oda ambazo hujatuma zitafutwa kwenye kichupo hiki.','Signing out clears any unsent order in this tab.')}</p>
    ${feedback}<button class="btn ghost" id="ui-out">${config.hosted?t('Funga eneo hili','Close workspace'):t('Toka','Sign out')}</button>
    </section></div>`
  root.querySelector('#ui-out').onclick=()=>submit(root,async()=>{
    await api('logout',{})
    user=null;remember('');draft=blank();save()
    authBus?.postMessage('changed')
    replace(config.hosted?'login':'home')
  })
}
function auth(root,route){
  const register=route==='register', staff=route==='staff', hosted=config.hosted
  const title=hosted?t('Chagua nafasi yako','Choose your role'):register?t('Fungua akaunti','Create account'):staff?t('Ingia kama mhudumu','Staff sign in'):t('Karibu tena','Welcome back')
  const hint=hosted?t('Umeingia kwa ChatGPT. Chagua jinsi utakavyotumia duka hili la majaribio.','Signed in with ChatGPT. Choose how to use this private test store.'):
    register?t('Tumia akaunti hii kuweka oda na kufuatilia hatua zake.','Use this account to place and track your orders.'):
    staff?t('Tumia akaunti uliyopata kutoka kwa msimamizi wa duka.','Use the account provided by the store owner.'):
    t('Ingia ili kuweka oda au kuona maendeleo ya oda zako.','Sign in to place an order or follow its progress.')
  const alt=register?t('Una akaunti?','Have an account?'):t('Mteja mpya?','New customer?')
  root.innerHTML=`<div class="wrap ui-inner"><div class="ui-access">
    <aside><span class="ui-mark">${icon(config.kind==='shop'?'shop':'wave')}</span><div><h2>${esc(config.name)}</h2>
    <p>${esc(config.city)}</p></div>${count()?`<p class="ui-saved">${t('Oda yako inakusubiri','Your order so far')} · ${money(total())}</p>`:''}</aside>
    <div class="ui-form"><h1>${title}</h1><p class="muted">${hint}</p>
    ${hosted?`
      <button class="btn" data-role="customer">${icon('person')}${t('Ingia kama mteja','Continue as customer')}</button>
      <button class="btn outline" data-role="staff">${icon('shop')}${t('Ingia kama mhudumu','Continue as staff')}</button>
      ${feedback}`:`
      <form id="ui-login">
        ${register?`<label>${t('Jina lako','Display name')}<input name="name" autocomplete="nickname" minlength="2" maxlength="60" required></label>`:''}
        <label>${t('Jina la mtumiaji','Username')}<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="40" pattern="[A-Za-z0-9_.\\-]{3,40}" required>
          ${register?`<small>${t('Herufi 3 hadi 40. Tumia A–Z, a–z, 0–9, nukta, _ au -','3–40 characters using A–Z, a–z, 0–9, dots, _ or -')}</small>`:''}</label>
        <label>${t('Nenosiri','Password')}<input name="password" type="password" autocomplete="${register?'new-password':'current-password'}" minlength="12" maxlength="128" required>
          <small>${t('Angalau herufi 12','At least 12 characters')}</small></label>
        ${feedback}<button type="submit" class="btn">${register?t('Fungua akaunti','Create account'):t('Ingia','Sign in')}</button>
      </form>
      <p>${alt} <a href="#${register?'login':'register'}">${register?t('Ingia','Sign in'):t('Fungua akaunti','Create account')}</a></p>`}
    </div></div></div>`
  const finish = body=>submit(root, async()=>{
    const result=await api(register && !hosted?'register':'login',body)
    user=result.user
    if(!user)throw Error('login')
    if(!count() || (draft.owner!==null && draft.owner!==user.id))restore()
    save()
    authBus?.postMessage('changed')
    const target=storage.get('resume')
    remember('')
    replace(target || (count()?'book':'orders'))
  })
  if(hosted)root.querySelectorAll('[data-role]').forEach(btn=>btn.onclick=()=>finish({role:btn.dataset.role}))
  else root.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const values=Object.fromEntries(new FormData(e.currentTarget))
    values.username=values.username.trim()
    if(register)values.name=values.name.trim()
    finish(values)
  }
}

function summary(editable){
  return `<div data-summary aria-live="polite">
    <div class="ui-between"><h2>${t('Oda yako','Your order')}</h2>
    ${editable?`<a class="ui-link" href="#book">${icon('edit')}${t('Badili','Edit')}</a>`:''}</div>
    ${count()?chosen().map(p=>`<div class="ui-sum"><span>${draft.qty[p.id]} × ${esc(p[lang])}</span><strong>${money(p.price*draft.qty[p.id])}</strong></div>`).join(''):
      `<p class="muted">${t('Ongeza bidhaa au huduma ili uone gharama hapa.','Choose an item to see the price here.')}</p>`}
    <div class="ui-sum ui-total"><b>${t('Jumla','Total')}</b><output>${money(total())}</output></div>
    </div>`
}
function products(){
  return `<div class="ui-list">${config.items.map((p,i)=>{
    const n=draft.qty[p.id]||0,label=esc(p[lang])
    return `<div class="ui-row" data-line="${i}">
      <div class="ui-item"><span class="ui-tile">${icon(config.kind==='shop'?'bag':'shirts')}</span>
      <div><strong>${label}</strong><span class="muted">${money(p.price)}</span></div></div>
      <div class="ui-count">
        <button type="button" data-delta="-1" ${n?'':'disabled'} aria-label="${t('Punguza','Remove')} ${label}">${icon('minus')}</button>
        <input type="text" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" autocomplete="off" required value="${n}" aria-label="${t('Idadi','Quantity')} · ${label}">
        <button type="button" data-delta="1" ${n===99?'disabled':''} aria-label="${t('Ongeza','Add')} ${label}">${icon('plus')}</button>
      </div></div>`
  }).join('')}</div>`
}
function scheduleFields(){
  return `<div class="ui-fields">
    ${user?.role==='staff'?`<label>${t('Jina la mteja','Customer name')}<input name="customer" value="${esc(draft.customer)}" autocomplete="off" maxlength="60" required></label>`:''}
    <label>${t('Tarehe ya kufika','Visit date')}<input type="date" name="day" value="${esc(draft.day)}" required min="${dayAt(0)}" max="${dayAt(30)}"></label>
    <fieldset><legend>${t('Muda unaopendelea','Preferred time')}</legend><div class="ui-slots">
      ${['am','pm'].map(slot=>`<label><input type="radio" name="slot" value="${slot}" ${draft.slot===slot?'checked':''}>
        ${icon(slot==='am'?'sun':'moon')}${slotName(slot)}</label>`).join('')}
    </div></fieldset>
    <label>${t('Maelezo ya ziada (si lazima)','Note (optional)')}<textarea name="note" rows="3" maxlength="200">${esc(draft.note)}</textarea>
      <small>${t('Usiweke taarifa nyeti. Herufi zisizozidi 200.','Leave out sensitive information. Up to 200 characters.')}</small></label></div>`
}
function reviewInfo(){
  const details=[
    [t('Mteja','Customer'),user.role==='staff'?draft.customer:user.name],
    [t('Tarehe','Date'),showDay(draft.day)],
    [t('Muda','Time'),slotName(draft.slot)],
    [t('Eneo','Location'),config.city],
    [t('Maelezo','Note'),draft.note]
  ]
  return `<div class="ui-check"><div class="ui-between"><h2>${t('Taarifa za oda','Order details')}</h2>
    <a class="ui-link" href="#schedule">${icon('edit')}${t('Badili','Edit')}</a></div>
    <dl>${details.filter(([,v])=>v).map(([label,value])=>`<dt>${label}</dt><dd>${esc(value)}</dd>`).join('')}</dl>
    <p class="ui-hint">${t('Lipa dukani. Utapata namba ya oda ya kufuatilia hali yake.','Pay at the counter. You will receive a reference to track your order.')}</p></div>`
}
function validSchedule(){
  return draft.day>=dayAt(0) && draft.day<=dayAt(30) && (user?.role!=='staff' || !!draft.customer.trim())
}
function booking(root,route){
  const labels=[config.kind==='shop'?t('Bidhaa','Products'):t('Huduma','Services'),t('Ratiba','Visit'),t('Hakiki','Review')]
  const routes=['book','schedule','review']
  const step=routes.indexOf(route)
  const title=step===0?(config.kind==='shop'?t('Chagua bidhaa','Choose products'):t('Chagua huduma','Choose services')):
    step===1?t('Utafika lini?','When will you visit?'):t('Hakiki oda','Review your order')
  const message=step===0?t('Weka idadi. Gharama zitajumlishwa hapa.','Choose quantities to see your total.'):
    step===1?t('Chagua siku na muda unaokufaa kufika dukani.','Choose a preferred day and time to visit the shop.'):
    t('Hakikisha idadi, bei na tarehe ni sahihi kabla ya kutuma.','Check the quantities, prices and date before placing the order.')
  const steps=labels.map((label,i)=>{
    const text=`<span>${i<step?icon('tick'):i+1}</span>${label}`
    return i<step?`<a href="#${routes[i]}">${text}</a>`:`<div ${i===step?'aria-current="step"':''}>${text}</div>`
  })
  const action=step===0?t('Chagua tarehe','Choose date'):step===1?
    (user?t('Hakiki oda','Review order'):t('Ingia na uhakiki','Sign in to review')):t('Thibitisha oda','Place order')
  root.innerHTML=`<div class="wrap ui-inner"><div class="ui-bookhead">
    <div><h1>${title}</h1><p class="muted">${message}</p></div>
    <div class="ui-steps">${steps.join('')}</div></div>
    <form class="ui-grid">
      <section class="ui-panel">${step===0?products():step===1?scheduleFields():reviewInfo()}</section>
      <aside class="ui-panel ui-aside">${summary(step>0)}
        ${feedback}
        <button type="submit" class="btn" ${count()?'':'disabled'}>${action}</button>
        <a class="btn ghost" href="#${routes[step-1]||'home'}">${step===0?t('Rudi mwanzo','Back home'):t('Rudi nyuma','Back')}</a>
      </aside>
    </form></div>`
  const form=root.querySelector('form')
  const next=form.querySelector('[type=submit]')
  function redrawSummary(){
    root.querySelector('[data-summary]').outerHTML=summary(false)
    const cart=document.querySelector('[data-cart]')
    cart.textContent=count()
    cart.hidden=!count()
    next.disabled=!count()
  }
  form.querySelectorAll('[data-line]').forEach(row=>{
    const p=config.items[Number(row.dataset.line)]
    const field=row.querySelector('input')
    const [minus,plus]=row.querySelectorAll('button')
    function adjust(n){
      if((draft.qty[p.id]||0)!==n){draft.qty[p.id]=n;save(true)}
      minus.disabled=n===0
      plus.disabled=n===99
      redrawSummary()
    }
    field.onfocus=()=>field.select()
    field.oninput=()=>{
      if(!/^\d{0,2}$/.test(field.value)){
        field.value=String(draft.qty[p.id]||0)
        displayError(root,t('Tumia namba kutoka 0 hadi 99.','Enter a number from 0 to 99.'))
        return
      }
      form.querySelector('[data-error]').hidden=true
      adjust(Number(field.value))
    }
    field.onblur=()=>field.value=String(draft.qty[p.id]||0)
    for(const btn of [minus,plus])btn.onclick=()=>{
      field.value=String((draft.qty[p.id]||0)+Number(btn.dataset.delta))
      field.oninput()
    }
  })
  if(step===1)form.oninput=e=>{
    const {name,value}=e.target
    if(['note','customer','day','slot'].includes(name) && draft[name]!==value){
      draft[name]=value
      save(true)
    }
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(!count())return
    if(step===0)return go('schedule')
    if(!validSchedule()){
      if(step===2)return replace('schedule')
      displayError(root,t('Kagua tarehe na jina la mteja.','Check the visit date and customer name.'))
      return
    }
    if(step===1)return go('review')
    submit(root,async()=>{
      const {key,day,slot,note}=draft
      const items=chosen().map(p=>({id:p.id,qty:draft.qty[p.id]}))
      const input={key,items,day,slot,note}
      if(user.role==='staff')input.customer=draft.customer.trim()
      const actual=(await api('session')).user
      if(!actual || actual.id!==user.id || actual.role!==user.role){
        user=actual
        if(user){restore();replace('account')}
        else {remember('review');draft=blank();replace('login')}
        return
      }
      const {order}=await api('orders',input)
      if(!order?.id)throw Error('network')
      if(draft.key===key){draft=blank();save()}
      replace('order/'+order.id)
    })
  }
}
function render(){
  if(!config)return
  const route=routeNow()
  if(!/^(?:home|book|schedule|review|login|register|staff|account|orders|order\/[A-F0-9]{12})$/.test(route))return replace('home')
  if(['schedule','review'].includes(route)&&!count())return replace('book')
  if(route==='review'&&!validSchedule())return replace('schedule')
  if(!user && (['review','account','orders'].includes(route)||route.startsWith('order/'))){
    remember(route)
    return replace('login')
  }
  if(user && ['login','register','staff'].includes(route))return replace(user.role==='staff'?'orders':'account')
  if(!['login','register','staff'].includes(route))remember('')
  const current=++revision
  document.documentElement.lang=lang
  document.documentElement.dataset.theme=config.variant
  const subtitles={book:t('Oda mpya','New order'),schedule:t('Ratiba','Visit'),review:t('Hakiki','Review'),orders:t('Oda','Orders'),
    account:t('Akaunti','Account'),register:t('Fungua akaunti','Create account'),login:t('Ingia','Sign in'),staff:t('Mhudumu','Staff')}
  document.title=route==='home'?config.name:(subtitles[route]||t('Oda','Order'))+' · '+config.name
  app.innerHTML=navigation(route)+'<main id="view" tabindex="-1"></main>'+footer()
  const root=app.querySelector('main')
  const ctx={root,config,user,lang,api,t,esc,money,go,render,active:()=>current===revision,add:id=>{
    const p=config.items.find(item=>item.id===id)
    if(p && (draft.qty[id]||0)<99){draft.qty[id]=(draft.qty[id]||0)+1;save(true)}
    go('book')
  }}
  if(route==='home')renderLanding(ctx)
  else if(route==='orders'||route.startsWith('order/'))renderLedger(ctx)
  else if(route==='account')account(root)
  else if(['login','register','staff'].includes(route))auth(root,route)
  else booking(root,route)
  app.querySelector('[data-lang]').onclick=()=>{
    const fields=[...root.querySelectorAll('#ui-login input')].map(input=>[input.name,input.value])
    lang=t('en','sw')
    storage.set('lang',lang)
    render()
    for(const [name,value] of fields){const input=app.querySelector('#ui-login [name="'+name+'"]');if(input)input.value=value}
  }
  root.focus({preventScroll:true})
  window.scrollTo(0,0)
}
async function start(){
  const current=++revision
  config=null
  app.innerHTML=`<p class="ui-loading" role="status">${t('Inapakia…','Loading…')}</p>`
  try{
    const [settings,session]=await Promise.all([
      fetch('./config.json',{cache:'no-store',signal:AbortSignal.timeout(15000)}).then(r=>r.json()),api('session')
    ])
    if(current!==revision)return
    config=settings
    user=session.user
    restore()
  }catch{
    if(current!==revision)return
    app.innerHTML=`<div class="ui-loading"><p role="alert">${errorText('network')}</p><button class="btn">${t('Jaribu tena','Retry')}</button></div>`
    app.querySelector('button').onclick=start
    return
  }
  render()
}
window.addEventListener('hashchange',render)
window.addEventListener('pageshow',e=>{if(e.persisted)start()})
app.addEventListener('click', e=>{if(pending){e.preventDefault();e.stopPropagation()}},true)
if(authBus)authBus.onmessage=()=>{ if(!pending)start() }
start()
