const paths = {
  add: 'M12 5v14M5 12h14',
  search: 'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  reload: 'M20 4v6h-6M20 10a8.5 8.5 0 1 0 0 5',
  print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  check: 'M4 12l5 5L20 6',
  order: 'M7 4H4v17h16V4h-3M8 2h8v4H8zM8 11h8M8 15h5'
};
function icon(key) {
  return `<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}

// Each view owns its listeners. Ignore late responses after a route or account change.
export async function renderLedger(ctx) {
  const {root,config,user,lang,t,esc,money,api,go,active}=ctx;
  const staff=user.role==='staff';
  const status={
    new:t('Mpya','New'), working:t('Inaandaliwa','In progress'), ready:t('Tayari','Ready'),
    collected:t('Imekabidhiwa','Collected'), cancelled:t('Imeghairiwa','Cancelled')
  };
  const tabTitle=staff?t('Usimamizi wa oda','Order desk'):t('Oda zangu','My orders');
  const fmt=(time)=>new Intl.DateTimeFormat(lang==='sw'?'sw-TZ':'en-GB',{
    timeZone:'Africa/Dar_es_Salaam',day:'numeric',month:'short',year:'numeric',
    ...(time?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:{})
  });
  const stamp=fmt(true), day=fmt(false);
  const date=iso=>stamp.format(new Date(iso));
  const booked=o=>day.format(new Date(o.day+'T09:00Z'))+' · '+(o.slot==='am'?t('Asubuhi','Morning'):t('Alasiri','Afternoon'));
  const item=x=>esc(x[lang] || x.sw);
  const badge=o=>`<span class="lg-tag lg-${o.status}">${status[o.status]}</span>`;
  const balance=o=>o.status==='cancelled'?0:o.total-o.paid;
  const id=location.hash.startsWith('#order/')?location.hash.slice(7):'';
  const section=document.createElement('section');
  section.className='wrap lg-view';
  section.innerHTML=`<p role="status">${t('Inapakia oda…','Loading orders…')}</p>`;
  root.replaceChildren(section);
  const el=s=>section.querySelector(s);
  const current=()=>section.isConnected && active();
  const retry=t('Jaribu tena','Try again');
  const reload=t('Pakia upya','Refresh');
  const back=`<a class="lg-back" href="#orders">${icon('order')}${tabTitle}</a>`;
  const label=t('Salio','Balance');
  const paid=t('Imelipwa','Paid');
  const link=(route,title,ico='')=>`<a class="btn" href="#${route}">${ico?icon(ico):''}${title}</a>`;
  const refresh=()=>renderLedger(ctx);
  const fail=(error)=>{
    const missing=error.message==='missing'||error.message==='denied';
    section.innerHTML=`<div class="lg-empty" role="alert"><h1>${missing?t('Oda haipatikani','Order unavailable'):t('Oda hazikupakiwa','Could not load orders')}</h1>
      <p>${missing?t('Angalia namba ya oda au akaunti yako.','Check your order number or account.'):t('Hakiki muunganisho wako wa intaneti.','Check your connection.')}</p>
      ${missing?back:`<button class="btn">${icon('reload')}${retry}</button>`}</div>`;
    if(!missing)el('button').onclick=refresh;
  };
  function list(orders){
    const newOrder=link('book',t('Oda mpya','New order'),'add');
    section.innerHTML=`
      <div class="lg-heading">
        <div><span class="lg-label">${esc(config.name)}</span><h1>${tabTitle}</h1></div>
        <div class="lg-actions"><button type="button" class="btn outline" id="lg-reload">${icon('reload')}${reload}</button>${newOrder}</div>
      </div>
      ${orders.length?`<dl class="lg-stats"></dl>
        <div class="lg-tools">
          <label class="lg-find">${icon('search')}<input type="search" maxlength="80" placeholder="${t('Tafuta oda, jina au bidhaa','Search orders, names or items')}" aria-label="${t('Tafuta oda','Search orders')}"></label>
          <select aria-label="${t('Chuja oda','Filter orders')}">
            <option value="">${t('Oda zote','All orders')}</option>
            <option value="open">${t('Zinazoendelea','Active')}</option>
            <option value="due">${t('Zenye salio','Balance due')}</option>
            ${Object.entries(status).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}
          </select>
          <span role="status"></span>
        </div><div id="lg-rows"></div>`:`
          <div class="lg-empty">${icon('order')}<h2>${t('Bado hakuna oda','No orders yet')}</h2>
          <p>${t('Weka oda ya kwanza ili ufuatilie malipo na makabidhiano.','Create your first order to track payments and collection.')}</p></div>`}`;
    el('#lg-reload').onclick=refresh;
    if(!orders.length)return;
    const input=el('input'), filter=el('select');
    const open=o=>!['cancelled','collected'].includes(o.status);
    const records=orders.map(o=>({o,index:[o.id,o.customer,...o.items.map(i=>i[lang])].join(' ').toLowerCase()}));
    let limit=30;
    function show() {
      const needle=input.value.trim().toLowerCase(), kind=filter.value;
      const rows=records.filter(({o,index})=>index.includes(needle) && (
        kind==='open'?open(o):kind==='due'?balance(o)>0:!kind||o.status===kind
      )).map(r=>r.o);
      const stats=[
        [t('Zinazoendelea','Active'),rows.filter(open).length],
        [t('Tayari','Ready'),rows.filter(o=>o.status==='ready').length],
        [paid,money(rows.reduce((n,o)=>n+o.paid,0))],
        [label,money(rows.reduce((n,o)=>n+balance(o),0))]
      ];
      el('dl').innerHTML=stats.map(([k,n])=>`<div><dt>${k}</dt><dd>${n}</dd></div>`).join('');
      el('[role=status]').textContent=t('Oda','Orders')+' · '+rows.length;
      if(!rows.length){
        el('#lg-rows').innerHTML=`<div class="lg-empty"><p>${t('Hakuna oda iliyopatikana.','No orders found.')}</p><button class="btn outline">${t('Onyesha zote','Show all orders')}</button></div>`;
        el('#lg-rows button').onclick=()=>{input.value=filter.value='';show();input.focus()};
        return;
      }
      const cols=[t('Oda na mteja','Order and customer'),t('Miadi','Appointment'),t('Hali','Status'),t('Jumla','Total'),label];
      el('#lg-rows').innerHTML=`<div class="lg-table">
        <div class="lg-columns lg-label" aria-hidden="true">${cols.map(k=>`<span>${k}</span>`).join('')}</div>
        ${rows.slice(0,limit).map(o=>`<a class="lg-columns" href="#order/${encodeURIComponent(o.id)}">
          <span><b>#${esc(o.id)}</b><small>${esc(o.customer)}</small></span>
          <span>${booked(o)}</span><span>${badge(o)}</span>
          <span><small>${cols[3]}</small>${money(o.total)}</span>
          <span><small>${label}</small><b>${o.status==='cancelled'?'—':money(balance(o))}</b></span>
        </a>`).join('')}</div>
        ${limit<rows.length?`<button class="btn outline lg-more">${t('Onyesha zaidi','Show more')}</button>`:''}`;
      const more=el('.lg-more');
      if(more)more.onclick=()=>{const next=limit;limit+=30;show();section.querySelectorAll('a.lg-columns')[next]?.focus()};
    }
    filter.onchange=input.oninput=()=>{limit=30;show()};
    show();
  }
  function detail(o,message='') {
    const due=balance(o), cancelled=o.status==='cancelled';
    const closed=cancelled || o.status==='collected';
    const canCancel=!o.paid && (o.status==='new'||(staff && o.status==='working'));
    const advance={
      new:t('Anza kazi','Start work'),
      working:t('Weka tayari','Mark ready'),
      ready:t('Kabidhi oda','Confirm collection')
    }[o.status];
    const gate=o.status==='ready' && due>0;
    const stages=['new','working','ready','collected'];
    const pay=t('Rekodi malipo','Record payment');
    const cancel=t('Ghairi oda','Cancel order');
    const payEvents=o.events.filter(event=>event.action==='pay');
    const line=(key,value,extra='')=>`<div class="lg-line ${extra}"><span>${key}</span><b>${value}</b></div>`;
    const receipt=`
      <div class="lg-print-head"><h2>${esc(config.name)}</h2><p>${esc(config.city)}</p>
        <b>${cancelled?t('Oda iliyoghairiwa','Cancelled order'):o.paid?t('Nakala ya risiti','Receipt copy'):t('Nakala ya oda','Order copy')}</b>
        <p>#${esc(o.id)} · ${status[o.status]}</p><p>${date(o.created)}</p><p>${esc(o.customer)}</p></div>
      ${o.items.map(x=>line(`<b>${item(x)}</b><small>${x.qty} × ${money(x.price)}</small>`,money(x.qty*x.price))).join('')}
      ${line(t('Jumla','Total'),money(o.total),'lg-border')}
      ${payEvents.map(e=>line(date(e.at),money(e.amount),'lg-print-only')).join('')}
      ${line(paid,money(o.paid))}
      ${line(cancelled?t('Imeghairiwa','Cancelled'):label,money(due),'lg-due')}
      ${cancelled?'':`<small class="lg-print-only">${booked(o)} · EAT</small>`}`;
    const events=[...o.events].reverse().map(e=>{
      const title=e.action==='create'?t('Oda imewekwa','Order placed'):
        e.action==='pay'?t('Malipo','Payment')+' · '+money(e.amount):status[e.status];
      return `<li><b>${title}</b><time datetime="${esc(e.at)}">${date(e.at)}</time></li>`;
    }).join('');
    section.innerHTML=`
      <div class="lg-heading">${back}
        <div class="lg-actions"><button class="btn outline" id="lg-reload">${icon('reload')}${reload}</button>
        <button class="btn outline" id="lg-print">${icon('print')}${t('Chapisha','Print')}</button></div>
      </div>
      <div class="lg-detail">
        <div>
          <div class="lg-name"><h1>#${esc(o.id)}</h1>${badge(o)}</div>
          <p class="lg-person">${esc(o.customer)}</p>
          <p>${booked(o)} · ${esc(config.city)}</p>
          ${cancelled?'':`<ol class="lg-steps">${stages.map((stage,i)=>`<li class="${i<=stages.indexOf(o.status)?'lg-done':''}" ${stage===o.status?'aria-current="step"':''}>${status[stage]}</li>`).join('')}</ol>`}
          ${o.note?`<div class="lg-note"><b>${t('Maelezo ya oda','Order notes')}</b><p>${esc(o.note)}</p></div>`:''}
          <div class="lg-desktop-history"><h2>${t('Historia ya oda','Order history')}</h2><ul class="lg-history">${events}</ul></div>
        </div>
        <div class="lg-paper">
          <h2>${t('Muhtasari wa oda','Order summary')}</h2>
          <div class="lg-receipt">${receipt}</div>
          <div class="lg-control">
            ${staff && due?`<form id="lg-form"><label for="lg-amount">${t('Kiasi kilichopokelewa','Amount received')} (TSh)</label>
              <input id="lg-amount" type="text" inputmode="numeric" autocomplete="off" pattern="[0-9]+" maxlength="16" placeholder="${due}" required>
              <button class="btn" type="submit">${pay}</button></form>`:''}
            ${staff && !closed && !gate?`<button class="btn ${due?'outline':''}" id="lg-advance">${advance}</button>`:''}
            ${gate?`<p>${t('Maliza malipo kabla ya kukabidhi oda.','Settle the balance before collection.')}</p>`:''}
            ${canCancel?`<button class="btn ghost" id="lg-cancel">${cancel}</button>`:''}
            ${closed?link('book',t('Oda mpya','New order'),'add'):''}
          </div>
          <div id="lg-feedback" tabindex="-1" role="status">${esc(message)}</div>
          <div class="lg-mobile-history"><h2>${t('Historia ya oda','Order history')}</h2><ul class="lg-history">${events}</ul></div>
        </div>
      </div>
      <dialog class="lg-confirm" aria-labelledby="lg-title">
        <h2 id="lg-title"></h2>
        <p id="lg-desc"></p>
        <div class="lg-actions">
          <button class="btn outline" id="lg-no">${t('Rudi','Go back')}</button>
          <button class="btn" id="lg-yes">${icon('check')}${t('Thibitisha','Confirm')}</button>
        </div>
      </dialog>`;
    const feedback=el('#lg-feedback');
    if(message)feedback.focus({preventScroll:true});
    const print=el('#lg-print');
    print.onclick=()=>window.print();
    el('#lg-reload').onclick=refresh;
    const modal=el('dialog');
    el('#lg-no').onclick=()=>modal.close();
    let busy=false;
    function confirm(action,title,amount){
      if(busy)return;
      el('#lg-title').textContent=title+'?';
      el('#lg-desc').textContent=action==='pay'?
        t('Rekodi fedha ulizopokea tu. Salio jipya litakuwa ','Record only money already received. New balance will be ')+money(due-amount)+'.':
        action==='cancel'?t('Hutaweza kurudisha oda hii.','This cancellation is permanent.'):
        '#'+o.id+' · '+o.customer;
      const payload={key:crypto.randomUUID(),version:o.version,action,amount};
      el('#lg-yes').onclick=()=>{modal.close();save(payload)};
      modal.showModal();
      el('#lg-no').focus();
    }
    const amount=el('#lg-amount');
    if(amount){
      amount.oninput=()=>amount.setCustomValidity('');
      el('#lg-form').onsubmit=e=>{
        e.preventDefault();
        const n=Number(amount.value);
        if(!Number.isSafeInteger(n)||n<1||n>due){
          amount.setCustomValidity(t('Kiasi kiwe kati ya 1 na ','Use an amount between 1 and ')+due);
          amount.reportValidity();
          return;
        }
        confirm('pay',pay+' · '+money(n),n);
      };
    }
    if(el('#lg-advance'))el('#lg-advance').onclick=()=>confirm('advance',advance);
    if(el('#lg-cancel'))el('#lg-cancel').onclick=()=>confirm('cancel',cancel);
    async function save(payload){
      if(busy || !current())return;
      busy=true;
      section.querySelectorAll('button,input').forEach(x=>x.disabled=true);
      feedback.textContent=t('Inahifadhi…','Saving…');
      try {
        const {order}=await api('orders/'+encodeURIComponent(o.id),payload);
        if(current())detail(order,t('Mabadiliko yamehifadhiwa.','Changes saved.'));
      } catch(error) {
        if(!current())return;
        busy=false;
        el('#lg-reload').disabled=false;
        const stale=['conflict','balance','invalid','denied','missing','duplicate','login'].includes(error.message);
        feedback.innerHTML=`<p role="alert">${stale?t('Oda imebadilika au hatua haikuruhusiwa. Pakia hali ya sasa.','Order changed or action not allowed. Refresh for current details.'):
          t('Hakuna uthibitisho. Hakiki muunganisho kisha ujaribu ombi lilelile.','No confirmation. Check your connection and retry this same request.')}</p>
          <button class="btn outline">${stale?reload:retry}</button>`;
        // A missing acknowledgement must not create a second payment.
        feedback.querySelector('button').onclick=stale?refresh:()=>save(payload);
        feedback.focus();
      }
    }
  }
  try {
    if(id){
      const {order}=await api('orders/'+encodeURIComponent(id));
      if(current())detail(order);
    }else{
      const {orders}=await api('orders');
      if(current())list(orders);
    }
  } catch(e){if(current())fail(e)}
}
