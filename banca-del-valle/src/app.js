const screens = [dashboard, inbox, reports, loans, depositPage, network, treasury, exchange, finance, banks, team, reputation, regulator, profile, ranking, board, chatScreen, tenders, cardsPage, careerPage,()=>coreWorkspace()+ledgerLinks()+'<div id="books">'+bookPage()+'</div>',payments,creditDesk,risks,timeDesk,business,analytics,
 monetaryPage,rivalsPage,clientsPage,accountPage,ratePage,bureauPage,delegationPage,treasuryPage,ordersPage,internationalPage,collectionPage,merchantPage,payrollPage,networkPage,governancePage,autoPage,newsPage,reportsPage,expertPage,marketPage];
nav.push(['Mercado','Economía','globe'],['','Competencia','trend'],['Clientes','Registro de clientes','users'],['','Cuentas y plazos','wallet'],['','Tasas vinculadas','trend'],['','Central de riesgos','shield'],['','Delegación de crédito','file'],['Tesorería','Dinero e inversiones','money'],['','Caja y transferencias','wallet'],['','Banca internacional','globe'],['Gestión','Cobranza y garantías','shield'],['','Comercios y POS','card'],['','Recursos humanos','users'],['','Expansión y marketing','store'],['Gobierno','Auditoría y grupo','bank'],['','Automatización','clock'],['','Noticias e historial','mail'],['','Indicadores e informes','trend']);
nav.push(['','Modo Experto','trend']);
nav[4][1]=nav[30][1]='Cuentas y depósitos';
nav.push(['','Carrera y Mercado','bank']);
function findPage(q){
 const term=q.trim().toLocaleLowerCase();
 for(const x of document.querySelectorAll('#sidebar nav button'))x.hidden=!x.textContent.toLocaleLowerCase().includes(term);
}

