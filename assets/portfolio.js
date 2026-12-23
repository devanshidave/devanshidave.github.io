(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const one=sel=>document.querySelector(sel);
  const all=sel=>Array.from(document.querySelectorAll(sel));
  const nav=all('#menu a'), header=$('header'), toggle=one('.toggle');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function menu(open) {
    header.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',open);
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  toggle.addEventListener('click',()=>menu(!header.classList.contains('open')));
  document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){menu(false);toggle.focus()}});
  header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))menu(false)});
  window.matchMedia('(max-width:740px)').addEventListener('change',()=>menu(false));
  const cases=['retail','findings','method','ai','sales','country','customer'];
  const aliases={approach:'about',project:'work','retail-project':'retail'};
  const caption=document.title;
  let onCase=false;
  function active(){
    header.classList.toggle('scrolled',scrollY>26);
    let here=onCase?'work':'main';
    if(!onCase)for(const id of ['experience','workflows','work','about']){
      if($(id).getBoundingClientRect().top<=Math.max(112,innerHeight*.29))here=id;
    }
    if($('contact').getBoundingClientRect().top<innerHeight*.45 || (scrollY+innerHeight+4>=document.documentElement.scrollHeight))here='contact';
    nav.forEach(a=>{if(a.hash==='#'+here)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  const tabs=all('[role=tab]');
  function switchTab(tab){
    tabs.forEach(el=>{
      el.setAttribute('aria-selected',el===tab);
      el.tabIndex=el===tab?0:-1;
      $(el.getAttribute('aria-controls')).hidden=el!==tab;
    });
  }
  tabs.forEach((b,i)=>{
    b.onclick=()=>switchTab(b);
    b.onkeydown=e=>{
      const indexes={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2};
      if(Object.hasOwn(indexes,e.key)){e.preventDefault();const t=tabs[indexes[e.key]];switchTab(t);t.focus()}
    }
  });
  function route(raw,instant=false){
    const id=aliases[raw]||raw||'main';
    const next=cases.includes(id)||(id==='contact'&&onCase);
    const changed=next!==onCase;
    onCase=next;
    document.body.classList.toggle('is-case',onCase);
    $('study').hidden=!onCase;$('home').hidden=onCase;
    document.title=onCase?'Retail Customer & Sales Intelligence | Devanshi Dave':caption;
    $('toplink').href=onCase?'#retail':'#main';
    if($('tab-'+id))switchTab($('tab-'+id));
    const el=$(id)||$('main');
    one('.skip').href=onCase?'#retail':'#main';
    if(el!==$('main')&&el!==$('retail'))el.setAttribute('tabindex','-1');
    if(!instant||raw)el.focus({preventScroll:true});
    if(!instant||raw||window.scrollY)el.scrollIntoView({block:'start',behavior:instant||changed||reduced.matches?'instant':'smooth'});
    active();
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
    e.preventDefault();
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    route(a.hash.slice(1));
  });
  window.addEventListener('hashchange',()=>route(location.hash.slice(1),true));
  window.addEventListener('scroll',active,{passive:true});
  route(location.hash.slice(1),true);

  // The twelve complete months in the cleaned UCI Online Retail data.
  const rows=[[821452.73, 1559, 526.91], [689811.61, 1086, 635.19], [522545.56, 1100, 475.04], [716215.26, 1454, 492.58], [536968.49, 1246, 430.95], [769296.61, 1681, 457.64], [760547.01, 1533, 496.12], [718076.12, 1475, 486.83], [757841.38, 1361, 556.83], [1056435.19, 1837, 575.09], [1151263.73, 2040, 564.34], [1503866.78, 2769, 543.11]];
  const months=['December','January','February','March','April','May','June','July','August','September','October','November'];
  const monthLabel=i=>months[i]+' '+(i===0?'2010':'2011');
  const formatGBP=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'});
  const value=(i,k)=>k===1?rows[i][k].toLocaleString('en-GB'):formatGBP.format(rows[i][k]);
  $('tablebody').innerHTML=rows.map((row,i)=>'<tr><td>'+months[i].slice(0,3)+' '+(i?'2011':'2010')+'</td>'+row.map((v,k)=>'<td>'+value(i,k)+'</td>').join('')+'</tr>').join('');
  const picker=$('month-input'),graph=$('linechart'),stats=all('[data-stat]');
  let series=0,points=[];
  function showMonth(i){
    const xy=points[i];
    const delta=i?(rows[i][series]/rows[i-1][series]-1)*100:0;
    // Use unrounded sales per invoice for the percentage comparison.
    const pct=series===2&&i?((rows[i][0]/rows[i][1])/(rows[i-1][0]/rows[i-1][1])-1)*100:delta;
    $('chart-month').textContent=monthLabel(i);
    $('chart-value').textContent=value(i,series);
    $('chart-delta').textContent=i?(pct<0?'−':'+')+Math.abs(pct).toFixed(2)+'%':'';
    $('chart-delta').classList.toggle('down',pct<0);
    $('chart-compare').textContent=i?'vs. '+monthLabel(i-1):'First month in the dataset';
    picker.value=i;picker.setAttribute('aria-valuetext',monthLabel(i)+' · '+value(i,series));
    $('indicator').setAttribute('d','M'+xy[0]+' 0 V204');
    $('point').setAttribute('transform','translate('+xy.join(' ')+')');
  }
  function chart(k){
    series=k;
    const nums=rows.map(r=>r[k]);
    const lo=Math.min(...nums)*.88,hi=Math.max(...nums);
    points=nums.map((n,i)=>[i*550/11+5,10+(hi-n)/(hi-lo)*181]);
    const d='M'+points.map(pt=>pt.join(' ')).join(' L');
    stats.forEach((e,i)=>e.setAttribute('aria-pressed',i===series));
    graph.setAttribute('aria-label',stats[k].textContent+' from December 2010 to November 2011. See the data table for all values.');
    graph.innerHTML=`<defs><linearGradient id="shading" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bdff48" stop-opacity=".25"/><stop offset="1" stop-color="#bdff48" stop-opacity="0"/></linearGradient></defs>
    <path d="M5 10H555M5 73H555M5 136H555M5 199H555" fill="none" stroke="#ffffff21" stroke-dasharray="3 5"/>
    <path d="${d} L555 204H5Z" fill="url(#shading)"/><path d="${d}" stroke="#bdff48" stroke-linejoin="round" stroke-width="2.3" vector-effect="non-scaling-stroke" fill="none"/>
    <path id="indicator" stroke="#e1ffc2" stroke-opacity=".65" stroke-dasharray="4 5"/>
    <g id="point"><circle r="11" fill="#bdff48" fill-opacity=".16"/><circle r="5" stroke="#0a0d09" stroke-width="2" fill="#c2ff50"/></g>`;
    showMonth(+picker.value);
  }
  stats.forEach((e,k)=>e.onclick=()=>chart(k));
  picker.oninput=()=>showMonth(+picker.value);
  picker.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons!==0)return;
    const box=picker.getBoundingClientRect();
    const i=Math.max(0,Math.min(11,Math.round(((e.clientX-box.left)/box.width*560-5)/50)));
    if(+picker.value!==i)showMonth(i);
  };
  chart(0);
  $('show-data').onclick=()=>$('data-dialog').showModal();
  $('enlarge').onclick=()=>{$('full-image').src=$('dashboard').src;$('image-dialog').showModal()};
  all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
  let timer;
  $('copy').onclick=async()=>{
    const address=one('.mail');
    try{await navigator.clipboard.writeText(address.textContent);$('copied').textContent='Email copied'}
    catch{const r=document.createRange();r.selectNodeContents(address);const s=getSelection();s.removeAllRanges();s.addRange(r);
      if(document.execCommand('copy')){$('copied').textContent='Email copied';s.removeAllRanges()}else $('copied').textContent='Email selected'}
    clearTimeout(timer);timer=setTimeout(()=>$('copied').textContent='',2600);
  };
})();
