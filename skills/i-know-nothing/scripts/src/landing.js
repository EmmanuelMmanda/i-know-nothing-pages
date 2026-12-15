export function renderLanding({root,config,lang,t,esc,money,user,add}){
 const laundry=config.kind==='laundry';
 const press=config.variant==='press';
 const city=esc(config.city),place=esc(config.name);
 const start=t('Anza oda','Start an order');
 const last=user?t('Oda zangu','My orders'):t('Fuatilia oda','Track an order');
 const title=laundry?(press?t('Kila vazi lina hadithi yake.','Every piece has a story.'):t('Nguo safi.','Fresh clothes.')):t('Kila unachohitaji.','Just what you need.');
 const second=laundry?t('Muda wako.','More time.'):t('Kwa wakati.','On your time.');
 const text=laundry?t('Chagua nguo na muda wa kuzileta. Fuatilia oda yako hadi nguo ziwe tayari kuchukuliwa.','Choose your garments and a drop-off time. Track your order until it’s ready to collect.'):t('Chagua bidhaa, panga muda na ufuatilie oda yako mpaka siku ya kuchukua.','Pick your items, set a time and follow the order through collection.');
 const process=laundry?t(['Chagua nguo','Leta dukani','Chukua zikiwa safi'],['Choose garments','Drop them off','Collect fresh laundry']):t(['Chagua bidhaa','Thibitisha oda','Chukua dukani'],['Choose items','Confirm order','Collect in store']);
 const details=laundry?t(['Angalia bei na jumla kabla ya kuagiza.','Njoo na namba ya oda wakati uliochagua.','Angalia hali ya oda na salio kabla ya kurudi.'],['See each price and the total before ordering.','Bring your order number at the time you selected.','Check progress and any balance before returning.']):t(['Weka idadi na uhakiki jumla.','Angalia tarehe na muda uliochagua.','Angalia hali ya oda na salio kabla ya kuja.'],['Check quantities and totals.','Review the date and preferred time.','Check order status and balance before you visit.']);
 const action=`<div class="front-ctas"><a class="btn ${press?'':'accent'}" href="#book">${start}</a><a href="#orders">${last}</a></div>`;
 const art=`<img src="./hero.svg" width="620" height="520" alt="" fetchpriority="high">`;
 const menu=t('Bei na huduma','Services and prices');
 const caption=laundry?menu:t('Bidhaa','Products');
 const shop=esc(config.city);
 const pin='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
 const catalog=config.items.map((item,i)=>`<button type="button" class="front-product" data-product="${i}" aria-label="${t('Ongeza','Add')} ${esc(item[lang])} · ${money(item.price)}">
 <span>${esc(item[lang])}</span><b>${money(item.price)}</b><span class="front-add" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2"><path d="M4 12h16M12 4v16"/></svg></span></button>`).join('');
 const catalogHead=`<div class="front-bar"><h2>${caption}</h2><a href="#book">${t('Panga oda','Build an order')}</a></div>`;
 const next=`<section class="front-steps wrap"><h2>${t('Inavyofanya kazi','How it works')}</h2><ol>${process.map((step,i)=>`<li><div><strong>${step}</strong><p>${details[i]}</p></div></li>`).join('')}</ol></section>`;
 const hero=press?`<div class="wrap atelier">
   <figure>${art}<figcaption>${shop} &nbsp; / &nbsp; ${place}</figcaption></figure>
   <div class="atelier-text"><div class="eyebrow">${laundry?t('Huduma ya nguo','Garment care'):place}</div>
   <h1>${title}</h1><p>${text}</p>${action}
   <div class="front-pick"><label for="quickitem">${t('Chagua moja uanze','Choose one to begin')}</label><div><select id="quickitem">${config.items.map((x,i)=>`<option value="${i}">${esc(x[lang])} · ${money(x.price)}</option>`).join('')}</select><button class="btn" id="quickadd">${t('Ongeza','Add')}</button></div></div></div>
   </div>`:`<div class="blueHero"><section class="wrap">
   <div class="blueCopy"><span class="front-location">${pin}${city}</span><h1>${title}<br><em>${second}</em></h1><p>${text}</p>${action}</div>
   <figure>${art}</figure></section></div>`;
 root.innerHTML=`<div class="front">${hero}<section class="wrap front-list">${catalogHead}<div class="front-items">${catalog}</div></section>${next}</div>`;
 root.querySelectorAll('[data-product]').forEach(btn=>btn.addEventListener('click',()=>add(config.items[Number(btn.dataset.product)].id)));
 root.querySelector('#quickadd')?.addEventListener('click',()=>add(config.items[Number(root.querySelector('#quickitem').value)].id));
}