function render() {
  migrate();post('Movimientos del día');
  let time = $('time')?.selectedIndex ?? 2;
  $('sidebar').innerHTML = '<div class="brand"><svg viewBox="0 0 36 36"><path fill="#e3b974" d="M1 6h8l10 23-4 6zM12 6h8l4 10-4 9zM23 6l12-5-9 13z"/></svg><div>'+esc(hub().profile.logo)+' · Valle<small>'+esc(hub().profile.slogan)+'</small></div></div><input class="finder" oninput="findPage(this.value)" placeholder="Buscar una sección" aria-label="Buscar una sección"><nav>' + [0,46,45,1,42,43,27,28,7,16,29,4,31,3,32,33,22,37,18,38,35,21,34,6,36,8,17,5,39,10,40,11,25,12,23,41,9,15,14,20,2,26,44,13,19,24].map(i=>{const [section,title,ic]=nav[i];return (section ? '<label>' + section.toUpperCase() + '</label>' : '') + btn(icon(ic) + title + (i === 3 && s.pending.length ? '<i>' + s.pending.length + '</i>' : ''), 'openPage(' + i + ')', i === page ? 'on' : '')}).join('') + '</nav>' + btn(icon('save') + 'Mi partida', 'settings()', 'sidefoot');
  $('app').innerHTML = '<header><div class="row">' + btn(icon('menu'), "$('sidebar').classList.toggle('open')", 'menu') + '<span class="date">' + icon('calendar') + s.day + ' ' + date(s.t) + ' · '+s.desk.hour+' h</span>' + pill('T' + (1 + Math.floor(s.t % 12 / 3))) + '</div><div class="row">' + btn(s.usd?'USD → HNL':'HNL → USD','toggleCurrency()') + '<select id="time" aria-label="Tiempo de avance" style="width:auto">' + ['1 día', '1 semana', 'Fin de mes', 'Fin de trimestre'].map((x, i) => '<option value="' + i + '" ' + (i === time ? 'selected' : '') + '>' + x + '</option>').join('') + '</select>' + btn(icon('next') + 'Avanzar', 'advance()', 'primary', !!s.ended) + btn(icon('mail'), 'openPage(1)', 'quiet') + btn(esc(s.ceo === 'Dirección' ? 'DG' : s.ceo.slice(0, 2).toUpperCase()), 'openPage(13)', 'avatar') + '</div></header><div class="ticker"><span>Tasa de referencia <strong>' + pct(s.base) + '</strong></span>' + s.stock.map((x, i) => x.absorbed?'':'<span>' + codes[i] + ' <strong>' + cash(x.price,2) + '</strong>' + change(x.change) + '</span>').join('') + '</div><div class="wrap"><p class="simNotice">Simulación local · Sin dinero real, sin consultas a burós reales y sin certificación. Parámetros y horarios ficticios.</p><div class="heading spread"><div><h1>' + (page === 0 ? 'Panel ejecutivo' : nav[page][1]) + '</h1><p class="muted">' + esc(s.name) + ' &nbsp;·&nbsp; Licencia ' + s.level + ' &nbsp;·&nbsp; ' + num(s.clients) + ' clientes</p></div>' + diosButton() + btn('Tema','toggleTheme()') + btn(icon('save') + 'Mi partida', 'settings()') + '</div>' + (s.ended ? '<div class="card section">' + esc(s.ended) + ' ' + link('Ver ofertas laborales',19)+' '+btn('Gestionar partida', 'settings()') + '</div>' : '') + (!s.ended&&s.career.warnings?'<div class="card section spread">'+pill('Junta · '+s.career.warnings+' de 3 advertencias','warn')+esc(s.career.last)+link('Mi carrera',19)+'</div>':'') + (s.strikes ? '<div class="card section danger">Incumplimiento regulatorio. ' + link('Revisar', 12) + '</div>' : '') + (page!==45&&expert()&&(expert().stop||expert().error||expert().weeks[0]?.now===dayNo()-1)?'<div class="card section spread">'+esc(expert().error||expert().stop||'Nuevo expediente semanal')+link('Comité ALCO',45)+'</div>':'') + ([0,3,18,33].includes(page)?guaranteedStatus():'') + (page===0?todayMarket():page===16?negotiationPanel():"") + screens[page]() + '</div>';
  if($('messages')){
   $('messages').scrollTop=$('messages').scrollHeight;
   const roster=document.querySelector('.roster'),current=roster.querySelector('.primary');
   if(current)roster.scrollTop=current.offsetTop-roster.offsetTop-95;
  }
  if(page===22&&$('quickView')?.addEventListener)quickPreview();
  if(page===3)previewRules();
  if(page===4&&$('categoryList'))$('categoryList').onchange=()=>{categoryFilter=value('categoryList')-1;render()};
  if(page===7){$('searchStock').oninput=stockFilter;$('sector').onchange=stockFilter}

  if(page===17&&contestTab===0)for(let c of s.network.calls){
    const input=$('bid'+c.i);
    input.oninput=$('plan'+c.i).onchange=()=>draftBid(c);
  }
  document.querySelectorAll('button.menu').forEach(el => el.setAttribute('aria-label', 'Menú'));
  document.querySelector('header .quiet').setAttribute('aria-label', 'Bandeja');
  paintTheme();tableFeatures(document);if(page===44){plot();analyzePortfolio()}
  save();
}
// Alterna las cotizaciones visibles sin avanzar la simulación.
setInterval(()=>{
 const strip=document.querySelector('.ticker');
 if(!strip||document.hidden||$('box').open||strip.matches(':hover')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 strip.scrollLeft=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2?0:strip.scrollLeft+Math.min(430,strip.clientWidth*.8);
},4800);
document.addEventListener('click', e => {
  if (!e.target.closest('aside,.menu')) $('sidebar').classList.remove('open');
});
setup();
try {
  lastStored=localStorage.getItem(key);
  let data = JSON.parse(lastStored);
  if (valid(data)) s = data;
  else if(campaign&&!data)startCampaign();
  else if(data)throw Error('Partida incompatible');
} catch {
  try{
   const raw=localStorage.getItem(key);
   if(raw)localStorage.setItem(key+'-recovery',raw);
   const copy=JSON.parse(localStorage.getItem(key+'-0'));
   if(valid(copy))s=copy;
   notify('No se pudo validar la partida. Revisá las copias en Tiempo y partidas.');
  }catch{preventOverwrite=true;notify('Guardado suspendido para proteger la copia existente. Exportá tu partida.')}
}
render();
