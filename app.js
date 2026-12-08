const root = 'https://public.tableau.com/app/profile/devanshi2453/viz/RetailSalesperformancedashboard/';
const findings = {
  sales: {value:'+30.63%',caption:'November sales vs October 2011',title:'Invoice volume outweighed lower invoice value.',description:'Invoice count increased 35.74%, while average invoice value declined 3.76%. This explains the arithmetic of sales growth; it does not establish its cause.',link:'SalesperformanceOverview',label:'Explore sales dashboard'},
  country: {value:'+£384.5K',caption:'UK sales contribution · November vs October 2011',title:'Growth was concentrated in the UK.',description:'UK sales increased £384,529.93, while other countries collectively declined £31,926.88. The net increase was £352,603.05. This identifies geographic contributions, not the causes of change.',link:'CountrygrowthContribution',label:'Explore country dashboard'},
  customer: {value:'93.09%',caption:'Identified sales from observed repeat purchasers',title:'Repeat purchasers accounted for most identified sales.',description:'Among 4,338 identifiable customers, 65.58% had at least two qualifying invoices. Customer metrics cover Dec 1, 2010–Dec 9, 2011; they measure observed purchasing, not retention or lifetime value.',link:'CustomerPurchsaeOverview',label:'Explore customer dashboard'}
};
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus=false) {
  const value=findings[tab.dataset.lens];
  tabs.forEach(item => {const active=item===tab;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;});
  for(const key of ['value','caption','title','description']) document.getElementById(`finding-${key}`).textContent=value[key];
  const link=document.getElementById('finding-link');link.href=root+value.link;link.textContent=value.label;
  document.getElementById('finding-panel').setAttribute('aria-labelledby',tab.id);
  if(focus) tab.focus();
}
tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>selectTab(tab));
  tab.addEventListener('keydown',event=>{
    let target;
    if(event.key==='ArrowRight') target=(index+1)%tabs.length;
    if(event.key==='ArrowLeft') target=(index+tabs.length-1)%tabs.length;
    if(event.key==='Home') target=0;
    if(event.key==='End') target=tabs.length-1;
    if(target!==undefined){event.preventDefault();selectTab(tabs[target],true);}
  });
});
