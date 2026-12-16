
'use strict';

const $ = id => document.getElementById(id);
const paths = {
  home: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  bank: 'M2 9l10-6 10 6H2M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
  card: 'M2 5h20v14H2zM2 10h20M6 15h4',
  trend: 'M3 19V4M3 19h18M6 14l5-6 4 3 6-8',
  users: 'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 3 0 7m0 4q5 1 5 6',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  shield: 'M12 2L3 6v5q0 7 9 11 9-4 9-11V6zM8 11l3 3 5-5',
  money: 'M3 5h18v14H3zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 12h.1m12 0h.1',
  wallet: 'M20 8V5H3v15h18v-7h-6v3h6M3 8h18v5',
  store: 'M3 10l2-7h14l2 7q-2 4-6 0-3 4-6 0-4 4-6 0M5 13v8h14v-8M10 21v-6h4v6',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6l4 2',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  next: 'M5 5l7 7-7 7M13 5l7 7-7 7',
  menu: 'M3 5h18M3 12h18M3 19h18',
  save: 'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8',
  flag: 'M5 22V3q4-3 8 0t8 0v11q-4 3-8 0t-8 0',
  brief: 'M3 7h18v13H3zM8 7V3h8v4M3 12q9 4 18 0M12 12v3',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  star: 'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
}
const nav = [['Dirección', 'Resumen', 'home'], ['', 'Bandeja', 'mail'], ['', 'Informes', 'file'], ['Operaciones', 'Créditos', 'card'], ['', 'Depósitos', 'wallet'], ['', 'Sucursales', 'store'], ['', 'Tesorería', 'money'], ['Mercados', 'Bolsa', 'trend'], ['', 'Financiamiento', 'bank'], ['', 'Bancos y fusiones', 'globe'], ['Gestión', 'Equipo y sistemas', 'users'], ['', 'Reputación', 'star'], ['', 'Regulador', 'shield'], ['', 'Mi perfil', 'brief'], ['', 'Clasificación', 'flag'], ['', 'Consejo', 'users'],['Red bancaria','Chat de CEO','mail'],['','Licitaciones','file'],['','Tarjetas','card'],['','Mi carrera','brief']];
const months = 'Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ');
const products = ['Personal', 'Vehicular', 'Hipotecario', 'Pyme', 'Corporativo'];
const deposits = ['Cuenta corriente', 'Ahorro', 'Plazo fijo'];
const zones = ['San Pedro Sula', 'Tegucigalpa', 'La Ceiba', 'Choloma', 'Comayagua', 'El Progreso', 'Choluteca', 'Roatán', 'Puerto Cortés', 'Santa Rosa de Copán'];
const issuers = ['Banco Ceiba', 'Banco Litoral', 'Banco Prisma', 'Banco Norte', 'Banco Atlántico', 'Banco Cumbre', 'Café Altura', 'Energía Solar', 'Logística Maya', 'Textiles Río'];
const codes = ['CEIB', 'LITO', 'PRIS', 'NORT', 'ATLA', 'CUMB', 'CAFE', 'SOLR', 'MAYA', 'TRIO'];
issuers.push(...["Banco Horizonte", "Banco Andes", "Banco Capital", "Banco Faro", "Banco Pac\u00edfico", "Banco Delta", "Banco Verde", "Banco Uni\u00f3n", "Financiera Impulso", "Financiera Nexo", "Financiera Ra\u00edces", "Financiera Progreso", "Financiera Solidez", "Financiera Avanza", "Financiera Nova", "Financiera Camino", "Financiera Puente", "Financiera Caribe", "Financiera Horizonte", "Financiera Integral", "Cementos Sierra", "Agro Palma", "Puertos del Sur", "Telecom Valle", "Salud Vital", "Supermercados Lima", "Hoteles Coral", "Aerol\u00ednea Brisa", "Ingenio Real", "Acero Centro", "Agua Clara", "Farmacias Alba", "Minerales Oro", "Seguros Fortaleza", "Frutas Tropicales", "Red Digital", "Gas del Norte", "Naviera Azul", "Motores Sierra", "Papel Centro", "Electro Hogar", "Turismo Bah\u00eda", "Rutas Express", "Alimentos Monte", "Cacao Real", "Maderas R\u00edo"]);codes.push(...["HORI", "ANDE", "CAPI", "FARO", "PACI", "DELT", "VERD", "UNIO", "IMPU", "NEXO", "RAIC", "PROG", "SOLI", "AVAN", "NOVA", "CAMI", "PUEN", "CARI", "FHOR", "INTE", "CEME", "PALM", "PUER", "TELE", "VITA", "LIMA", "CORA", "BRIS", "INGE", "ACER", "AGUA", "ALBA", "MINO", "SEGU", "FRUT", "REDD", "GASN", "NAVI", "MOTO", "PAPE", "ELEC", "BAHI", "RUTA", "ALIM", "CACA", "MADE"]);
const names = ['Ana Mejía', 'Logística Cortés', 'Daniel Reyes', 'Sofía Cruz', 'Grupo Laurel', 'Marcos López', 'Taller Rivera', 'Elena Flores', 'Comercial Roble', 'Luis Santos', 'Marta Paz', 'Óscar Ríos', 'Alimentos Bosque', 'María García', 'Jorge Díaz', 'Julia Ochoa'];
// Pages conserva partidas y ranuras históricas. La copia local usa un perfil separado.
const onPages=globalThis.location?.hostname==='isvant45.github.io'&&/^\/banco-nuevo(?:\/|$)/.test(globalThis.location.pathname);
const campaign=globalThis.location?.search==='?campana=1';
const key=campaign?'valle-mercado-campana':onPages?'valle-gestion-4':'valle-mercado-v1';
let page = 0,
  period = 12,
  series = 0,
  noticeTimer;
const rand = (a, b) => a + randomValley() * (b - a),
  clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const num = (v, d = 0) => v.toLocaleString('es-HN', {
  minimumFractionDigits: d,
  maximumFractionDigits: d
});

const unit=()=>s.usd?'US$':'L', fx=()=>s.usd?s.fx:1, round2=v=>Math.round(v*100)/100;
const native=v=>(v<0?'−':'')+'L '+num(Math.abs(v));
const cash=(v,d=s.usd?2:0)=>(v<0?'−':'')+unit()+' '+num(Math.abs(v)/fx(),d);
const money=v=>Math.abs(v)/fx()>=1e6?cash(v/1e6,2)+' M':cash(v);
const displayLog=t=>esc(t).replace(/L 12,5 millones/g,'L 12,500,000').replace(/\bL ([\d,]+)/g,(_,n)=>cash(+n.replaceAll(',','')));
function toggleCurrency(){
 const entries=[...document.querySelectorAll('main input, main select')].filter(e=>e.id&&e.value!==''&&e.checkValidity()).map(e=>[e.id,value(e.id),e.dataset.original!==undefined]);
 s.usd=!s.usd;render();
 for(let [id,v,isCash] of entries){
   let el=$(id); if(!el)continue;
   if(isCash){el.value=round2(v/fx());el.dataset.original=v;el.dataset.shown=el.value}
   else el.value=v;
 }
}
function field(label,id,v,min=0,max=1e10,step=1){
 const monetary=label.includes('(L)')||id==='bond';
 let data='';
 if(monetary){
   label=label.replace(' en lempiras',' (L)').replace('(L)',' ('+unit()+')');
   data=' data-original="'+Number(v)+'" data-shown="'+round2(v/fx())+'" data-min="'+min+'" data-max="'+max+'"';
   v=round2(v/fx()); min=round2(min/fx());max=round2(max/fx());if(s.usd)step=.01;
 }
 return '<label class="field">'+label+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"'+data+'></label>';
}
const headlines=[
 ['reporta ganancias récord tras reducir costos',4,11],
 ['revela pérdidas contables y suspende dividendos',-26,-13],
 ['gana una licitación de alcance nacional',3,9],
 ['pierde su principal contrato comercial',-17,-6],
 ['anuncia una alianza de distribución regional',2,7],
 ['enfrenta una investigación por cifras inconsistentes',-21,-9]
];
const macroNews=['Aumentan las remesas y la oferta de dólares','Sube la factura petrolera y la demanda de dólares','Las exportaciones de café fortalecen al lempira','Caen las reservas de divisas del país'];
function nextNews(){
 const live=s.stock.map((x,k)=>x.absorbed?-1:k).filter(k=>k>=0);
 let i=live[Math.floor(rand(0,live.length))], h=Math.floor(rand(0,headlines.length)),m=Math.floor(rand(0,4));
 let forecast=round2(clamp(s.fx*(1+(m%2?1:-1)*rand(.001,.008)),10,80));
 return {i,h,m,forecast};
}
function moveMarket(){
 const {i,h,m,forecast}=s.news,story=headlines[h],before=stocks(),prior=s.fx;
 s.stock.forEach((x,k)=>{
   if(x.absorbed){x.change=0;return}
   let old=x.price,delta=k===i?rand(story[1],story[2]):rand(-1.1,1.2);
   x.price=Math.max(.1,round2(old*(1+delta/100)));
   x.change=100*(x.price/old-1);
 });
 s.carry+=stocks()-before;
 const oldFX=foreign();s.fx=Math.max(.01,round2(prior+(forecast-prior)*rand(.7,1.3)));s.carry+=foreign()-oldFX;
 s.lastNews=issuers[i]+' '+story[0]+' · '+(s.stock[i].change>0?'+':'')+pct(s.stock[i].change)+' · '+num(prior,2)+' → '+num(s.fx,2)+' HNL/USD';
 log(s.lastNews);s.news=nextNews();
}
function bulletin(){
 let {i,h,m,forecast}=s.news,a=headlines[h];
 return '<section class="card section wire"><div><div class="spread">'+pill('Próximo avance')+link('Ir a bolsa',7)+'</div><h2>'+issuers[i]+' '+a[0]+'</h2>'+codes[i]+' · '+cash(s.stock[i].price,2)+' &nbsp; '+change(a[1])+' a '+change(a[2])+'</div><div><small>DIVISAS · 1 USD</small><h2>'+num(s.fx,2)+' → '+num(forecast,2)+' HNL</h2>'+macroNews[m]+'. Proyección para el próximo avance.</div>'+(s.lastNews?'<small>Último impacto · '+esc(s.lastNews)+'</small>':'')+'</section>';
}
function reference(k,i){
 return round2(Math.max(.25,(k==='lr'?[17.5,14.5,11,16.5,12.5]:[2,3.75,5.25])[i]+s.base-5.5));
}
function spreadRates(k){return s[k].map((v,i)=>round2(v-reference(k,i)))}
function trackRates(){
 syncIncrementa();
 for(let k of ['lr','dr'])if(s.track[k])s[k]=s[k].map((v,i)=>clamp(round2(reference(k,i)+s.gaps[k][i]),0,k==='lr'?45:25));
}
function ratePanel(k){
 const loans=k==='lr',id=k[0];
 return card(loans?'Tasas activas · Créditos':'Tasas pasivas · Depósitos',
 '<div class="spread">'+pill(s.track[k]?'Seguimiento activo':'Tasas manuales')+action(s.track[k]?'Dejar de seguir':'Seguir al mercado',loans?'trackLoans':'trackDeposits',0,'')+'</div>'+
 (loans?products:deposits).map((p,i)=>field(p+' (%) · Mercado '+pct(reference(k,i)),id+i,round2(s[k][i]),0,loans?45:25,.01)).join('')+
 (loans?'':field('Mantenimiento mensual por cliente (L)','fee',s.fee,0,500))+
 action('Guardar tasas',loans?'loans':'prices')+empty('Al seguir el mercado, cada tasa conserva su diferencia en puntos porcentuales al cierre mensual, dentro de los límites permitidos.'));
}
function saveRates(k){
 let previous=s[k];
 s[k]=previous.map((_,i)=>value(k[0]+i));
 if(k==='dr'&&expert())expert().rateActor='Dirección';
 s.gaps[k]=spreadRates(k).map((gap,i)=>s.track[k]&&previous[i]===s[k][i]?s.gaps[k][i]:gap);
}


function dossier(x){
 let seed=x.folio*73129+1787;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),int=(a,b)=>Math.floor(a+random()*(b-a+1));
 const good=x.folio===1&&x.name==='Sofía Cruz',stress=good ? .05 : random(),cards=good?2:int(0,3),loans=int(1,3),queries=good?1:int(0,6);
 const income=Math.round(x.original*(1/x.duration+x.initialRate/1200)*(good?5:1.8+random()*4.5)/100)*100+8500;
 let expenses=Math.round(income*(.28+random()*.26)),accounts=[],late=0,worst=0,current=0,age=0;
 for(let i=0;i<cards+loans;i++){
   let card=i<cards,closed=!card&&i===cards+loans-1,months=int(6,60),offset=closed?int(1,18):0;
   let limit=Math.ceil(income*(card ? .4+random():1+random()*3)/1000)*1000;
   let balance=closed?0:Math.floor(limit*(card?stress*.75+random()*.24:.1+random()*.7));
   let due=closed?0:Math.ceil(card?balance*.05:balance/int(12,42));
   let history=[],days=0;
   for(let j=0;j<months;j++){
     days=random()<(days ? .35 :stress**3*.15)?Math.min(90,days+30):0;
     if(closed&&j===months-1)days=0;
     history.push(days); if(days)late++;worst=Math.max(worst,days);
   }
   current=Math.max(current,days);age=Math.max(age,months+offset);
   accounts.push({bank:issuers[(i+x.folio)%6],kind:card?'Tarjeta':x.type>=3?'Comercial':products[int(0,2)],card,closed,limit,balance,due,history,offset});
 }
 let plastic=accounts.filter(a=>a.card),usage=cards?100*sum(plastic.map(a=>a.balance))/sum(plastic.map(a=>a.limit)):0;
 let score=clamp(Math.round(775+age*.95-queries*9-(cards?usage*1.6:32)-late*13-worst*.85-current*1.3),300,850);
 return {accounts,score,usage,income,expenses,queries,late,worst,current,age,cards,due:sum(accounts.map(a=>a.due)),balance:sum(accounts.map(a=>a.balance))};
}
function profileLoan(x){
 x.folio=++s.serial;x.original=x.amount;x.duration=x.term;x.initialRate=x.rate;x.asOf=s.t+(s.day>monthDays()?1:0);
 x.score=dossier(x).score;
 return x;
}
function capacity(x,d=dossier(x)){
 let first=x.amount*(1/x.term+x.rate/1200),total=d.due+first;
 return {first,dti:100*total/d.income,left:d.income-total-d.expenses};
}
function riskOf(x,scenario=conditions()){
 if(x.vintage)return x.vintage.pd/12*(scenario.sector===x.vintage.sector&&scenario.sector!==undefined?5:1);
 if(x.type===5)return .001;
 if(x.scale===100)return clamp(.008*Math.exp((88-x.score)/15),.001,.99)/12;
 let c=x.folio?capacity(x):null;
 return (900-x.score)/11000*Math.max(.1,1-s.tech*.09)*(s.staff[0] ? .68 : 1)*(c&&c.left<0?2:c&&c.dti>45?1.5:1);
}
function affordability(x){
 let d=dossier(x),c=capacity(x,d);
 return line('Primera cuota',cash(c.first))+line('Cuotas totales / ingreso',pct(c.dti))+line('Disponible tras gastos y cuotas',cash(c.left))+line('Riesgo mensual estimado',pct(riskOf(x)*100));
}
function refreshOffer(i){
 try{ $('capacity').innerHTML=affordability({...s.pending[i],amount:value('authorized'),rate:value('offerRate')}); }
 catch{$('capacity').textContent='Revisá el monto y la tasa.'}
}

const productName=x=>x.type===5?'Educación':products[x.type];
function admissions(cost=Math.floor(rand(10,121))*2000){
 // En las partidas existentes amount y original ya representan solo la mitad bancaria.
 const age=Math.floor(rand(16,51)),amount=cost/2,term=120;
 s.pending.unshift({type:5,folio:++s.serial,name:['Camila Paz','Diego Ruiz','Daniela Ríos','René Ávila','José Lara','Lidia Flores','Ester Cruz','María Valle'][s.t%8],years:age,grades:Array.from({length:3},()=>Math.floor(rand(55000,100001))/1000),amount,original:amount,term,duration:term,rate:4,initialRate:4,asOf:s.t,age:0});
}
function educationFile(x){
 let quarter=Math.floor(x.asOf/3);
 return '<div class="ribbon"><div><small>PROGRAMA EDUCATIVO · '+x.years+' AÑOS</small><h2>'+esc(x.name)+'</h2>Expediente '+x.folio+' · '+date(x.asOf)+'</div>'+pill('4 % fijo anual')+'</div><h3>Últimos tres trimestres</h3>'+
 group(x.grades.map((g,i)=>{let t=(quarter-3+i)*3;return '<div class="tile">T'+(1+((quarter-3+i)%4+4)%4)+' · '+(2027+Math.floor(t/12))+'<h2>'+g+' / 100</h2><progress max="100" value="'+g+'"></progress></div>'}),'trio')+
 line('Promedio de tres trimestres',gradeLabel(gradeAverage(x)))+empty(x.waiting?'Promedio aprobado. Desembolso pendiente. '+esc(x.waiting):'Programa de 16 a 50 años. Aprobación automática desde 70 %.')+
 line('Costo de los estudios',cash(x.amount*2))+line('Secretaría de Educación · subsidio del 50 %',cash(x.amount))+line('Tu banco · préstamo del 50 %',cash(x.amount));
}
function educationPlan(x,n){
 return line('Primera cuota',cash(x.amount/n+x.amount/300,2))+line('Última cuota',cash(x.amount/n*(1+1/300),2))+line('Intereses totales',cash(x.amount*(n+1)/600,2))+line('Total a devolver',cash(x.amount*(1+(n+1)/600),2));
}
function fileView(x){
 if(x.type===5)return educationFile(x);
 if(x.managed)return '<h2>'+esc(x.name)+'</h2>'+line('Puntaje / '+(x.scale||850),x.score)+line('Avalúo',cash(x.pledge,2))+
  line('Sistema','Cuota nivelada · '+(x.variable?'variable':'fija'))+line('Gracia de capital',x.grace+' meses');
 const d=dossier(x),biz=x.type>=3,id=x.folio,years=2+id%10,person=24+id*7%37;
 const status=d.current?'Mora vigente':d.worst?'Atrasos anteriores':'Pagos al día';
 const kind=['Gastos personales','Compra de vehículo','Compra de vivienda','Capital de trabajo','Ampliación de operaciones'][x.type];
 const accounts=d.accounts.map(a=>[a.bank,a.kind,a.closed?pill('Cancelada'):a.history.at(-1)?pill(a.history.at(-1)+' días','danger'):pill('Al día'),cash(a.limit),cash(a.balance),cash(a.due)]);
 const timeline=d.accounts.map(a=>{
   let rows={};
   a.history.forEach((v,j)=>{
     let t=x.asOf-a.offset-a.history.length+j+1,y=2027+Math.floor(t/12);
     rows[y]??=Array(12).fill('·');
     rows[y][(t%12+12)%12]='<b class="cell m'+v+'">'+(v||'✓')+'</b>';
   });
   return '<h3>'+a.bank+' · '+a.kind+'</h3>'+table(['Año',...months],Object.entries(rows).reverse().map(([y,list])=>[y,...list]));
 }).join('');
 const cards=d.accounts.filter(a=>a.card);
 const panes=[
 line('Destino',kind)+line('Monto solicitado',cash(x.original))+line('Plazo solicitado',x.duration+' meses')+
 line(biz?'Sector':'Edad',biz?['Comercio','Servicios','Industria'][id%3]:person+' años')+
 line(biz?'Antigüedad del negocio':'Actividad',biz?years+' años':['Empleado permanente','Profesional independiente','Comerciante','Empleado público'][id%4])+
 line('Ciudad',zones[id%zones.length])+line('Garantía propuesta',['Sin garantía real','Prenda vehicular','Hipoteca','Aval solidario','Equipo y maquinaria'][x.type])+
 '<h3>Flujo mensual</h3>'+line(biz?'Flujo antes de gastos':'Ingreso neto',cash(d.income))+line('Gastos fijos',cash(d.expenses))+line('Cuotas y mínimos actuales',cash(d.due))+line('Disponible antes del préstamo',cash(d.income-d.expenses-d.due))+
 '<h3>Evaluación de agentes</h3>'+empty(reason(x)),
 line('Saldo total',cash(d.balance))+line('Antigüedad crediticia',d.age+' meses')+line('Consultas en 6 meses',d.queries)+line('Mora actual / máxima',d.current+' / '+d.worst+' días')+
 table(['Entidad','Tipo','Estado','Original o límite','Saldo','Cuota'],accounts)+
 '<h3>Tarjetas de crédito</h3>'+(cards.length?cards.map(a=>line(a.bank+' · '+pct(a.balance*100/a.limit)+' utilizado',cash(a.limit-a.balance)+' disponibles')+'<progress max="'+a.limit+'" value="'+a.balance+'"></progress>'+line('Pago mínimo',cash(a.due))).join(''):empty('Sin tarjetas registradas.')),
 '<div class="row">'+pill('✓ Al día')+pill('30 / 60 / 90 días de atraso','warn')+' · Sin registro</div>'+timeline
 ];
 return '<div class="ribbon"><div><small>EXPEDIENTE '+id+' · '+date(x.asOf)+'</small><h2>'+esc(x.name)+'</h2>'+productName(x)+' · '+cash(x.original)+'</div><div><h2>'+d.score+' / 850</h2>'+pill(status,d.current?'danger':d.worst?'warn':'')+'</div></div>'+
 '<div class="row filetabs">'+['Perfil y flujo','Deudas y tarjetas','Historial de pagos'].map((name,j)=>btn(name,'fileTab('+j+')',j?'':'primary')).join('')+'</div>'+
 panes.map((body,j)=>'<div class="pane" '+(j?'hidden':'')+'>'+body+'</div>').join('')+'<small>Puntaje simulado. No es un informe oficial de Equifax.</small>';
}
function fileTab(i){
 $('box').querySelectorAll('.pane').forEach((p,j)=>p.hidden=i!==j);
 $('box').querySelectorAll('.filetabs button').forEach((p,j)=>p.classList.toggle('primary',i===j));
}
function loanWindow(i,audit=false){
 let x=(audit?s.audit:s.pending)[i],edu=x.type===5;
 let controls=audit?line('Aprobó',esc(x.by))+line('Monto autorizado',cash(x.amount))+line('Tasa anual',pct(x.rate))+line('Plazo',x.term+' meses'):edu?
 field('Plazo en meses · 1 a 120','studyTerm',x.term,1,120)+line('Interés fijo anual','4 %'):
 field('Tasa anual (%)','offerRate',x.rate,0,45,.01)+field('Monto autorizado (L)','authorized',x.amount,1000,x.amount);
 modal(audit?'Crédito aprobado':edu?'Crédito educativo':'Análisis de crédito','<div class="casegrid"><div class="filebody">'+fileView(x)+'</div><section class="decision"><h3>'+(audit?'Condiciones':'Decisión de crédito')+'</h3>'+controls+'<div id="capacity">'+(edu?educationPlan(x,x.term):x.managed?line('Primera cuota',cash(installment(x).interest+installment(x).principal,2)):affordability(x))+'</div>'+empty(x.managed?'La cuota se recalcula al cambiar la tasa o el saldo.':'Capital constante e intereses sobre el saldo. Las cuotas disminuyen cada mes.')+(audit?'':'<div class="row">'+(edu?action('Reintentar desembolso','approve',i):action('Aprobar','approve',i)+action('Rechazar','deny',i,''))+'</div><p id="error"></p>')+'</section></div>');
 $('box').scrollTop=0;
 if(audit)return;
 if(edu)$('studyTerm').oninput=()=>{$('capacity').innerHTML=$('studyTerm').value&&$('studyTerm').checkValidity()?educationPlan(x,value('studyTerm')):'Ingresá de 1 a 120 meses.'};
 else $('authorized').oninput=$('offerRate').oninput=()=>refreshOffer(i);
}
function evaluateLoan(i){loanWindow(i)}
function auditView(i){loanWindow(i,true)}


const equityId=i=>i<6?i:i+3;
const canSell=i=>Number.isInteger(i)&&i>=0&&i!==6&&i<27;
const privateIds=Array.from({length:27}).map((_,i)=>i).filter(canSell);
const stakeholder=i=>canSell(i)?s.stock[equityId(i)]:null;
const integrated=i=>!!stakeholder(i)?.owned;
function newRound(){
 admissions();
 s.pending.filter(x=>x.type===5).forEach(educationReview);
 s.blocks=[];
 const available=privateIds.filter(i=>!isEmployer(i)&&!integrated(i)&&stakeholder(i).held<1e6);
 for(let j=0;j<Math.min(4,available.length);j++){
  let id=available[(s.t*4+j)%available.length],x=stakeholder(id),qty=Math.min(1e6-x.held,Math.floor(rand(2,21))*1000);
  const ask=Math.floor(rand(-12,21));
  s.blocks.push({id,qty,ask,floor:Math.max(-50,ask-Math.floor(rand(5,34))),done:false});
  chatLine(id,id,'Te ofrezco '+num(qty)+' acciones de '+x.name+' al '+(100+ask)+' % de la cotización. Podemos negociar hasta el cierre mensual.');
 }
}

let cardPage=0;
function basePlan(i=0){
 const tier=i%4;
 return {
  name:['Valle Ruta','Valle Plus','Valle Viajes','Valle Reserva'][tier],
  tier:['Clásica','Dorada','Platino','Black'][tier],
  min:[100,1800,4000,7000][tier]*27,max:[2200,4999,9999,30000][tier]*27,
  fee:[60,110,160,250][tier]*27,waive:[60000,120000,240000,480000][tier],
  insurance:[25,50,65,75][tier],installments:1,apr:30,
  usd:1,worth:0.2,cap:[20000,60000,120000,360000][tier],
  floor:[500,550,600,650][tier],low:[600,660,700,760][tier],high:850,
  rejectIncome:[5000,12000,24000,40000][tier],from:[8000,20000,35000,60000][tier],to:500000,
  mode:0
 };
}
function initCards(){
 if(s.plastic)return;
 s.plastic={plans:[0,1,2,3].map(basePlan),accounts:[],queue:[],history:[],monthly:[],seq:0};
 if(!s.ended)cardLeads();
}
function creditCardsBalance(){return s.plastic?sum(s.plastic.accounts.map(a=>a.balance)):0}
const cardNames=['Alicia Torres','Eduardo Cruz','Raquel Mejía','Benjamín Paz','Fernanda Lima','Kevin Flores','Gabriel Martínez','Patricia Díaz','Rodrigo Suazo','Paola Reyes','Elisa Peña','Daniel Lara','Tania Rivera','Alfredo Romero','Greta López','Natalia Ríos'];
function cardRecord(x,event){
 const lib=s.plastic;
 lib.history.unshift({t:s.t,id:x.id,name:x.name,event});
 if(lib.history.length>500)lib.history.length=500;
}
function cardDecision(x,p){
 if(s.dios&&p.mode!==2)return 'Elegible';
 let reasons=[];
 if(x.score<p.floor)reasons.push('puntaje bajo');
 if(x.gross<p.rejectIncome)reasons.push('ingreso bruto insuficiente');
 if(reasons.length)return 'Rechazo · '+reasons.join(' y ');
 return x.score>=p.low&&x.score<=p.high&&x.gross>=p.from&&x.gross<=p.to?'Elegible':'Revisión manual';
}
function suggested(x,p){return clamp(Math.round(x.gross*(.6+(x.score-300)/350)),p.min,p.max)}
function issueCard(x,limit){
 assertCoreLimit(limit);
 const lib=s.plastic,p=lib.plans[x.plan];
 ensure(!cardDecision(x,p).startsWith('Rechazo'),'La solicitud está por debajo de los mínimos.');
 ensure(limit>=p.min&&limit<=p.max,'Revisá el límite.');
 lib.accounts.unshift({...x,limit,until:dayNo()+1080,age:0,balance:0,points:0,annual:0,spent:0,carryUSD:0,remaining:0,due:0,renewal:'Primer año gratis',lastSpend:0});
 cardRecord(x,'Emitida · '+p.name);
 lib.queue.splice(lib.queue.indexOf(x),1);
}
function reviewCards(plan=-1){
 const lib=s.plastic;
 for(const x of [...lib.queue]){
  if(plan!==-1&&x.plan!==plan)continue;
  const p=lib.plans[x.plan],decision=cardDecision(x,p);
  if(decision.startsWith('Rechazo')){
   cardRecord(x,decision+' · '+p.name+' · '+x.score+' pts · '+native(x.gross));
   lib.queue.splice(lib.queue.indexOf(x),1);
  }else if((s.dios&&p.mode!==2||p.mode===1)&&decision==='Elegible')issueCard(x,suggested(x,p));
 }
}
function cardLeads(plan=-1){
 const lib=s.plastic;
 lib.queue=lib.queue.filter(x=>s.t-x.t<2);
 lib.plans.forEach((p,i)=>{
  if((plan!==-1&&plan!==i)||p.mode===2)return;
  const id=++lib.seq;
  lib.queue.push({id,t:s.t,plan:i,name:cardNames[(id-1)%cardNames.length],score:id<=4?[685,710,745,810][i]:Math.floor(rand(480+i%4*42,851)),gross:id<=4?[14500,24500,48000,86000][i]:Math.floor(rand(55,320+i%4*300))*100});
 });
 reviewCards(plan);
}
function cardRenewal(a,p){
 if(!a.age||a.age%12||a.renewedAt===a.age)return false;
 a.renewedAt=a.age;
 const free=cents(a.spent)>cents(p.waive);
 a.due=free?0:p.fee;a.remaining=a.due?p.installments:0;
 a.renewal='Año '+(1+a.age/12)+' · '+(free?'Exonerada':p.fee?'Membresía aplicada':'Sin costo');
 cardRecord(a,a.renewal+' · Consumo '+native(a.spent)+' · '+native(a.due));
 a.spent=0;a.annual=0;if(a.rewards)a.rewards=[];
 return free;
}
function chargeMembership(a){
 if(!a.remaining)return 0;
 const part=a.remaining===1?a.due:round2(a.due/a.remaining);
 a.due=round2(a.due-part);a.remaining--;return part;
}
function cardPoints(a,p,spend){
 const available=a.carryUSD+spend/s.fx;
 const count=Math.floor(available/p.usd+1e-9);
 const earned=Math.min(count,Math.max(0,p.cap-a.annual));
 a.carryUSD=Math.max(0,available-count*p.usd);
 a.points+=earned;a.annual+=earned;return earned;
}
function cardClose(){
 const lib=s.plastic;
 const m={t:s.t,spend:0,paid:0,fees:0,insurance:0,interest:0,rewards:0,earned:0,waived:0};
 let headroom=capital()/.105-credit()-stocks()*1.5;
 for(const a of lib.accounts){
  const p=a.contract||lib.plans[a.plan];
  if(cardRenewal(a,p))m.waived++;
  const start=a.balance;
  const principal=s.dios?start:a.manual?0:Math.min(start,round2(start*(randomValley()<.4?1:rand(.15,.8))));
  a.balance=round2(start-principal);
  m.paid+=principal;s.cash+=principal;
  const exempt=totalOf(a.splits||[],x=>x.interestFree?x.remaining:0);
  const charge=round2(Math.max(0,a.balance-exempt)*(p.apr+(a.overdue?p.late??12:0))/1200);
  m.interest+=charge;
  if(a.manual){a.balance=round2(a.balance+charge);s.cash-=charge}
  if(p.auto&&!a.client&&a.age>0&&a.age%6===0&&!a.overdue)a.limit=Math.min(p.max,round2(a.limit*1.1));
  const spend=s.dios?guaranteedSpend(a):Math.floor(Math.max(0,Math.min(a.blocked||a.manual?0:a.limit-a.balance-(a.authorized||0),a.gross*rand(.08,.65),s.cash-totalDeposits()*.18,headroom+principal)));
  headroom+=principal-spend;
  trackPurchase(a,spend);
  a.lastSpend=s.dios?a.monthSpend:spend;a.spent+=spend;a.balance+=spend;s.cash-=spend;m.spend+=spend;
  if(s.dios){
   const early=a.earlyMonth===s.t?a.earlyPayment:0;
   s.cash+=a.balance;m.paid+=a.balance+early;a.balance=0;
   appliedCardPayment(a,principal+spend);
   a.lastFullPayment=round2(principal+spend+early);
   cardRecord(a,'Dios · consumo '+L(a.lastSpend)+' · pago total '+L(a.lastFullPayment));
  }else delete a.lastFullPayment;
  if(a.level&&a.rules?.fee)collect(a.level*a.rules.fee);
  m.fees+=chargeMembership(a);m.insurance+=p.insurance;
  if(p.insurance){
   a.premiumDue=round2((a.premiumDue||0)+p.insurance);
   hub().premiumDue=round2((hub().premiumDue||0)+p.insurance);
   cardRecord(a,'Prima por cobrar · '+L(p.insurance));
   if(s.dios||!a.manual&&a.gross>=a.premiumDue){s.cash+=a.premiumDue;a.premiumDue=0}
  }
  if(s.dios&&spend){
   const before=a.points;
   m.rewards+=rewardPurchase(a,p,spend,0)+(p.processing||0);m.earned+=a.points-before;
  }else{m.earned+=cardPoints(a,p,spend);if(spend)m.rewards+=round2(spend*(p.cashback||0)/100)+(p.processing||0)}
  if(a.points>=500&&randomValley()<.3){
   const redeem=Math.floor(a.points/500)*500;
   a.points-=redeem;m.rewards+=round2(redeem*p.worth);
  }
  a.age++;
 }
 lib.monthly.unshift(m);
 return m;
}
function cardForm(i){
 const p=s.plastic.plans[i]||basePlan(),newPlan=i===s.plastic.plans.length;
 const textInput=(label,k)=>'<label class="field">'+label+'<input maxlength="32" id="cc'+k+'" value="'+esc(p[k])+'"></label>';
 const f=(title,k,min=0,max=1e8,step=1)=>field(title,'cc'+k,p[k],min,max,step);
 modal(newPlan?'Crear tarjeta':'Editar tarjeta','<div class="ccForm">'+
 group([textInput('Nombre','name'),textInput('Categoría','tier')])+
 group([f('Límite desde (L)','min',1),f('Límite hasta (L)','max',1),f('Interés anual (%)','apr',0,100,.01)],'trio')+
 '<h3>Seguro y membresía</h3>'+group([f('Seguro mensual (L)','insurance'),f('Membresía anual (L)','fee',0,1e8,.01),f('Cuotas de la membresía','installments',1,12),f('Superar para exonerar en 12 meses (L)','waive',0,1e8,.01)])+
 empty('Primer año gratis. Al iniciar cada año siguiente se compara el consumo del año anterior con el umbral. El seguro se transfiere a la aseguradora.')+
 '<h3>Plan de lealtad</h3>'+group([f('US$ de compra por punto','usd',.01,10000,.01),f('Lempiras por punto','worth',0,1000,.01),f('Tope de puntos por año','cap',0,1e7)],'trio')+
 '<p id="rewardExample"></p><h3>Política de emisión</h3>'+
 select('Modo','ccmode',['Revisión manual','Aprobar automáticamente dentro de ambos rangos','Pausar nuevas solicitudes'],p.mode)+
 group([f('Rechazar puntaje menor a','floor',300,850),f('Puntaje desde','low',300,850),f('Puntaje hasta','high',300,850)],'trio')+
 group([f('Rechazar ingreso menor a (L)','rejectIncome'),f('Ingreso bruto desde (L)','from'),f('Ingreso bruto hasta (L)','to')],'trio')+
 empty('El ingreso es mensual. Basta quedar por debajo de un mínimo de rechazo. Fuera de los rangos de aprobación, los demás casos pasan a revisión manual. Al guardar se evalúan también las solicitudes pendientes del producto.')+
 empty('Los límites ya emitidos se conservan. Los nuevos precios y puntos se aplican al siguiente cierre sin cambiar cuotas de membresía ya programadas.')+
 '<div class="spread ccSave"><span id="error"></span>'+action('Guardar tarjeta','planSave',i)+'</div></div>');
 const sample=()=>{
  const pts=Math.min(Math.floor(100/+$('ccusd').value),+$('cccap').value);
  $('rewardExample').textContent=$('ccusd').valueAsNumber>0?'Por US$ 100 se acumulan '+num(pts)+' puntos, equivalentes a L '+num(pts*+$('ccworth').value,2)+'.':'Indicá el consumo necesario por punto.';
 };
 for(const k of ['usd','worth','cap'])$('cc'+k).oninput=sample;
 sample();$('box').scrollTop=0;
}
function saveCardPlan(i){
 const lib=s.plastic,p=basePlan(),fresh=!lib.plans[i];
 for(const k of Object.keys(p))p[k]=['name','tier'].includes(k)?$('cc'+k).value.trim():value('cc'+k);
 ensure(p.name&&p.tier,'Completá nombre y categoría.');
 ensure(p.min<=p.max,'El límite inicial supera al final.');
 ensure(p.floor<=p.low&&p.low<=p.high,'Revisá el orden de los tres puntajes.');
 ensure(p.rejectIncome<=p.from&&p.from<=p.to,'Revisá el orden de los tres ingresos.');
 lib.plans[i]={...lib.plans[i],...p};
 if(fresh)cardLeads(i);else reviewCards(i);
}


function cardApplicant(i){
 const x=s.plastic.queue[i],p=s.plastic.plans[x.plan];
 modal('Solicitud de tarjeta',line(esc(x.name),esc(p.name))+line('Puntaje',x.score+' / 850')+line('Ingreso bruto mensual',cash(x.gross))+line('Evaluación',cardDecision(x,p))+line('Límites',cash(p.min)+' – '+cash(p.max))+field('Límite autorizado (L)','ccLimit',suggested(x,p),p.min,p.max)+'<p id="error"></p><div class="row">'+action('Emitir','ccIssue',i)+action('Rechazar','ccDeny',i,'')+'</div>');
}
function cardDetail(i){
 const x=s.plastic.accounts[i],p=x.contract||s.plastic.plans[x.plan];
 modal(esc(x.name)+' · '+esc(p.name),cupMeter(x)+line('Límite',cash(x.limit))+line('Saldo financiado',cash(x.balance,2))+line('Disponible',cash(x.limit-x.balance-(x.authorized||0),2))+line('Último consumo mensual',cash(x.lastSpend))+line('Seguro mensual',cash(p.insurance))+line('Prima pendiente',L(x.premiumDue||0))+
 line('Membresía',esc(x.renewal))+line('Membresía pendiente',cash(x.due,2))+line('Ciclo actual',((x.age-1+12)%12+1)*(x.age?1:0)+' de 12 meses')+
 line('Consumo acumulado',cash(x.spent,2))+line('Umbral de exoneración',cash(p.waive,2))+'<progress max="'+(p.waive||1)+'" value="'+x.spent+'"></progress>'+
 line('Próxima revisión',date(s.t+(x.age?((12-x.age%12)%12):12)))+
 line('Puntos del año',num(x.annual)+' / '+num(p.cap))+line('Puntos disponibles',num(x.points))+line('Valor de canje',cash(x.points*p.worth,2))+
 empty('Al cancelar, el titular liquida el saldo y las cuotas de membresía pendientes. El banco paga los puntos restantes. Se detienen los cargos futuros.')+'<p id="error"></p>'+action('Liquidar y cancelar','ccCancel',i,'danger'));
}
function designCard(p,i){
 return card('<div class="spread">'+pill(['Manual','Automática','Pausada'][p.mode])+btn('Editar','cardForm('+i+')')+'</div>',
 '<div class="ccFace theme'+i%4+'"><div class="spread"><strong>'+esc(p.name)+'</strong><small>'+esc(p.tier)+'</small></div><div class="ccChip"></div><div class="spread">•••• &nbsp; •••• &nbsp; •••• &nbsp; '+String(i+1).padStart(4,'0')+'<b>VALLE</b></div></div>'+
 line('Límite',money(p.min)+' – '+money(p.max))+line('Seguro mensual',cash(p.insurance))+line('Membresía desde año 2',cash(p.fee)+' · '+p.installments+' cuota(s)')+
 line('Exoneración anual','Más de '+cash(p.waive,2))+line('Tasa anual',pct(p.apr))+line('Un punto por','US$ '+num(p.usd,2))+line('Valor por punto','L '+num(p.worth,2))+line('Puntaje',p.low+' – '+p.high)+line('Ingreso bruto mensual',money(p.from)+' – '+money(p.to))+line('Emitidas',s.plastic.accounts.filter(x=>x.plan===i).length));
}
function cardsPage(){
 const l=s.plastic,plan=x=>l.plans[x.plan],m=l.monthly[0];
 const header=card('Tarjetas de crédito y lealtad','<div class="row">'+['Productos','Solicitudes · '+l.queue.length,'Emitidas · '+l.accounts.length,'Resultados','Historial'].map((t,i)=>btn(t,'cardPage='+i+';render()',cardPage===i?'primary':'')).join('')+'</div>','section');
 if(!cardPage)return header+'<div class="spread section">'+empty('Personalizá los productos o creá una nueva categoría.')+btn('＋ Crear tarjeta','cardForm('+l.plans.length+')','primary',!!s.ended)+'</div>'+group(l.plans.map(designCard),'calls');
 if(cardPage===1)return header+card('Solicitudes por evaluar',empty('Las solicitudes vencen después de dos cierres. Los rechazos automáticos aparecen en Historial.')+(l.queue.length?table(['Titular','Producto','Puntaje','Ingreso bruto mensual','Límite sugerido','Estado','Acción'],l.queue.map((x,i)=>[esc(x.name),esc(plan(x).name),x.score,cash(x.gross),cash(suggested(x,plan(x))),cardDecision(x,plan(x)),btn('Evaluar','cardApplicant('+i+')')])):empty('No hay solicitudes pendientes.')));
 if(cardPage===2)return header+card('Tarjetas activas',line('Saldo financiado',cash(creditCardsBalance()))+line('Puntos por canjear',num(sum(l.accounts.map(a=>a.points))))+
 (l.accounts.length?table(['Titular','Producto','Límite','Saldo','Consumo anual','Puntos','Membresía','Acción'],l.accounts.map((a,i)=>[esc(a.name),esc(plan(a).name),money(a.limit),money(a.balance),money(a.spent),num(a.points),esc(a.renewal),btn('Ver tarjeta','cardDetail('+i+')')])):empty('Emití una tarjeta desde Solicitudes.')));
 if(cardPage===3)return header+card('Cierres de tarjetas',empty('Las compras y pagos se simulan cada mes. Se acumulan puntos al tipo de cambio del cierre y se canjean automáticamente en bloques de 500. El seguro se cobra por cuenta de la aseguradora.')+
 (m?table(['Mes','Compras','Capital pagado','Intereses','Membresías','Exoneradas','Seguros','Puntos ganados','Canjes','Margen'],l.monthly.map(a=>[date(a.t),money(a.spend),money(a.paid),cash(a.interest),cash(a.fees),a.waived,cash(a.insurance),num(a.earned),cash(a.rewards),cash(a.interest+a.fees-a.rewards)])):empty('Disponible en el próximo cierre.')));
 return header+card('Últimos 500 movimientos',l.history.length?table(['Mes','Solicitud','Titular','Movimiento'],l.history.map(h=>[date(h.t),h.id,esc(h.name),displayLog(h.event)])):empty('Todavía no hay movimientos.'));
}
function validCards(l){
 if(l===undefined)return true;
 if(!l||!['plans','queue','accounts','monthly','history'].every(k=>Array.isArray(l[k]))||!Number.isInteger(l.seq))return false;
 const numbers=(x,keys)=>x&&keys.every(k=>Number.isFinite(x[k])&&x[k]>=0);
 return l.plans.every(p=>numbers(p,Object.keys(basePlan()).slice(2))&&typeof p.name==='string'&&typeof p.tier==='string'&&p.usd>0&&p.min<=p.max&&p.installments>=1&&p.installments<=12&&[0,1,2].includes(p.mode))&&
 [...l.accounts,...l.queue].every(x=>numbers(x,['plan','id','score','gross','t'])&&l.plans[x.plan]&&typeof x.name==='string')&&
 l.accounts.every(a=>numbers(a,['limit','balance','age','spent','annual','points','carryUSD','due','remaining','lastSpend'])&&typeof a.renewal==='string')&&
 l.history.every(h=>numbers(h,['id','t'])&&typeof h.name==='string'&&typeof h.event==='string')&&
 l.monthly.every(m=>numbers(m,['t','fees','spend','paid','insurance','interest','rewards','earned','waived']));
}



let savingsTab=0,categoryFilter=-1;
const families=['Ahorro','Cheques','Infantil','Juvenil','Programado','Plazo fijo','Preferencial','Remesas','Planilla','Incrementa'];
function initialCatalog(){
 const products=['Ahorro clásico','Cheques Valle','Ahorro infantil','Ahorro joven','Ahorro programado','Plazo Valle','Oro','Platino','Élite','Remesas Valle','Planilla Valle'].map((name,i)=>({
  name,category:[0,1,2,3,4,5,6,6,6,7,8][i],open:[500,1000,100,150,300,10000,15000,50000,100000,0,0][i],
  minimum:[300,500,50,100,300,10000,10000,25000,75000,0,0][i],rate:[3,1,3.5,3.25,4,5,4.25,4.5,5,3.5,2.75][i],step:0,top:0
 }));
 [50000,500000,1000000,1500000,2000000].forEach((v,i)=>products.push({name:'Incrementa · Plan '+(i+1),category:9,open:v,minimum:v,rate:[1.5,2,2.5,2.75,3][i],top:6+.25*i,step:.25}));
 return products;
}
const capOptions=['Máximo fijo','Básica · Plazo fijo de mercado','Élite · Plazo fijo de mercado + 3 puntos'];
function marketCap(mode){const market=reference('dr',2);ensure(Number.isFinite(market),'Falta referencia del plazo fijo.');return round2(market+(mode===2?3:0))}
function syncIncrementa(){
 if(!s.retail)return;
 function update(p){
  if(p.category!==9)return;
  if(p.peg===undefined){
   const key=p.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
   p.peg=/^incrementa.*(plan 1|basica)$/.test(key)?1:/^incrementa.*(plan 5|elite)$/.test(key)?2:0;
   if(p.name==='Incrementa · Plan 1')p.name='Incrementa Básica';
   if(p.name==='Incrementa · Plan 5')p.name='Incrementa Élite';
  }
  if(p.peg)p.top=marketCap(p.peg);
 }
 s.retail.plans.forEach(update);
 for(const a of s.retail.accounts){
  update(a.p);
  if(a.p.peg)a.current=Math.min(a.current,a.p.top);
 }
}
function capLine(p){return line(capOptions[p.peg||0],pct(p.top))}
function initRetail(){
 if(!s.retail)s.retail={plans:initialCatalog(),accounts:[],serial:0};
 syncIncrementa();
 if(!s.edu){
  s.edu={fund:1e7,grants:0,fees:0,received:1e7,events:[]};
 }
 if(!s.ended&&!s.edu.threshold70){
  s.edu.threshold70=true;
  s.pending.filter(x=>x.type===5).forEach(educationReview);
 }
}
function productBalance(){return s.retail?sum(s.retail.accounts.map(a=>a.balance)):0}
function totalDeposits(){return sum(s.dep)+productBalance()}
function nextSaver(){
 const n=s.retail.serial;
 return {name:cardNames[n%cardNames.length],gross:24000+(n*7900)%83000,score:780-(n*13)%225};
}
function accountEditor(i){
 const p=s.retail.plans[i]||{name:'',category:Math.max(0,categoryFilter),open:500,minimum:300,rate:3,step:.25,top:7};
 modal(s.retail.plans[i]?'Editar producto':'Crear producto',
 '<label class="field">Nombre<input id="savName" maxlength="40" value="'+esc(p.name)+'"></label>'+
 select('Categoría','savType',families,p.category)+group([field('Mínimo de apertura (L)','savOpen',p.open),field('Saldo mínimo mensual (L)','savMin',p.minimum)])+
 field('Tasa anual inicial (%)','savRate',p.rate,0,25,.01)+
 '<div id="savExtra">'+select('Seguimiento del máximo','savPeg',capOptions,p.peg||0)+group([field('Aumento mensual en puntos','savStep',p.step||.25,.01,25,.01),field('Tasa anual máxima (%)','savTop',p.top||7,0,25,.01)])+'</div>'+
 empty('Los cambios se aplican a nuevas aperturas. Las cuentas abiertas conservan sus condiciones.')+'<p id="error"></p>'+action('Guardar producto','saveDeposit',i));
 $('savType').onchange=()=>$('savExtra').hidden=+$('savType').value!==9;
 $('savType').onchange();
 let fixed=p.top||7;
 $('savTop').oninput=()=>{fixed=$('savTop').value};
 $('savPeg').onchange=()=>{
  const mode=+$('savPeg').value;
  $('savTop').readOnly=!!mode;
  $('savTop').value=mode?marketCap(mode):fixed;
 };
 $('savPeg').onchange();
}
function saveDeposit(i){
 const p={name:$('savName').value.trim(),category:value('savType'),open:value('savOpen'),minimum:value('savMin'),rate:value('savRate'),step:0,top:0};
 ensure(p.name,'Escribí el nombre del producto.');
 if(p.category===9){
  p.step=value('savStep');p.peg=value('savPeg');p.top=p.peg?marketCap(p.peg):value('savTop');
  ensure(p.peg||p.top>=p.rate,'La tasa máxima debe alcanzar la tasa inicial.');
 }
 s.retail.plans[i]=p;categoryFilter=p.category;
}
function openDeposit(i){
 ensure(!s.retail.plans[i].retired,'Producto retirado.');
 const p=s.retail.plans[i],x=nextSaver(),cardAllowed=[7,8].includes(p.category);
 modal('Apertura · '+esc(p.name),line('Titular simulado',esc(x.name))+line('Mínimo de apertura',cash(p.open))+line('Mínimo mensual',cash(p.minimum))+
 (p.category===9?capLine(p):'')+
 field('Depósito inicial (L)','firstDeposit',Math.max(p.open,p.minimum),p.open)+
 (p.category===4?field('Aporte cada mes (L)','recurring',500,1):'')+
 (p.category===7?field('Remesa mensual en US$','recurring',300,1,100000):'')+
 (p.category===8?line('Planilla mensual',cash(x.gross)):'')+
 (cardAllowed?empty('Se simula un retiro del 85 % de cada ingreso mensual. La cuenta retiene el resto.')+line('Ingreso bruto',cash(x.gross))+line('Puntaje',x.score+' / 850')+
 select('Tarjeta de crédito opcional','linkedPlan',['Sin tarjeta',...s.plastic.plans.map(a=>esc(a.name)+' · '+esc(a.tier))])+'<div id="linkedInfo"></div>':'')+
 '<p id="error"></p>'+action('Confirmar apertura','startDeposit',i));
 if(cardAllowed)$('linkedPlan').onchange=()=>{
  const plan=s.plastic.plans[value('linkedPlan')-1];
  $('linkedInfo').innerHTML=plan?line('Evaluación',plan.mode===2?'Producto pausado':cardDecision(x,plan))+line('Límites',cash(plan.min)+' – '+cash(plan.max))+field('Límite autorizado (L)','linkedLimit',suggested(x,plan),plan.min,plan.max):'';
 };
}
function startDeposit(i){
 ensure(!s.retail.plans[i].retired,'Producto retirado.');
 const p=s.retail.plans[i],who=nextSaver(),balance=value('firstDeposit'),lib=s.plastic;
 assertCoreLimit(balance);
 ensure(balance>=p.open,'No alcanza el mínimo de apertura.');
 let cardId=0,choice=[7,8].includes(p.category)?value('linkedPlan'):0;
 const recurring=[4,7].includes(p.category)?value('recurring'):p.category===8?who.gross:0;
 if(choice){
  const plan=lib.plans[choice-1];
  ensure(plan.mode!==2,'Elegí una tarjeta activa o abrí sin tarjeta.');
  const x={...who,plan:choice-1,t:s.t,id:++lib.seq};
  cardId=x.id;lib.queue.push(x);issueCard(x,value('linkedLimit'));
 }
 s.retail.accounts.unshift({p:{...p},holder:who.name,id:++s.retail.serial,balance,low:balance,prior:balance,current:p.peg?Math.min(p.rate,p.top):p.rate,recurring,cardId,last:0,flow:0,age:0});
 s.cash+=balance;s.clients++;savingsTab=1;
}
function savingsClose(){
 let paid=0;
 for(const a of s.retail.accounts){
  const p=a.p;
  if(a.conditions)continue
  a.flow=round2(a.recurring*(p.category===7?s.fx:1));
  const net=round2(a.flow*(a.payroll||[7,8].includes(p.category) ? .15 : 1));
  s.cash+=net;a.balance=round2(a.balance+net);
  const meets=a.low>=p.minimum;
  a.last=meets?round2(a.balance*a.current/1200):0;
  if(p.category===9)a.current=Math.min(p.top,meets&&a.low>=a.prior?round2(a.current+p.step):p.rate);
  a.prior=a.low;a.balance=round2(a.balance+a.last);a.low=a.balance;paid+=a.last;a.age++;
 }
 return paid;
}
function saverDetails(i){
 const a=s.retail.accounts[i],p=a.p;
 const cc=s.plastic.accounts.find(x=>x.id===a.cardId);
 modal(esc(p.name)+' · '+esc(a.holder),line('Saldo',cash(a.balance,2))+line('Mínimo registrado este mes',cash(a.low,2))+line('Mínimo exigido',cash(p.minimum))+line('Tasa anual vigente',pct(a.current))+
 (p.category===9?capLine(p)+line('Mínimo del mes anterior',cash(a.prior,2)):'')+
 line('Último interés abonado',cash(a.last,2))+line('Último ingreso automático',cash(a.flow,2))+
 (cc?line('Tarjeta vinculada',esc(s.plastic.plans[cc.plan].name))+line('Límite',cash(cc.limit)):'')+
 field('Movimiento (L)','movement',500,1)+'<div class="row">'+action('Depositar','cashIn',i)+action('Retirar','cashOut',i,'')+action('Cerrar cuenta','closeDeposit',i,'danger')+'</div><p id="error"></p>');
}
function catalog(){
 const r=s.retail;
 const intro=card('Cuentas por categoría','<div class="row">'+['Productos','Contratos · '+r.accounts.length,'Captación agregada simulada','Vencimientos','Disponibilidad'].map((x,i)=>btn(x,'savingsTab='+i+';render()',savingsTab===i?'primary':'')).join('')+'</div>'+line('Depósitos totales',money(totalDeposits()))+line('Captación agregada simulada',L(sum(s.dep)))+line('Saldos de cuentas individuales',L(productBalance()))+empty('El total suma la captación estadística sin cuentas nominativas y los saldos individuales una sola vez.'),'section');
 if(savingsTab===3)return intro+panel('Vencimientos',rowsOf('Cuenta|Vence|Devengado',hub().terms,x=>[x.account,when(x.until),L(x.interest)]));
 if(savingsTab===4)return intro+panel('Disponibilidad',rowsOf('Cuenta contable|Titular|Saldo|Disponible|Retenido o restringido|Devengado',r.accounts,a=>['D'+a.id,esc(a.holder),L(a.balance),L(spendable(a)),L(a.balance-spendable(a)),L(termOf(a)?.interest||a.unpaid||0)]));
 if(savingsTab===2)return intro+depositSummary();
 if(savingsTab===1)return intro+card('Cuentas individuales',empty('El saldo mínimo del mes determina si la cuenta gana intereses. Los abonos se capitalizan al cierre.')+(r.accounts.length?table(['Titular','Producto','Saldo','Tasa anual','Último interés','Acción'],r.accounts.map((a,i)=>[esc(a.holder),esc(a.p.name),cash(a.balance,2),pct(a.current),cash(a.last,2),btn('Gestionar','saverDetails('+i+')')])):empty('Abrí una cuenta desde Productos.'))+btn('Volver al catálogo','savingsTab=0;render()'));
 const items=r.plans.map((p,i)=>({p,i})).filter(({p})=>categoryFilter===-1||p.category===categoryFilter);
 return intro+'<div class="spread section">'+select('Filtrar categoría','categoryList',['Todas',...families],categoryFilter+1)+'</div>'+
 empty('Los máximos de Incrementa Básica y Élite siguen el plazo fijo del mercado incluso en modo manual. La tasa aplicada nunca supera el máximo vigente. Incrementa sube la tasa si el saldo mínimo mensual se mantiene o aumenta y cumple el mínimo exigido. Si baja, vuelve a la tasa inicial. Por debajo del mínimo no se pagan intereses ese mes.')+
 group(items.map(({p,i})=>card(esc(p.name),pill(families[p.category])+line('Apertura',cash(p.open))+line('Mínimo mensual',cash(p.minimum))+line('Tasa anual',pct(p.rate))+
 (p.category===9?line('Aumento mensual',num(p.step,2)+' puntos')+capLine(p):[7,8].includes(p.category)?empty('Tarjeta de crédito opcional al abrir.'):'')+
 '<div class="row">'+(p.retired?pill('⏸ Retirado'):btn('Editar','accountEditor('+i+')')+action('Retirar','removeDeposit',i,'danger'))+'</div>')),'calls');
}


function gradeLabel(v){return num(v,Number.isInteger(v*1000)?3:4)+' %'}
function gradeAverage(x){return sum(x.grades)/3}
function gradeResult(x){
 // Comparar la suma decimal exacta con 3 × 70, incluso con distintas precisiones.
 const grades=x.grades.map(g=>{
  const [digits,exponent=0]=String(g).split('e');
  const [whole,fraction='']=digits.split('.');
  return {units:BigInt(whole+fraction),places:fraction.length-Number(exponent)};
 });
 const scale=Math.max(0,...grades.map(g=>g.places));
 const total=grades.reduce((n,g)=>n+g.units*10n**BigInt(scale-g.places),0n);
 return total>=210n*10n**BigInt(scale)?1:-1;
}
function studyRecord(x,result){
 s.edu.events.unshift({id:x.folio,t:s.t,average:gradeAverage(x),result,grant:result==='Aprobado'?x.amount:0});
 s.edu.events=s.edu.events.slice(0,120);
}
function educationReview(x){
 if(!s.pending.includes(x))return;
 x.approved=gradeResult(x)>0;
 if(!x.approved){
  s.pending.splice(s.pending.indexOf(x),1);
  s.rejections.unshift({month:s.t,folio:x.folio,name:x.name,why:'Promedio académico de '+gradeLabel(gradeAverage(x))});
  studyRecord(x,'Rechazado');log('Educación · Rechazo por promedio · #'+x.folio);
 }else{
  try{approve(x,'Programa educativo');log('Educación · Desembolso · #'+x.folio)}
  catch(e){
   if(x.waiting!==e.message)log('Educación · #'+x.folio+' aprobado · Desembolso pendiente · '+e.message);
   x.waiting=e.message;
  }
 }
}
function trustMonth(){
 const e=s.edu;
 if(e.lastFeeMonth===s.t)return 0;
 e.lastFeeMonth=s.t;
 const fee=round2(e.fund*.08/12);
 e.fees+=fee;e.fund-=fee;
 if((s.t+1)%12===0){e.received+=1e7-e.fund;e.fund=1e7}
 return fee;
}
function trustView(){
 const e=s.edu;
 return card('Fideicomiso de Educación',empty('La Secretaría repone el fondo simulado hasta '+money(1e7)+' cada año. El fondo paga el 50 % de cada matrícula y tu banco financia el resto al 4 % fijo. La comisión de administración es del 8 % anual sobre el saldo, liquidada cada mes.')+
 group([line('Aportes acumulados',cash(e.received,2))+line('Saldo externo',cash(e.fund,2)),line('Becas desembolsadas',cash(e.grants,2))+line('Comisiones recibidas',cash(e.fees,2))])+
 empty('Decisión automática según el promedio de las tres notas. Se aprueba desde 70 % y se rechaza por debajo de 70 % sin redondear el promedio. El desembolso exige saldo en el fondo, caja y solvencia suficientes.')+
 '<details><summary>Últimas decisiones · '+e.events.length+'</summary>'+table(['Mes','Expediente','Promedio','Decisión','Subsidio'],e.events.map(x=>[date(x.t),x.id,gradeLabel(x.average),esc(x.result),cash(x.grant)]))+'</details>','section');
}
function remainingShares(x){return x.owned||x.name===bankList[s.career.employer]?0:Math.max(0,1e6-x.held)}
function absorb(x){
 ensure(x&&x.owned&&!x.absorbed&&x.held>=510000,'Primero adquirí el control de la entidad.');
 const r=hub().rivals.find(a=>a.name===x.name);
 ensure(r&&r.equity>0&&r.status!=='Fusionado'&&Math.abs(r.assets-r.equity-r.debt-r.deposits)<.01,'Falta un balance verificable para fusionar.');
 if(!confirm('¿Incorporar el balance de '+x.name+'? Se eliminará la inversión sin vender títulos.'))return false;
 post('Previo a adquisición');
 const value=round2(x.held*x.price),equity=round2(r.equity),minority=round2(equity*(1-x.held/1e6));
 const intercompany=s.debts.filter(d=>d.lender===r.id),eliminated=round2(totalOf(intercompany,d=>d.amount));
 ensure(eliminated<=r.loans,'Falta conciliar la deuda entre entidades.');
 const loans=round2(r.loans-eliminated),deposits=round2(r.deposits),debt=round2(r.debt);
 const available=round2(deposits+debt+equity-loans-eliminated),difference=round2(value+minority-equity);
 const goodwill=Math.max(0,difference),gain=Math.max(0,-difference);
 ensure(available>=0,'Balance de la adquirida insuficiente.');
 s.debts=s.debts.filter(d=>d.lender!==r.id);
 (hub().mergers??=[]).push({name:x.name,day:dayNo(),eliminated,loans,deposits,debt,available,minority,goodwill,held:x.held,value,source:structuredClone(r)});
 Object.assign(r,{assets:0,equity:0,deposits:0,loans:0,debt:0,clients:0,status:'Fusionado',action:'Integrado en '+s.name});
 x.absorbed=true;x.change=0;if(s.news.i===equityId(bankList.indexOf(x.name)))s.news=nextNews();
 x.converted=value;x.held=0;x.cost=0;s.carry+=gain;
 voucher('Incorporación de balance',x.name,{shares:-value,debt:eliminated,mergedAssets:loans,mergedDeposits:-deposits,mergedDebt:-debt,mergedCash:available,minority:-minority,goodwill,gain:-gain});
 return true;
}
function validRetail(o){
 const numeric=(v)=>Number.isFinite(v)&&v>=0,check=(x,keys)=>x&&keys.every(k=>numeric(x[k]));
 const plan=p=>check(p,['open','minimum','rate','top','step'])&&typeof p.name==='string'&&Number.isInteger(p.category)&&!!families[p.category]&&(p.peg===undefined||p.category===9&&[0,1,2].includes(p.peg));
 const r=o.retail,e=o.edu;
 if(r!==undefined&&(!r||!numeric(r.serial)||!Array.isArray(r.plans)||!r.plans.every(plan)||!Array.isArray(r.accounts)||!r.accounts.every(a=>check(a,['id','balance','low','prior','current','recurring','cardId','last','flow','age'])&&plan(a.p)&&typeof a.holder==='string')))return false;
 return e===undefined||check(e,['fund','grants','fees','received'])&&Array.isArray(e.events)&&e.events.every(x=>check(x,['id','t','average','grant'])&&typeof x.result==='string');
}


function upgrade(){
 initCards();
 s.rejectRules??={mora:0,days:30,mode:0,low:600,high:650};
 s.rejections??=[];
 initRetail();
 if(s.stock.length===10)s.stock.push(...initial().stock.slice(10));
 let n=s.network;
 if(n.chats.length===8){
  const room=n.chats.pop();
  while(n.chats.length<ROOM){n.chats.push([]);n.contact.push(-1);n.rapport.push(35);n.borrow.push(-1)}
  n.chats.push(room);
 }
 if(!s.blocks){s.blocks=[];if(!s.ended)newRound()}
}
function openBlocks(){return s.blocks.filter(b=>!b.done&&!integrated(b.id)&&stakeholder(b.id).held+b.qty<=1e6)}
function blocksView(){
 const offers=openBlocks();
 return card('Ofertas privadas de CEO · '+date(s.t),empty('Negociá paquetes directamente en efectivo. Las cotizaciones sirven de referencia. La bolsa se habilita con la licencia 3.')+
 (offers.length?table(['Entidad','CEO','Acciones','Precio de bolsa','Propuesta','Negociación'],offers.map(b=>[bankList[b.id],btn(directors[b.id],'privateChat('+b.id+')'),num(b.qty),cash(stakeholder(b.id).price,2),pct(b.ask),btn('Negociar','blockWindow('+b.id+')','primary')])):empty('Nuevas propuestas al cierre, según disponibilidad.')),'section');
}
function blockWindow(i){
 const b=openBlocks().find(z=>z.id===i),x=stakeholder(i);
 if(!b)return;
 modal('Negociación privada',pill(bankList[i])+'<h3>'+directors[i]+' ofrece '+num(b.qty)+' acciones</h3>'+line('Cotización',cash(x.price,2))+line('Precio solicitado',pct(b.ask))+
 '<label class="field">Tu ajuste sobre la cotización <input type="range" min="-50" max="20" id="discount" value="'+b.ask+'"></label><div class="spread"><small>−50 %</small><strong id="adjust"></strong><small>+20 %</small></div><div id="quote"></div><p id="error"></p>'+action('Enviar propuesta','counter',i)+' '+action('Descartar','declineBlock',i,''));
 $('discount').oninput=()=>{
  let v=+$('discount').value,price=x.price*(1+v/100);
  $('adjust').textContent=pct(v);
  $('quote').innerHTML=line('Precio por acción',cash(price,4))+line('Total a pagar',cash(price*b.qty,2))+line('Caja restante',cash(s.cash-price*b.qty))+line('Participación resultante',pct((x.held+b.qty)/10000));
 };
 $('discount').oninput();
}
function stockFilter(){
 const q=$('searchStock').value.toLowerCase(),kind=+$('sector').value;
 document.querySelectorAll('#marketRows tbody tr').forEach((r,i)=>{
  const type=i<6||i>=10&&i<18?1:i>=18&&i<30?2:3;
  r.hidden=!(issuers[i]+' '+codes[i]).toLowerCase().includes(q)||!!kind&&(kind===4?!s.stock[i].held:type!==kind);
 });
}
function tenderExtra(c){
 const previous=s.network.awards.find(a=>a.i===c.i);
 return '<details><summary>Ver condiciones y competencia</summary>'+line('Expediente',date(s.t)+' / '+(c.i+1))+line('Entidades rivales',bankList.filter((_,i)=>!isEmployer(i)&&!integrated(i)).length)+line('Última tasa ganadora',previous?pct(previous.bids[0].rate):'Primera ronda')+
 line('Inicio previsto',date(s.t+1))+line('Último pago',date(s.t+c.term))+
 empty(['Custodia separada y liquidación mensual de honorarios.','Cobros, conciliación y reportes mensuales incluidos.','El depósito no exige participación accionaria. Se devuelve completo al vencimiento.'][c.i])+'</details>';
}
function draftBid(c){
 const i=c.i;
 $( 'estimate'+i).innerHTML=previewBid({...c,plan:+$('plan'+i).value},$('bid'+i).valueAsNumber);
}
const optionsPlan=['Estándar','Atención prioritaria · +5 calidad','Servicio integral · +10 calidad'];






















const officers=['Elena','Carlos','Lucía'];
function issues(x,a){
 let d=dossier(x),c=capacity(x,d),out=[];
 if(a.type&&a.type!==x.type+1)out.push('producto');
 if(x.score<a.score)out.push('puntaje');
 if(x.amount<a.min||x.amount>a.max)out.push('monto');
 if(c.dti>a.dti)out.push('endeudamiento');
 if(c.left<0)out.push('ingreso insuficiente');
 if(d.usage>a.use)out.push('uso de tarjetas');
 if(d.worst>a.late)out.push('mora histórica');
 if(x.term>a.term)out.push('plazo');
 if(s.cash-x.amount<totalDeposits()*simReg().reserve/100||capital()<.105*(credit()+x.amount+stocks()*1.5))out.push('reservas o solvencia');
 return out;
}
function rejectionReasons(x,r=s.rejectRules){
 if(x.type===5)return [];
 const reasons=[];
 if(r.mora){
  const d=dossier(x),days=r.mora===1?d.current:d.worst;
  if(days>r.days)reasons.push((r.mora===1?'Mora actual':'Mora histórica máxima')+' de '+days+' días, superior a '+r.days);
 }
 if(r.mode===1&&x.score<r.low)reasons.push('Puntaje '+x.score+' inferior a '+r.low);
 if(r.mode===2&&x.score>=r.low&&x.score<=r.high)reasons.push('Puntaje '+x.score+' dentro de '+r.low+'–'+r.high);
 return reasons;
}
function rejectMatch(x){
 const reasons=rejectionReasons(x);
 if(!reasons.length)return false;
 const index=s.pending.indexOf(x);
 if(index<0)return false;
 s.pending.splice(index,1);
 const why=reasons.join(' · ');
 s.rejections.unshift({month:s.t+(s.day>monthDays()?1:0),folio:x.folio,name:x.name,why});
 log('Rechazo automático · Expediente '+x.folio+' · '+why);
 return true;
}
function readRules(){
 const mora=value('rejectMora'),mode=value('rejectMode');
 const r={mora,mode,days:mora?value('rejectDays'):s.rejectRules.days,low:mode?value('rejectLow'):s.rejectRules.low,high:mode===2?value('rejectHigh'):s.rejectRules.high};
 ensure(mode!==2||r.low<=r.high,'El puntaje inicial debe ser menor o igual al final.');
 return r;
}
function previewRules(){
 const mode=+$('rejectMode').value;
 $('rejectDays').disabled=!+$('rejectMora').value;
 $('rejectLow').disabled=!mode;
 $('rejectHigh').disabled=mode!==2;
 $('lowLabel').textContent=mode===1?'Menor que':'Desde';
 try{
  const r=readRules(),matches=s.pending.filter(x=>rejectionReasons(x,r).length);
  $('rejectPreview').innerHTML=matches.length?pill(matches.length+' por rechazar','danger')+' '+matches.map(x=>esc(x.name)+' (#'+x.folio+')').join(', '):'Ninguna solicitud pendiente coincide.';
 }catch(e){$('rejectPreview').textContent=e.message}
}
function rejectionPanel(){
 const r=s.rejectRules,active=r.mode||r.mora;
 return card('<div class="spread">Rechazo automático '+pill(active?'Activo':'Desactivado',active?'warn':'')+'</div>',
 '<details id="ruleForm" oninput="previewRules()" onchange="previewRules()"><summary>Configurar mora y puntaje</summary>'+
 empty('Se rechaza si se cumple cualquiera de las reglas activas, antes de evaluar las aprobaciones de los agentes. Educación queda excluida.')+
 group([select('Atrasos','rejectMora',['Desactivado','Mora actual','Mayor mora histórica'],r.mora),field('Más de estos días','rejectDays',r.days,0,90)])+
 group([select('Puntaje','rejectMode',['Desactivado','Menor que','Dentro del rango inclusivo'],r.mode),field('<span id="lowLabel">Desde</span>','rejectLow',r.low,300,850),field('Hasta','rejectHigh',r.high,300,850)],'trio')+
 '<p id="rejectPreview" aria-live="polite"></p><div class="row">'+action('Guardar para nuevas solicitudes','saveReject')+action('Guardar y rechazar coincidencias','applyReject',0,'')+'</div></details>'+
 (s.rejections.length?'<details><summary>Rechazos automáticos · '+s.rejections.length+'</summary>'+table(['Mes','Expediente','Titular','Motivo'],s.rejections.map(x=>[date(x.month),x.folio,esc(x.name),esc(x.why)]))+'</details>':''),'section');
}

function reason(x){
 const causes=rejectionReasons(x);
 if(causes.length)return 'Coincide con las reglas de rechazo · '+causes.join(' · ');
 return s.agents.map((a,i)=>a.on?officers[i]+' · '+(issues(x,a).join(', ')||'cumple'):'').filter(Boolean).join(' / ')||'Revisión manual. Los agentes están desactivados.';
}
function autoReview(x){
 if(x.type===5)return educationReview(x);
 if(s.dios){
  x.approved=true;
  try{guardCredit();assertCoreLimit(x.amount);checkGuaranteedFunds(x.amount)}catch(err){x.waiting=err.message;return}
  if(capital()<simReg().solvency/100*(credit()+x.amount+stocks()*1.5)){x.waiting='Límite de solvencia';return}
  delete x.waiting;approve(x,'Dios');
  return;
 }
 if(expert()?.freeze>=dayNo()||rejectMatch(x))return;
 let i=s.agents.findIndex(a=>a.on&&!issues(x,a).length);
 if(i<0)return;
 approve(x,officers[i]);log(officers[i]+' aprobó el expediente '+x.folio+' por '+native(x.amount));
}
function agentsPanel(){
 return card('Agentes de crédito',empty('El primer agente que cumpla todas las reglas aprobará cada nueva solicitud. Los demás casos quedan para vos. Siempre se verifican el ingreso disponible y las reservas.')+
 s.agents.map((a,i)=>'<details><summary>'+officers[i]+' · '+(a.on?'Activo':'Inactivo')+' · '+(products[a.type-1]||'Todos los productos')+'</summary>'+
 group([select('Modo','on'+i,['Inactivo','Automático'],+a.on),select('Producto','type'+i,['Todos',...products],a.type),
 field('Puntaje mínimo','score'+i,a.score,300,850),field('Plazo máximo en meses','term'+i,a.term,1,360),
 field('Monto mínimo (L)','min'+i,a.min),field('Monto máximo (L)','max'+i,a.max),
 field('Cuotas / ingreso máx. (%)','dti'+i,a.dti,0,100),field('Uso de tarjetas máx. (%)','use'+i,a.use,0,100),
 select('Mora histórica máxima','late'+i,['Sin atrasos','30 días','60 días','90 días'],a.late/30)])+'</details>').join('')+
 '<div class="row">'+action('Guardar agentes','policy')+action('Guardar y evaluar pendientes','review',0,'')+'</div>');
}
function policies(){
 s.agents=s.agents.map((a,i)=>{
   let p={}; for(let k of Object.keys(a))p[k]=value(k+i);
   p.on=!!p.on;p.late*=30;ensure(p.min<=p.max,'Revisá los montos de '+officers[i]);return p;
 });
}

const publicBank='Banco Nacional',bankList=[...issuers.slice(0,6),publicBank,...issuers.slice(10,30),...["Cooperativa Esperanza", "Cooperativa Occidente", "Cooperativa Colmena", "Cooperativa Solidaridad", "Cooperativa Aurora", "Cooperativa Encuentro", "Cooperativa Cafetal", "Cooperativa Alianza"]];
const directors=['Valeria Santos','Andrés Pineda','Laura Gómez','Mateo Cruz','Eva Fuentes','Hugo Lara','Isabel Paz'];
const sectors=['crédito agrícola','comercio exterior','banca digital','vivienda','ahorro familiar','finanzas empresariales','desarrollo público'];
const ROOM=bankList.length;
directors.push(...['Sara Molina','Juan Ruiz','David López','Inés Lara','Esteban Arias','Rosa León','Iván Santos','Paola Solís','Mario Lago','Carla Medina','Luis Ramos','Nora Rivas','Alan Reyes','Eva Torres','Ana Durán','Pablo Soto','José Aguilar','Amelia Paz','Marco Díaz','Olga Guerra','Elisa Flores','Diana García','Ángel Paz','Karen Ponce','Daniel Cruz','Pedro Peña','Andrea Mejía','Julia Valle']);
while(sectors.length<ROOM)sectors.push(sectors.length>=27?'ahorro cooperativo':['microcrédito','inversión','servicios digitales'][sectors.length%3]);

const categories=['Fideicomiso','Servicios financieros','Subasta de depósitos'];
const mandates=[
 ['Fondo de becas','Patrimonio vial','Plan de pensiones','Fondo de vivienda'],
 ['Pago de nómina','Recaudación municipal','Pagos a proveedores','Cobro de matrículas'],
 ['Excedentes de caja','Reservas de tesorería','Colocación de fondos','Depósito institucional']
];
const clientsPublic=['Municipalidad del Valle','Universidad del Norte','Instituto de Previsión','Empresa de Agua','Cooperativa del Sur','Fundación Horizonte'];
let channel=ROOM,contestTab=0;
function monthlyCalls(){
 return categories.map((_,i)=>{
  const amount=Math.floor(rand(2,9))*[5e6,2e6,1e6][i],base=[1.4,2.5,s.base+.4][i];
  return {i,client:(s.t+i*2)%6,title:(s.t+i)%4,amount,term:[12,6,3][i],min:round2(base*[.25,.25,.65][i]),max:round2(base*1.6),base,bid:null};
 });
}
function initNetwork(){
 if(s.network)return;
 s.network={chats:Array.from({length:ROOM+1},()=>[]),rapport:directors.map(()=>35),contact:directors.map(()=>-1),borrow:directors.map(()=>-1),calls:monthlyCalls(),awards:[],deals:[]};
}
function stateWorth(){return 120e6+s.t*225000}
function privateChat(i){channel=i;openPage(16)}
function chatLine(i,author,body){
 const thread=s.network.chats[i];thread.push({author,body,time:s.day+' '+date(s.t)});if(thread.length>80)thread.shift();
}
function directorReply(i,question){
 const q=question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),n=s.network;
 if(/licita|subasta|fideicom|concurso|ofert|colocacion/.test(q)){
   return ['En fideicomisos, una comisión baja ayuda. Verificá que cubra el costo mensual.','La tarifa anual de servicios se calcula sobre el volumen contratado. Cuidá tu margen.','En depósitos gana puntos quien paga más. Reservá el principal para devolverlo al vencimiento.','Con confianza alta podés competir sin regalar el servicio.','La solvencia y la liquidez se revisan al cierre.','Invertir en tecnología mejora tu evaluación técnica.','Participamos en los tres concursos como banco público. Las ofertas se revelan al cierre.'][i<7?i:i%6];
 }
 if(/gobierno|publico|estatal|privad|accion|comprar|fusion/.test(q))return i===6?'Somos 100 % del Estado. No vendemos acciones ni aceptamos adquisiciones.':i>=27?'Somos una cooperativa de socios. Podemos firmar convenios.':integrated(i)?'Ya somos tu filial.':openBlocks().some(b=>b.id===i)?'Te envié una oferta de acciones. Podés contraofertar desde esta conversación privada.':'Por ahora no tengo un paquete en venta. Revisá las ofertas del próximo mes.';
 if(/alianza|convenio|asocia|socio/.test(q))return i===6?'Nuestro mandato es público. Podemos operar créditos interbancarios, pero no formar sociedades privadas.':integrated(i)?'Somos tu filial.':s.alliances.includes(i)?'El convenio sigue vigente.':'Podemos asociarnos. Abrí mi conversación privada y elegí Asociar para formalizar el convenio.';
 if(/presta|financ|credito|liquidez|linea|dinero/.test(q))return n.borrow[i]===s.t?'Ya desembolsamos una línea este mes.':'En privado puedo ofrecerte una línea a seis meses al '+pct(chatRate(i))+' anual, sujeta a solvencia.';
 if(/dolar|divisa|lempira/.test(q))return 'Mi referencia es '+num(s.fx,2)+' HNL por dólar. La proyección es '+num(s.news.forecast,2)+'.';
 if(/interes|tasa|mercado/.test(q))return 'La tasa de referencia está en '+pct(s.base)+'. Nuestra prioridad es '+sectors[i]+'.';
 if(/gracias|adios|hasta luego/.test(q))return 'Un gusto conversar. Seguimos en contacto desde '+bankList[i]+'.';
 if(/hola|buen|quien|nombre|saludo/.test(q))return 'Hola, soy '+directors[i]+'. Dirijo '+bankList[i]+' y me especializo en '+sectors[i]+'.';
 return 'Desde '+bankList[i]+' puedo hablarte de '+sectors[i]+'. ¿Querés consultar sobre créditos, alianzas, el dólar o las licitaciones?';
}
function chatRate(i){return round2(s.base+(i===6?1:1.8+i*.1)-s.network.rapport[i]/100)}
function sendChat(text){
 const body=(text||$('msg').value).trim().slice(0,300);if(!body||s.ended)return;
 const n=s.network;
 chatLine(channel,-1,body);
 directors.forEach((_,i)=>{
  if(isEmployer(i)||channel!==ROOM&&channel!==i)return;
  if(channel===i&&n.contact[i]!==s.t){n.contact[i]=s.t;n.rapport[i]=Math.min(100,n.rapport[i]+5)}
  chatLine(channel,i,directorReply(i,body));
 });
 render();$('msg').focus();
}
function filterContacts(q){
 const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 document.querySelectorAll('.roster button').forEach(b=>b.style.display=norm(b.textContent).includes(norm(q))?'':'none');
}
function chatScreen(){
 const n=s.network,i=channel,all=i===ROOM,thread=n.chats[i],pub=i===6;
 const roster=card('Directorio','<input aria-label="Buscar entidad o director" placeholder="Buscar entidad o director" oninput="filterContacts(this.value)">'+[ROOM,...directors.map((_,k)=>k).filter(k=>!isEmployer(k))].map(k=>
   btn(k===ROOM?'Sala nacional · '+(ROOM-(s.career.employer>=0?1:0))+' CEO':directors[k]+'<br><small>'+bankList[k]+(k===6?' · Estatal':'')+'</small>','privateChat('+k+')',k===i?'primary':'')).join(''),'roster');
 return group([roster,card(all?'Sala nacional':directors[i]+' · '+bankList[i],
  empty('Conversación simulada con respuestas por tema. '+(all?'Los directores responden en esta sala.':'La primera charla privada de cada mes mejora la relación y la tasa ofrecida.'))+
  (all?'':line(pub?'100 % del Estado':i>=27?'Cooperativa':integrated(i)?'Filial':'Capital privado','Relación '+n.rapport[i]+'/100'))+
  (openBlocks().some(b=>b.id===i)?btn('Negociar acciones','blockWindow('+i+')','primary'):all?link('Ofertas privadas',9):'')+
  '<div id="messages" role="log">'+(thread.length?thread.map(m=>'<div class="bubble '+(m.author===-1?'mine':'')+'"><small>'+(m.author===-1?'Vos':directors[m.author]+' · '+bankList[m.author])+' · '+esc(m.time)+'</small><div>'+esc(m.body)+'</div></div>').join(''):empty('Escribí un saludo o elegí un tema para empezar.'))+'</div>'+
  '<div class="row">'+['Licitaciones','Créditos','Alianzas','Dólar'].map(t=>btn(t,"sendChat('"+t+"')",'quiet')).join('')+'</div>'+
  '<form class="compose" onsubmit="event.preventDefault();sendChat()"><input id="msg" aria-label="Mensaje" maxlength="300" placeholder="Escribí tu mensaje…" required><button class="primary">Enviar</button></form>'+
  (all?link('Ver licitaciones',17):'<div class="row">'+(integrated(i)?pill('Banco integrado'):(n.borrow[i]===s.t?pill('Línea utilizada'):action('Pedir '+money(1e6)+' · 6 meses · '+pct(chatRate(i))+' anual','chatLoan',i)))+(i!==6&&!integrated(i)&&!s.alliances.includes(i)?action('Asociar · '+money(80000),'ally',i,''):'')+'</div>'))],'chatlayout');
}
function terms(c,rate){
 const revenue=c.amount*rate/1200,cost=(c.i===2?revenue:c.amount*[.005,.009][c.i]/12)+(c.plan||0)*c.amount/12000;
 return {revenue:c.i===2?0:revenue,cost,net:c.i===2?-cost:revenue-cost};
}
function tenderScore(c,rate,quality){
 let price=(rate-c.min)/(c.max-c.min);
 return round2(70*(c.i===2?price:1-price)+.3*Math.min(100,quality));
}
function quality(){return Math.min(100,s.trust*.60+s.tech*5+Math.min(15,s.branches.length*3)+(s.staff[3]?5:0))}
function settleCalls(){
 const n=s.network;
 for(let c of n.calls){
  const bids=[];
  bankList.forEach((name,k)=>{
   if(isEmployer(k)||integrated(k))return;
   const rate=round2(c.base*rand(.78,1.22));
   bids.push({name,rate,points:tenderScore(c,rate,k===6?84:62+k%7*4)});
  });
  let eligible=ratio()>=10.5&&liquidity()>=100;
  if(c.bid!==null)bids.push({name:s.name,own:true,rate:c.bid,points:eligible?tenderScore(c,c.bid,quality()+5*(c.plan||0)):-1});
  bids.sort((a,b)=>b.points-a.points);
  const win=bids[0],title=mandates[c.i][c.title];
  n.awards.unshift({...c,bids,month:s.t-1});
  if(win.own){
    n.deals.push({...c,left:c.term,start:s.t});
    if(c.i===2){
     s.cash+=c.amount;s.debts.push({name:'Depósito · '+clientsPublic[c.client],amount:c.amount,rate:c.bid,term:c.term});
    }
    s.rep=Math.min(100,s.rep+1);
  }
  if(c.bid!==null)log(title+' · '+(win.own?'Adjudicado a tu banco':!eligible?'Oferta descalificada por solvencia o liquidez':'Ganó '+win.name)+' · '+pct(win.rate));
 }
 n.calls=monthlyCalls();
}
function serviceDeals(){
 let fees=0,cost=0;
 for(let c of s.network.deals){
   if(c.i!==2){let flow=terms(c,c.bid);fees+=flow.revenue;cost+=flow.cost}else cost+=(c.plan||0)*c.amount/12000;
   if(--c.left===0)log('Contrato finalizado · '+mandates[c.i][c.title]);
 }
 s.network.deals=s.network.deals.filter(c=>c.left>0);
 return {fees,cost};
}


function previewBid(c,rate){
 if(!Number.isFinite(rate)||rate<c.min||rate>c.max)return empty('Ingresá una tasa dentro del rango.');
 const f=terms(c,rate);
 return (c.i===2?'':line('Comisión mensual',cash(f.revenue)))+
 line(c.i===2?'Costo mensual total':'Costo mensual',cash(f.cost))+
 line(c.i===2?'Costo del plazo':'Margen del plazo',cash((c.i===2?f.cost:f.net)*c.term))+
 line('Costo del plan al mes',cash((c.plan||0)*c.amount/12000))+line('Vence',date(s.t+c.term))+
 (c.i!==2&&f.net<0?pill('Margen negativo','danger'):'')+
 (c.i!==2?line('Comisión de equilibrio',pct([.5,.9][c.i]+(c.plan||0)*.1)):line('Costo anual con servicio',pct(rate+(c.plan||0)*.1)))+
 line('Puntos estimados',num(tenderScore(c,rate,quality()+5*(c.plan||0)),2)+'/100')+
 '<progress max="100" value="'+tenderScore(c,rate,quality()+5*(c.plan||0))+'"></progress>';
}
function viewCall(c){
 const i=c.i,rate=c.bid??c.base;
 return card(categories[i],pill(c.bid===null?'Abierta':'Oferta presentada')+'<h3>'+mandates[i][c.title]+'</h3>'+empty(clientsPublic[c.client])+
 line(['Patrimonio ajeno','Volumen anual','Depósito a plazo'][i],money(c.amount))+line('Duración',c.term+' meses')+
 tenderExtra(c)+select('Nivel de servicio','plan'+i,optionsPlan,c.plan||0)+
 empty(['Administrá el patrimonio por comisión. Los fondos quedan fuera del balance.','Prestá el servicio por una comisión anual sobre el volumen contratado.','Recibí fondos en caja y pagá intereses mensuales. Devolvé el principal al vencimiento.'][i])+
 line('Rango anual',pct(c.min)+' – '+pct(c.max))+
 field(i===2?'Interés que pagás (%)':'Comisión que cobrás (%)','bid'+i,rate,c.min,c.max,.01)+
 '<div id="estimate'+i+'">'+previewBid(c,rate)+'</div><div class="row">'+action(c.bid===null?'Presentar oferta':'Actualizar oferta','bid',i)+(c.bid!==null?action('Retirar','withdraw',i,''):'')+'</div>'+
 (c.bid===null?'':empty('Registrada · '+pct(c.bid))));
}
function results(i){
 const a=s.network.awards[i];
 modal(mandates[a.i][a.title],empty(clientsPublic[a.client]+' · '+date(a.month))+
 table(['Entidad','Oferta anual','Puntos'],a.bids.map((b,j)=>[esc(b.name)+(b.own?' · Vos':'')+(j===0?' ★':''),pct(b.rate),b.points<0?'Descalificada':num(b.points,2)]))+empty('★ Adjudicatario. En caso de empate gana la primera oferta recibida.'));
}
function tenders(){
 let n=s.network;
 let intro=card('Licitaciones y fideicomisos', '<div class="row">'+['Convocatorias','Contratos · '+n.deals.length,'Resultados','Educación'].map((t,i)=>btn(t,'contestTab='+i+';render()',contestTab===i?'primary':'')).join('')+
 empty('Cierre mensual · '+date(s.t)+' · Compiten bancos, financieras y cooperativas. Cada oferta puede modificarse hasta el cierre.')+
 (contestTab===0?empty('Precio · 70 puntos. Gana ventaja la comisión más baja o el interés más alto para depósitos. Calidad · 30 puntos según confianza, tecnología, sucursales y equipo. Se exige solvencia de 10.5 % y liquidez de 100 %.')+line('Tu calidad técnica',num(quality(),1)+'/100')+line('Solvencia · Liquidez',pct(ratio())+' · '+pct(liquidity())):''),'section');
 if(contestTab===3)return intro+trustView();
 if(contestTab===0)return intro+group(n.calls.map(viewCall),'calls');
 if(contestTab===1)return intro+card('Contratos vigentes',line('Patrimonio en fideicomiso',money(sum(n.deals.filter(c=>c.i===0).map(c=>c.amount))))+line('Depósitos institucionales',money(sum(n.deals.filter(c=>c.i===2).map(c=>c.amount))))+
 (n.deals.length?table(['Mandato','Cliente','Monto','Tasa','Flujo mensual neto','Meses restantes'],n.deals.map(c=>[mandates[c.i][c.title],clientsPublic[c.client],money(c.amount),pct(c.bid),cash(terms(c,c.bid).net),c.left])):empty('Todavía no tenés contratos vigentes.'))+empty('Los depósitos institucionales figuran como financiamiento a plazo. Los honorarios y costos de los demás contratos se registran en comisiones y operación.'));
 return intro+card('Actas de adjudicación',n.awards.length?table(['Cierre','Concurso','Ganador','Oferta ganadora','Tu resultado','Acta'],n.awards.map((a,i)=>[date(a.month),mandates[a.i][a.title],esc(a.bids[0].name),pct(a.bids[0].rate),a.bid===null?'Sin oferta':a.bids[0].own?pill('Ganaste'):a.bids.at(-1).points<0?'Descalificada':'No ganaste',btn('Ver ofertas','results('+i+')')])):empty('Las ofertas se abren al cierre del mes.'));
}
function validNetwork(n){
 if(n===undefined)return true;
 const vector=(a,k)=>Array.isArray(a)&&a.length===k;
 const nums=(a)=>(vector(a,7)||vector(a,ROOM))&&a.every(Number.isFinite);
 const validCall=c=>c&&(c.plan===undefined||[0,1,2].includes(c.plan))&&Number.isInteger(c.i)&&categories[c.i]&&Number.isInteger(c.title)&&mandates[c.i][c.title]&&Number.isInteger(c.client)&&clientsPublic[c.client]&&[c.amount,c.term,c.min,c.max,c.base].every(Number.isFinite)&&(c.bid===null||Number.isFinite(c.bid));
 return n&&nums(n.rapport)&&nums(n.borrow)&&nums(n.contact)&&(vector(n.chats,8)||vector(n.chats,ROOM+1))&&n.chats.every(a=>Array.isArray(a)&&a.every(m=>m&&Number.isInteger(m.author)&&typeof m.body==='string'&&typeof m.time==='string'))&&vector(n.calls,3)&&n.calls.every((c,i)=>validCall(c)&&c.i===i)&&Array.isArray(n.deals)&&n.deals.every(c=>validCall(c)&&Number.isInteger(c.left))&&Array.isArray(n.awards)&&n.awards.every(a=>validCall(a)&&Number.isInteger(a.month)&&Array.isArray(a.bids)&&a.bids.length&&a.bids.every(b=>b&&typeof b.name==='string'&&Number.isFinite(b.rate)&&Number.isFinite(b.points)));
}



const isEmployer=i=>s.career?.employer===i;
const employers=()=>bankList.map((_,i)=>i).filter(i=>!isEmployer(i)&&!integrated(i));
const jobType=i=>i>=27?'Cooperativa':i>=24?'Microfinanciera':i>=15?'Financiera':'Banco';
const equityValue=()=>Math.max(0,capital()*s.ownership/100);
function recruit(){
 const c=s.career;
 c.offers=[];
 for(const [k,type] of ['Banco','Financiera','Cooperativa','Microfinanciera'].entries()){
  const pool=employers().filter(i=>i!==6&&jobType(i)===type&&bankList[i]!==s.name);
  if(!pool.length)continue;
  const i=pool[(Math.floor(s.t/6)+s.rep+k)%pool.length|0];
  const worth=k===2?(12+(i-27)*4)*1e6+s.t*60000:stakeholder(i).price*1e6;
  const size=clamp(Math.round(worth/1e5)*1e5,8e6,300e6);
  c.offers.push({id:i,role:k===2?'Director general':'CEO',salary:Math.round(([35000,26000,21000,23000][k]+s.rep*425+s.network.rapport[i]*125+size*.00015)/100)*100,bonus:1+Math.floor(s.rep/25),size,until:s.t+6});
 }
 c.next=s.t+6;
 log('Carrera · '+c.offers.length+' ofertas de dirección disponibles.');
}
function initCareer(){
 if(s.ended==='Completaste 20 años de gestión.')s.ended='';
 if(s.career)return;
 s.career={employer:-1,start:0,role:'CEO',warnings:0,last:'Sin evaluación reciente.',offers:[],past:[],next:0,ten:s.t>=120?s.history[143]?.[0]??null:null};
 if(s.ended)s.ended='La junta terminó tu mandato tras la intervención del regulador.';
 recruit();
}
function careerClose(){
 const c=s.career;
 if(s.t===120)c.ten=capital();
 const distressed=capital()<=0||s.strikes>=3;
 if(distressed||s.t%3===0&&s.t-c.start>=3){
  const losses=sum(s.reports.slice(0,3).map(r=>r.net))<0;
  const reasons=[];
  if(capital()<=0)reasons.push('patrimonio agotado');
  if(s.strikes)reasons.push('incumplimiento regulatorio');
  if(losses)reasons.push('pérdidas trimestrales');
  if(s.trust<40)reasons.push('confianza inferior a 40');
  if(expert()&&quality()<expertCharter().service)reasons.push('servicio '+pct(quality())+' inferior a '+expertCharter().service);
  c.warnings=reasons.length?c.warnings+1:0;
  c.last=date(s.t-1)+' · '+(reasons.length?reasons.join(', '):'Evaluación favorable');
  if(distressed||c.warnings>=3){
   s.ended='La junta te apartó del cargo por '+reasons.join(' y ')+'.';
   s.rep=Math.max(0,s.rep-5);
   log(s.ended);
  }else if(c.warnings)log('Advertencia de la junta '+c.warnings+'/3 · '+c.last);
 }
 c.offers=c.offers.filter(o=>!integrated(o.id));
 if(s.ended||s.t>=c.next)recruit();
 // Mantener un historial reciente de tamaño acotado para el guardado local.
 s.history=s.history.slice(-264);s.reports=s.reports.slice(0,240);
 s.network.awards=s.network.awards.slice(0,180);
 s.audit=s.audit.slice(0,500);s.rejections=s.rejections.slice(0,500);
 s.plastic.monthly=s.plastic.monthly.slice(0,240);
}
function careerPage(){
 const c=s.career;
 return group([card('Trayectoria de '+esc(s.ceo),line('Entidad',esc(s.name))+line('Puesto',s.ended?'Mandato terminado':esc(c.role))+line('Meses en la entidad',s.t-c.start)+line('Experiencia total',Math.floor(s.t/12)+' años y '+s.t%12+' meses')+line('Salario mensual',cash(s.salary))+line('Reputación personal',s.rep+'/100')+line('Patrimonio personal',money(s.personal+equityValue()))),
 card('Evaluación de la junta',line('Advertencias consecutivas',c.warnings+' / 3')+empty(esc(c.last))+empty('Cada trimestre, las pérdidas, los incumplimientos o la confianza inferior a 40 generan una advertencia. Un trimestre favorable reinicia el conteo. Tres advertencias seguidas o tres inspecciones fallidas implican destitución. Con capital agotado, la junta actúa de inmediato.'))])+
 card('Ofertas de trabajo',empty('Nueva ronda cada seis meses. La reputación y las relaciones influyen en el salario. Al cambiar de entidad conservás tu trayectoria, tu dinero y tu reputación. Cada entidad tiene su propio balance simulado.')+
 group(c.offers.map((o,i)=>'<section class="tile">'+pill(jobType(o.id))+'<h3>'+bankList[o.id]+'</h3>'+line('Cargo',o.role)+(expert()?line('Límite garantizado / capital',pct(expertCharter(o.id).limit*100)):'')+line('Salario mensual',cash(o.salary))+line('Bono sobre utilidad',pct(o.bonus))+line('Capital inicial',money(o.size))+line('Vigente hasta',date(o.until-1))+'<div class="row">'+btn('Ver propuesta','jobPreview('+i+')','primary')+(s.ended?'':btn('Rechazar','passJob('+i+')'))+'</div></section>'),'calls')+
 (c.offers.length?'':empty('Próximas ofertas en '+date(c.next)+'.')),'section')+
 card('Mandatos anteriores',c.past.length?table(['Entidad','Cargo','Inicio','Salida','Capital final','Motivo'],c.past.map(x=>[esc(x.name),esc(x.role),date(x.start),date(x.end),money(x.cap),(x.fired?'Destitución':'Cambio voluntario')+' · '+esc(x.evidence||'')])):empty('Estás en tu primer mandato.'))+
 empty('Se conservan los últimos 20 años de informes, 5 años de licitaciones y 500 registros por historial de crédito. La carrera no tiene fecha de finalización.');
}
function passJob(i){s.career.offers.splice(i,1);render()}
function jobPreview(i){
 const o=s.career.offers[i];
 if(!o||integrated(o.id))return notify('La entidad ya no es independiente.');
 modal('Propuesta de '+bankList[o.id],line(o.role,cash(o.salary)+' al mes')+line('Bono sobre utilidad',pct(o.bonus))+line('Capital de la entidad',money(o.size))+line('Venta de tu participación actual',cash(equityValue()))+line('Efectivo personal al cambiar',cash(s.personal+equityValue()))+
 empty('Al aceptar, liquidás tus acciones al valor contable y empezás con 0 % de propiedad. Tu entidad actual queda en el historial. Sus productos, activos y contratos no se trasladan. El cambio es definitivo. Podés exportar la partida antes de aceptar.')+
 '<div class="row">'+btn('Exportar copia','downloadSave()')+btn('Aceptar y cambiar de entidad','takeJob('+i+')','primary')+'</div>');
}
function takeJob(i){
 const old=s,c=old.career,o=c.offers[i];
 if(!o||integrated(o.id)||isEmployer(o.id)||o.until<=s.t)return;
 const wealth=old.personal+equityValue(),endCap=capital();
 const past=[{name:old.name,role:c.role,start:c.start,end:old.t,cap:endCap,fired:!!old.ended,evidence:c.last,score:old.valle?.expert?.history[0]?.score},...c.past].slice(0,100);
 s=initial();
 Object.assign(s,{name:bankList[o.id],ceo:old.ceo,rep:old.rep,personal:wealth,ownership:0,salary:o.salary,bonus:o.bonus,t:old.t,day:old.day,base:old.base,goal:old.goal,offer:o.id===0?1:0,
 career:{employer:o.id,role:o.role,start:old.t,warnings:0,last:'Nuevo mandato.',offers:[],past,next:old.t+6,ten:c.ten}});
 const factor=o.size/capital();
 s.dep=s.dep.map(v=>v*factor);
 s.loans.forEach(x=>x.amount*=factor);
 s.cash*=factor;s.clients=Math.round(s.clients*factor);
 s.level=o.size>=150e6?4:o.size>=80e6?3:o.size>=20e6?2:1;
 s.branches=zones.map((_,k)=>k).slice(0,Math.max(2,Math.ceil(s.clients/11000)));
 s.stock.forEach((x,j)=>{x.price=old.stock[j].price;x.change=old.stock[j].change});
 s.history=Array.from({length:24},()=>point());
 migrate();s.fx=old.fx;s.usd=old.usd;s.news=nextNews();s.event='Nuevo mandato en '+s.name+'.';
 s.network.rapport=[...old.network.rapport];
 for(let j=0;j<6;j++)s.pending.push(request(j%5));
 channel=ROOM;cardPage=contestTab=0;
 if(old.valle?.expert)startExpert();
 if(old.dios){s.dios=true;reviewCards();guaranteedApplications()}
 if(old.valle?.missions)hub().missions=old.valle.missions;
 log('Inicio de mandato · '+o.role+' de '+s.name);
 $('box').close();openPage(0);notify('Asumiste la dirección de '+s.name);
}
function validCareer(o){
 const c=o.career;
 if(c===undefined)return true;
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 return !!c&&integer(c.start)&&c.start<=o.t&&Number.isInteger(c.employer)&&c.employer>=-1&&c.employer<ROOM&&typeof c.role==='string'&&integer(c.warnings)&&integer(c.next)&&typeof c.last==='string'&&(c.ten===null||Number.isFinite(c.ten))&&Array.isArray(c.past)&&c.past.every(x=>x&&typeof x.name==='string'&&typeof x.role==='string'&&integer(x.start)&&integer(x.end)&&Number.isFinite(x.cap))&&Array.isArray(c.offers)&&c.offers.every(x=>x&&integer(x.id)&&x.id<ROOM&&x.id!==6&&typeof x.role==='string'&&integer(x.until)&&Number.isFinite(x.salary)&&Number.isFinite(x.bonus)&&Number.isFinite(x.size)&&x.size>0);
}


function migrate(){
 initValley();
 for(const p of hub().policies)if(!p.schema){p.schema=1;p.review=true;p.wasActive=p.active;p.active=false}
 initNetwork();
 initCareer();
 if(s.agents){upgrade();initDesk();return}
 s.serial=0;s.fx=27;s.usd=false;s.carry=0;s.news=nextNews();s.audit=[];
 s.track={lr:s.follow,dr:s.follow};s.gaps={lr:spreadRates('lr'),dr:spreadRates('dr')};
 s.agents=officers.map((_,i)=>({on:i===0&&s.auto,type:[0,2,3][i],min:0,max:[s.limit,650000,2200000][i],score:[Math.min(s.score,850),720,750][i],term:[120,60,180][i],dti:40,use:50,late:0}));
 s.pending.forEach(profileLoan);
 upgrade();initDesk();
}



const pct = v => num(v, 2) + ' %';
const sum = a => a.reduce((x, y) => x + y, 0);
const esc = x => String(x).replace(/[&<>"']/g, a => '&#' + a.charCodeAt(0) + ';');
const date = t => months[(t % 12 + 12) % 12] + ' ' + ((s.valle?.profile.year||2027) + Math.floor(t / 12));
function initial() {
  let s = {
    version: 4,
    name: 'Banca del Valle',
    ceo: 'Dirección',
    t: 0,
    day: 1,
    base: 5.5,
    trust: 78,
    rep: 50,
    fee: 65,
    clients: 7200,
    cash: 18400000,
    dep: [9800000, 14100000, 8200000],
    dr: [1.5, 3.5, 5],
    lr: [17, 14, 10, 16, 12],
    follow: false,
    loans: [],
    pending: [],
    debts: [],
    bonds: [],
    stock: [],
    branches: [0, 1],
    level: 1,
    tech: 1,
    security: 1,
    staff: [false, false, false, false],
    salary: 25000,
    bonus: 2,
    personal: 200000,
    ownership: 100,
    payout: 0,
    auto: false,
    score: 760,
    limit: 200000,
    late: 0,
    log: [],
    history: [],
    reports: [],
    expense: 0,
    extra: 0,
    alliances: [],
    campaign: 0,
    listed: false,
    strikes: 0,
    ended: '',
    event: 'La tasa de referencia se mantiene en 5,50 %.',
    goal: false,
    offer: 0,
    accepted: false
  };
  [5300000, 4200000, 8700000, 3800000, 4200000].forEach((v, i) => s.loans.push({
    name: 'Cartera inicial',
    type: i,
    amount: v,
    rate: s.lr[i],
    term: 42 + i * 8,
    score: 780,
    seed: true
  }));
  s.stock = issuers.map((name, i) => ({
    name,
    price: [24, 42, 68, 88, 105, 142, 39, 64, 92, 35][i]??(18+(i*37)%165),
    change: [2.31, -1.06, 3.12, .85, -.46, 1.3, -2.1, .6, 1.1, -.5][i]??round2(Math.sin(i)*2),
    held: 0,
    cost: 0,
    owned: false
  }));
  return s;
}
let s = initial();
const credit = () => sum(s.loans.map(x => x.amount))+creditCardsBalance(),
  debt = () => sum(s.debts.map(x => x.amount)),
  bonds = () => sum(s.bonds.map(x => x.amount)),
  stocks = () => sum(s.stock.map(x => x.held * x.price));
const assets = () => s.cash + credit() + bonds() + stocks()+foreign()-allowance()+sum(Object.values(ledgerExtension()).filter(v=>v>0));
const liabilities=()=>totalDeposits()+debt()-sum(Object.values(ledgerExtension()).filter(v=>v<0));
const capital = () => assets() - liabilities();
const ratio = () => {
 const h=s.valle,b=h?additionalBalances(h):{};
 const eligible=capital()-(b.goodwill||0);
 const risk=credit()+stocks()*1.5+(b.mergedAssets||0)+.2*(b.networkDue||0)-totalOf(s.loans,x=>Math.min(x.amount,(x.pledge||0)*.35));
 return 100*eligible/Math.max(1,risk);
};
const liquidity = () => 100 * (s.cash + .85 * bonds()) / liquidityBase();
const liquidityBase = (deposits=totalDeposits()) => Math.max(1, deposits * .22 + (s.valle?.unsettled||0) + sum(s.debts.filter(x => x.term <= 1).map(x => x.amount)));
function point() {
  return [capital(), assets(), totalDeposits(), credit(), s.cash];
}
function request(i) {
  let type = i % 5;
  return profileLoan({
    name: (type>=3?[names[1],names[4],names[6],names[8],names[12]]:names.filter((_,k)=>![1,4,6,8,12].includes(k)))[Math.floor(rand(0,type>=3?5:11))],
    type,
    amount: Math.floor(rand(5, [30, 65, 220, 170, 360][type])) * 10000,

    term: [24, 48, 120, 36, 60][type],
    rate: s.lr[type],
    age: 0
  });
}
// Las 24 observaciones iniciales representan el historial heredado del banco.
function setup(seed) {
  s = initial();
  if(seed!==undefined)s.desk=deskDefaults(seed);
  let base = point();
  s.history = [.57, .59, .62, .6, .63, .67, .69, .68, .72, .75, .73, .78, .8, .79, .83, .82, .86, .88, .87, .91, .89, .93, .97, 1].map((x, i) => base.map((v, j) => v * (x + Math.sin(i * .77 + j) * .021 * (i < 23))));
  s.history[23] = base;
  s.pending = [{
    name: 'Sofía Cruz',
    type: 1,
    amount: 380000,
    score: 815,
    term: 48,
    rate: 14,
    age: 0
  }, {
    name: 'Comercial Roble',
    type: 3,
    amount: 950000,
    score: 719,
    term: 36,
    rate: 16,
    age: 0
  }, {
    name: 'Daniel Reyes',
    type: 2,
    amount: 1600000,
    score: 657,
    term: 120,
    rate: 10,
    age: 0
  }];
  log('Iniciaste tu mandato con dos sucursales y L 12,5 millones de capital.');
  migrate();
}
function log(text) {
  s.log.unshift(date(s.t) + ' · ' + text);
  s.log.length = Math.min(100, s.log.length);
}
let preventOverwrite=false;
function save() {
  if(preventOverwrite)return;
  post("Movimientos del día");
  try {
    persistSnapshot();
  } catch {
    notify('Guardado local no disponible. Exportá tu partida.');
  }
}
function notify(text) {
  $('toast').textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('toast').textContent = '', 4200);
}
function ensure(ok, msg) {
  if (!ok) throw Error(msg);
}
function pay(v,spot=s.fx) {
  assertCoreLimit(v,spot);
  ensure(v >= 0 && v <= s.cash, 'Tesorería insuficiente. Revisá las fuentes de financiamiento.');
  s.cash -= v;
}
function spend(v) {
  pay(v);
  s.expense += v;
}
function approve(x,by='Dirección') {
  guardCredit();
  assertCoreLimit(x.amount);
  ensure(s.pending.includes(x),'Esta solicitud ya se procesó.');
  if(x.type===5){
    assertCoreLimit(round2(x.amount*2));
    ensure(x.approved,'Falta aprobación académica.');
    const missing=[];
    if(s.edu.fund<x.amount)missing.push('saldo del fideicomiso');
    if(s.cash-x.amount<totalDeposits()*simReg().reserve/100)missing.push('liquidez del banco');
    ensure(!missing.length,'Falta '+missing.join(' y ')+'.');
  }
  ensure(x.amount <= s.cash && s.cash - x.amount >= totalDeposits() * simReg().reserve/100, 'El desembolso dejaría pocas reservas.');
  ensure(capital() >= simReg().solvency/100 * (credit() + x.amount + stocks() * 1.5), 'El crédito excede el límite de solvencia.');
  pay(x.amount);
  if(x.type===5){s.edu.fund-=x.amount;s.edu.grants+=x.amount;delete x.waiting;studyRecord(x,'Aprobado');}
  recordVintage(x,null,x.client?holder(x.client):null);s.audit.unshift({...x,by});
  s.loans.push({
    ...x
  });
  s.pending.splice(s.pending.indexOf(x), 1);
}
// Los préstamos se amortizan a capital constante y la financiación vence al final del plazo.
function closeMonth(){
 checkWriter();
 ensure(!hub().unsettled,'Pagá las obligaciones vencidas antes de cerrar.');
 return rollbackScope(()=>{
  ensure(!s.book.bal.error&&s.book.closed!==s.t,'Cierre bloqueado por diferencias o período duplicado.');
  closePeriod();
  s.book.closed=s.t-1;
  ensure(reconciled(),'El cierre no concilia con auxiliares.');
 });
}
function closePeriod() {
  if(s.dios)guaranteedApplications();
  auxiliaryMonth();
  post('Movimientos previos al cierre');
  const scenario=conditions(),oldFX=foreign();
  s.fx=round2(s.fx*scenario.fx);s.carry+=foreign()-oldFX;
  if(scenario.fx!==1)markMarket(dayNo());
  const contracts=serviceDeals();
  let start = s.history.at(-1)[0],
    income = s.extra,
    trustFee = trustMonth(),
    fees = s.clients * s.fee + contracts.fees + trustFee,
    loss = 0,
    interest = 0,
    paid = savingsClose(),
    opening = s.cash;
  let rivalCount = s.stock.filter(x => x.owned&&!x.absorbed).length;
  const monthlyCards=cardClose();
  fees+=monthlyCards.fees;
  interest+=monthlyCards.interest;
  s.cash+=fees+monthlyCards.interest;
  for (let x of s.loans) {
    if(x.dueDay)continue;
    if(x.managed){
      if(x.policy){
       const revenue=round2(x.policy.monthly*.1);
       s.cash+=revenue;fees+=revenue;s.desk.premium+=revenue;
      }
      const m=serviceLoan(x);
      if(x.policy&&!--x.policy.term)delete x.policy;
      interest+=m.interest;loss+=m.loss;continue;
    }
    let risk=riskOf(x)*scenario.risk;
    if (!s.dios && !x.seed && randomValley() < risk) {
      let write = x.amount * (x.type === 2 ? .2 : x.type === 1 ? .35 : .68);
      s.cash += x.amount - write;
      vintageMove(x.folio,"loss",write);loss += write;
      x.amount = 0;
      continue;
    }
    let fee = x.amount * x.rate / 1200,
      principal = x.amount / x.term;
    vintageMove(x.folio,"interest",fee);interest += fee;
    s.cash += fee + principal;
    x.amount -= principal;
    x.term--;
  }
  s.loans = s.loans.filter(x => x.term > 0 && x.amount > 0);
  for (let x of s.bonds) {
    let coupon = x.amount * x.rate / 1200;
    interest += coupon;
    s.cash += coupon;
    if (--x.term === 0) s.cash += x.amount;
  }
  s.bonds = s.bonds.filter(x => x.term > 0);
  for (let x of s.debts) {
    if(x.dueDay)continue;
    let cost = x.rate * x.amount / 1200;
    paid += cost;
    s.cash -= cost;
    if (--x.term === 0) {
      releaseFunding(x);
      s.cash -= x.amount;
      log('Se amortizó ' + x.name + ' por ' + native(x.amount));
      s.rep = clamp(s.rep + 1, 0, 100);
    }
  }
  s.debts = s.debts.filter(x => x.term > 0);
  interest += Math.max(0, opening) * Math.max(0, s.base - 1) / 1200;
  s.cash += Math.max(0, opening) * Math.max(0, s.base - 1) / 1200;
  let old = s.base;
  s.base = clamp(old + scenario.rate + [-.5, -.25, 0, .25, .5][Math.floor(rand(0, 5))], 2, 12);
  let shock = rand(-.017, .017)*(expert()?.hard?1.4:1);
  trackRates();reviewRates();


  let growth = strategyGrowth()+enterpriseGrowth()+scenario.growth + .014 + (s.trust - 65) * .0007 + (s.tech - 1) * .007 + (s.campaign > 0 ? .046 : 0) + (s.staff[2] ? .011 : 0) + s.alliances.length * .002 + shock - Math.max(0, s.fee - 65) * .0006;
  s.clients = clamp(Math.round(s.clients * (1 + growth) + s.branches.length * 135+hub().newClients), Math.max(10,hub().people.length), Math.min(1e6,Math.max(s.clients,s.branches.length * 11000 + s.tech * 12000+totalOf(hub().cohorts,x=>x.n))));
  s.dep = s.dep.map((d, i) => {
    let cost = d * s.dr[i] / 1200;
    paid += cost;
    s.cash -= cost;
    const e=expert(),lag=e?(e.lag??=[]):null;
    const signal=e?(lag[i]??0):(s.dr[i] - old + [4, 2, .5][i]) * .014;
    if(e)lag[i]=demandSignal(i);
    let delta = d * clamp(growth + signal, -.15, .12);
    let target = s.clients * [1500, 2200, 1300][i];
    delta += (target - d) * .06 - d*scenario.run;
    s.cash += delta;
    return d + delta;
  });
  let gain=s.carry;s.carry=0;





  let operating = (s.desk.advisers||0)*18000 + monthlyCards.rewards + contracts.cost + 135000 + s.branches.length * 42000 + s.salary + s.tech * 16500 + s.security * 9000 + sum(s.staff.map((v, i) => v ? [37000, 44000, 35000, 39000][i] : 0));
  let other = rivalCount * 175000 + s.alliances.length * 15000;
  s.cash += other - operating;
  s.personal += s.salary;
  let eventRoll = randomValley();
  if (eventRoll < .08 / s.security) {
    let hit = Math.min(300000, s.clients * 12);
    s.cash -= hit;
    loss += hit;
    s.trust -= 5;
    s.event = 'Una caída del sistema generó gastos por ' + native(hit) + '.';
  } else if (eventRoll > .87) {
    other += 120000;
    s.cash += 120000;
    s.event = 'Un convenio de nómina generó L 120,000.';
  } else s.event = 'El banco central ' + (old === s.base ? 'mantuvo' : s.base > old ? 'subió' : 'bajó') + ' la tasa de referencia a ' + pct(s.base) + '.';
  let net = interest + fees + other + gain + income - paid - loss - operating - s.expense;
  let bonus = Math.max(net, 0) * s.bonus / 100;
  s.cash -= bonus;
  s.personal += bonus;
  net -= bonus;
  let div = Math.min(Math.max(0, net) * s.payout / 100, Math.max(0, s.cash - totalDeposits() * .25-(hub().restricted||0)));
  s.cash -= div;
  s.personal += div * s.ownership / 100;
  s.reports.unshift({
    date: date(s.t),
    trustFee,
    interest,
    fees,
    other,
    paid,
    loss,
    operating,
    bonus,
    expense: s.expense,
    gain,
    income,
    net,
    div,
    start,
    end: capital()
  });
  s.expense = 0;
  s.extra = 0;
  s.campaign = Math.max(0, s.campaign - 1);
  s.trust = clamp(s.trust + (s.fee > 110 ? -3 : s.fee > 85 ? -1 : 1) + (s.staff[3] ? 1 : 0) - (s.pending.filter(x => x.age >= 1).length > 3 ? 2 : 0), 0, 100);
  s.pending = s.pending.filter(x => (s.dios||x.type===5)&&x.waiting||++x.age<2);
  for (let i = 0; i < Math.min(15, 4 + s.branches.length + s.tech); i++) {
    let x = request((i + s.t) % 5);
    s.pending.push(x);
    autoReview(x);




  }
  do{s.offer=(s.offer+1)%ROOM}while(isEmployer(s.offer));
  s.accepted = false;
  post('Cierre '+date(s.t),s.reports[0]);
  const h=hub(),r=s.reports[0];
  r.interest+=h.collectedInterest||0;r.fees+=h.collectedFees||0;
  r.income-=(h.collectedInterest||0)+(h.collectedFees||0);
  h.collectedInterest=h.collectedFees=0;
  if(s.desk.months)s.desk.months--;
  s.t++;
  s.day = 1;
  cardLeads();
  newRound();
  autoLiquidity();
  if(s.cash<0){
    const shortfall=round2(-s.cash);
    s.cash=0;
    hub().unsettled=(hub().unsettled||0)+shortfall;
    if(hub().coreDesk?.enabled.includes(1))runCoreRole(1,dayNo(),2);
    log('Déficit de liquidación '+L(shortfall)+' · obligaciones vencidas. Revisá Tesorería.');
  }
  let ok = ratio() >= simReg().solvency && liquidity() >= simReg().liquidity;
  if (s.t % 3 === 0) {
    s.strikes = ok ? 0 : s.strikes + 1;
    s.rep = clamp(s.rep + (ok && net > 0 ? 2 : ok ? 0 : -6), 0, 100);
    log(ok ? 'Inspección trimestral favorable.' : 'Incumplimiento. Reforzá liquidez o capital.');
  }
  settleCalls();
  s.history.push(point());
  log(s.event + ' Resultado de ' + s.reports[0].date + ' · ' + native(net));
  if (capital() >= 2e8 && !s.goal) {
    s.goal = true;
    log('Objetivo alcanzado en el mes ' + s.t + '.');
  }
  archiveClose();careerClose();expertMonth();marketClose();post("Apertura "+date(s.t));
}
const btn = (label, action, style = '', disabled = false) => '<button class="' + style + '" onclick="' + action + '" ' + (disabled ? 'disabled' : '') + '>' + label + '</button>';
const link = (label, n) => btn(label, 'openPage(' + n + ')', 'quiet');
const card = (title, content, cls = '') => '<section class="card ' + cls + '"><h2>' + title + '</h2>' + content + '</section>';
const line = (a, b) => '<div class="line"><span>' + a + '</span><strong>' + b + '</strong></div>';

const select = (label, id, options, index = 0) => '<label class="field">' + label + '<select id="' + id + '">' + options.map((x, i) => '<option value="' + i + '" ' + (i === index ? 'selected' : '') + '>' + x + '</option>').join('') + '</select></label>';
const group = (a, cls = 'duo') => '<div class="' + cls + '">' + a.join('') + '</div>';
const pill = (text, style = '') => '<span class="pill ' + style + '">' + text + '</span>';
const table = (heads, rows) => '<div class="table"><table><thead><tr>' + heads.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
const empty = t => '<p>' + t + '</p>';
const action = (label, kind, i = 0, style = 'primary') => btn(label, "act('" + kind + "'," + i + ")", style, !!s.ended);
const modal = (title, body) => {
  $('box').innerHTML = '<div class="spread"><h2>' + title + '</h2>' + btn('Cerrar', "$('box').close()", 'quiet') + '</div>' + body;
  if (!$('box').open) $('box').showModal();
  if(document.body)tableFeatures($('box'));
};
const value = id => {
  let el = $(id);
  ensure(el && el.value !== '' && el.checkValidity() && Number.isFinite(+el.value), 'Revisá el campo ' + (el?.parentElement.textContent || id) + '.');
  if(el.dataset.original===undefined)return +el.value;
  if(+el.value===+el.dataset.shown)return +el.dataset.original;
  const convert=['ccfee','ccwaive'].includes(id)?round2:Math.round;
  return clamp(convert(+el.value*fx()),+el.dataset.min,+el.dataset.max);
};
const change = v => '<span class="' + (v >= 0 ? 'up' : 'down') + '">' + (v >= 0 ? '+' : '') + pct(v) + '</span>';
function chart(values, small = false, color = '#60dfbc') {
  let low = Math.min(...values),
    high = Math.max(...values),
    range = high - low || 1;
  let coords = values.map((v, i) => [i * (small ? 86 : 502) / (values.length - 1) + (small ? 0 : 68), (small ? 29 : 167) - (v - low) / range * (small ? 25 : 145)]);
  let path = coords.map((p, i) => (i ? 'L' : 'M') + p.join(' ')).join(' ');
  if (small) return '<svg viewBox="0 0 88 34"><path d="' + path + '" stroke="' + color + '" stroke-width="2" fill="none"/></svg>';
  let grid = '',
    ticks = '';
  for (let i = 0; i < 5; i++) {
    let y = 22 + i * 36.25;
    grid += '<path d="M68 ' + y + 'H570" stroke="#345268" stroke-dasharray="3 4"/><text x="0" y="' + (y + 4) + '" fill="#bcd0de" font-size="12">' + num((high - i * range / 4) / fx() / 1e6, 1) + ' M</text>';
  }
  for (let i = 0; i < 5; i++) {
    let idx = Math.round(i * (values.length - 1) / 4);
    ticks += '<text x="' + coords[idx][0] + '" y="195" text-anchor="middle" font-size="12" fill="#c0d3df">' + date(s.t - values.length + idx + 1).slice(0, 3) + '</text>';
  }
  return '<svg viewBox="0 0 590 206" role="img" aria-label="Evolución mensual en '+(s.usd?'dólares':'lempiras')+'"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#40d5aa" stop-opacity=".4"/><stop offset="1" stop-color="#40d5aa" stop-opacity="0"/></linearGradient></defs>' + grid + '<path d="' + path + ' L570 169 H68Z" fill="url(#shade)"/><path d="' + path + '" stroke="' + color + '" stroke-width="3.5" stroke-linejoin="round" fill="none"/>' + ticks + coords.map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="' + (i === values.length - 1 ? 5 : 4) + '" fill="' + color + '" opacity="' + (i === values.length - 1 ? 1 : 0) + '"><title>' + date(s.t - values.length + i + 1) + ' · ' + cash(values[i]) + '</title></circle>').join('') + '</svg>';
}
function observedSeries(j, n) {
  let a = s.history.slice(-n).map(x => x[j]);
  a[a.length - 1] = point()[j];
  return a;
}
const labels = ['Capital propio', 'Activos totales', 'Depósitos', 'Cartera de crédito', 'Tesorería'];
function metrics() {
  return group([1, 0, 2, 3].map(j => {
    let a = observedSeries(j, 12);
    return '<section class="card metric" tabindex="0" role="button" onclick="openPage('+[20,20,30,37,34][j]+')" onkeydown="if(event.key===&quot;Enter&quot;)this.click()"><div class="muted">' + labels[j] + '</div><div class="number">' + money(a.at(-1)) + '</div>' + (a.at(-2)?change(100 * (a.at(-1) / a.at(-2) - 1)):'—') + ' <small>mes</small>' + chart(a, true, ['#13896e', '#4d7fcb', '#8a70c7', '#c39144'][j]) + '</section>';
  }), 'grid');
}
const agendaItem = (ic, title, sub, n, cls = '') => '<div class="listitem"><span class="badge ' + cls + '">' + icon(ic) + '</span><div><h3>' + title + '</h3><small>' + sub + '</small></div>' + btn('Ver', 'openPage(' + n + ')') + '</div>';
function requests(short = false) {
  let a = short ? s.pending.slice(0, 3) : s.pending;
  return card('<div class="spread">Solicitudes de crédito ' + (short ? link('Ver todas', 3) : pill(a.length + ' pendientes')) + '</div>', a.length ? table(['Solicitante', 'Producto', 'Monto', 'Puntaje', 'Tasa', 'Decisión'], a.map((x, i) => [esc(x.name), productName(x), money(x.amount), x.type===5?pill('3 notas','blue'):pill(x.score, x.score < 620 ? 'danger' : x.score < 740 ? 'warn' : ''), pct(x.rate), x.waiting&&s.dios?pill('Aprobado · pendiente','warn'):btn('Evaluar', 'evaluateLoan(' + i + ')')])) : empty('Sin solicitudes pendientes. Llegarán más al cierre mensual.'), 'section');
}





function dashboard() {
  let a = observedSeries(series, period),
    d = a.at(-1) - a[0];
  let graph = '<section class="card chart"><div class="spread"><h2>Evolución del capital</h2><div>' + [6, 12, 24].map(n => btn(n + 'M', 'period=' + n + ';render()', n === period ? 'sel' : '')).join('') + '</div></div><div class="number">' + money(a.at(-1)) + '</div><div><span class="' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '+' : '') + money(d) + '</span> <small>en el período</small></div>' + chart(a) + '</section>';
  let agenda = card('<div class="spread">Agenda del día ' + pill('Año ' + (Math.floor(s.t / 12) + 1)) + '</div>', agendaItem('file', 'Comité de crédito', s.pending.length + ' solicitudes por evaluar', 3) + agendaItem('bank', 'Mercado interbancario', s.accepted ? 'Oferta procesada' : 'Oferta de ' + bankList[s.offer], 1, 'blue') + agendaItem('shield', 'Próxima inspección', 'Cierre de ' + date(s.t + 2 - s.t % 3), 12, 'gold') + '<div class="spread"><small>Meta de capital · ' + money(2e8) + '</small><strong>' + num(capital() / 2e6, 1) + ' %</strong></div><progress value="' + Math.max(0, capital()) + '" max="200000000"></progress>');
  return coreHero()+metrics() + executivePanel()+bulletin() + '<div class="row section">'+link('Mi carrera · '+s.career.offers.length+' ofertas',19)+link('Ofertas de acciones · '+openBlocks().length,9)+link('Chat de CEO',16)+link('Licitaciones · '+s.network.calls.filter(c=>c.bid!==null).length+'/3 ofertas',17)+'</div>' + group([graph, agenda], 'split') + requests(true) + group([card('Mercado', s.stock.filter(x=>!x.absorbed).slice(0, 4).map(x => line(x.name, cash(x.price,2) + ' &nbsp; ' + change(x.change))).join('') + link('Abrir bolsa', 7)), card('Noticias y decisiones', s.log.slice(0, 4).map(t => '<p>' + displayLog(t) + '</p>').join('') + link('Ver historial', 1))]);
}
function inbox() {
  return group([card('Oferta de ' + bankList[s.offer], s.accepted ? empty('Oferta aceptada. Habrá otra al cierre.') : '<p>Financiamiento interbancario de ' + money(2000000) + ' a seis meses por ' + pct(s.base + 1.1) + ' anual. Capital al vencimiento.</p>' + action('Aceptar préstamo', 'offer')), card('Entorno económico', empty(displayLog(s.event)) + line('Tasa de referencia', pct(s.base)) + line('Confianza del público', s.trust + '/100'))]) + card('Historial de decisiones', s.log.map(t => '<div class="line">' + displayLog(t) + '</div>').join(''));
}
function reports() {
  let r = s.reports[0];
  return group([card('Balance general', line('Caja y reservas', cash(s.cash)) + line('Préstamos',cash(credit()-creditCardsBalance()))+line('Tarjetas por cobrar',cash(creditCardsBalance())) + line('Acciones', cash(stocks())) + line('Bonos del Estado', cash(bonds())) + line('Divisas',cash(foreign()))+line('Estimación',cash(-allowance()))+line('Activo total', cash(assets())) + line('Depósitos', cash(totalDeposits())) + line('Financiamientos', cash(debt())) + line('Patrimonio', cash(capital()))), card('Estado de resultados', r ? '<p>' + r.date + '</p>' + Object.entries({
    Intereses: r.interest,
    Comisiones: r.fees,
    'Convenios y filiales': r.other,
    'Variación bursátil': r.gain,
    'Otros ingresos': r.income,
    'Intereses pagados': -r.paid,
    'Pérdidas': -r.loss,
    'Operación y bonos': -r.operating - r.bonus,
    'Inversiones y gastos': -r.expense,
    'Resultado neto': r.net,
    Dividendos: r.div
  }).map(([k, v]) => line(k, cash(v))).join('') : empty('Disponible con el primer cierre mensual.'))]) + card('Cierres mensuales', table(['Mes', 'Intereses netos', 'Comisiones', 'Pérdidas', 'Utilidad', 'Capital final'], s.reports.map(x => [x.date, money(x.interest - x.paid), money(x.fees), money(x.loss), money(x.net), money(x.end)])));
}
function loans() {
  return trustView()+rejectionPanel()+requests()+group([agentsPanel(),ratePanel('lr')])+card('Historial de aprobaciones',s.audit.length?table(['Expediente','Titular','Aprobó','Desembolso','Detalle'],s.audit.map((x,i)=>[x.folio,esc(x.name),esc(x.by),cash(x.amount),btn('Expediente','auditView('+i+')')])):empty('Sin decisiones todavía.'),'section') + card('Préstamos vigentes', table(['Titular', 'Tipo', 'Saldo', 'Tasa', 'Meses restantes'], s.loans.map(x => [esc(x.name), productName(x), money(x.amount), pct(x.rate), x.term])));
}

function depositPage(){return unifiedAccounts()}
function depositSummary() {
  return group([ratePanel('dr'),card('Captación de clientes', line('Clientes activos', num(s.clients)) + deposits.map((p, i) => line(p, money(s.dep[i]))).join('') + line('Comisiones previstas al mes', money(s.clients * s.fee)) + line('Referencia', pct(s.base)) + empty('Las comisiones superiores a ' + money(85) + ' reducen la confianza.'))]);
}
function network() {
  return card('Red nacional', table(['Ciudad', 'Cobertura', 'Inversión', 'Acción'], zones.map((x, i) => [x, s.branches.includes(i) ? pill('Operativa') : 'Disponible', s.branches.includes(i) ? '—' : cash(450000 + i * 75000), s.branches.includes(i) ? '' + money(42000) + ' / mes' : action('Abrir', 'branch', i)])) + empty('Cada sucursal suma capacidad para 11,000 clientes y atrae nuevos depósitos. El costo de apertura se registra como gasto.'));
}
function treasury() {
  return group([card('Bonos del Estado', line('Disponible', money(s.cash)) + line('Rendimiento anual', pct(s.base + 1.5)) + field('Monto en lempiras', 'bond', 500000, 1000) + select('Vencimiento', 'term', ['3 meses', '6 meses', '12 meses']) + action('Comprar bonos', 'bond')), card('Préstamo a otro banco', select('Entidad', 'peer', employers().map(i=>bankList[i])) + field('Importe (L)', 'lent', 250000, 1000) + line('Condiciones', pct(s.base + 3) + ' · 3 meses') + action('Prestar', 'lend'))]) + card('Inversiones a plazo', table(['Emisor', 'Principal', 'Tasa', 'Meses restantes'], s.bonds.map(x => [esc(x.name), money(x.amount), pct(x.rate), x.term])));
}
function exchange() {
  return bulletin()+card('Mercado de valores', (s.level<3?empty('Solo consulta hasta la licencia 3. Negociá directamente con los CEO en Bancos y fusiones.')+link('Ofertas privadas',9):pill('Mercado habilitado'))+'<div class="row"><input id="searchStock" oninput="stockFilter()" placeholder="Buscar empresa o símbolo" aria-label="Buscar acción"><select id="sector" onchange="stockFilter()" aria-label="Sector"><option value="0">Todas las acciones · 56</option><option value="1">Bancos</option><option value="2">Financieras</option><option value="3">Otras empresas</option><option value="4">En cartera</option></select></div><div id="marketRows">'+line('Efectivo disponible', money(s.cash)) + table(['Emisor', 'Precio', 'Cambio', 'Disponibles', 'En cartera', 'Valor', 'Ganancia latente', 'Operar'], s.stock.map((x, i) => [codes[i]+" · "+x.name, x.absorbed?'Retirada':cash(x.price,2), x.absorbed?'—':change(x.change), num(remainingShares(x)), num(x.held), money(x.price * x.held), money(x.held * x.price - x.cost), x.name===bankList[s.career.employer]?pill('Tu entidad'):x.owned ? (x.absorbed?pill('Absorbida'):action('Fusionar','absorb',bankList.indexOf(x.name),'quiet')) : s.level<3?pill('Licencia 3','warn'):btn('Negociar', 'trade(' + i + ')')])) + '</div>'+empty('Cada empresa tiene un millón de títulos. La liquidación es inmediata y las cotizaciones cambian con cada avance.'));
}
function trade(i) {
  if(s.level<3)return notify('La bolsa requiere licencia 3.');
  let x = s.stock[i];
  modal(x.name, line('Precio por acción', cash(x.price,2)) + line('Disponibles',num(remainingShares(x)))+line('Títulos en cartera', num(x.held)) + line('Caja', cash(s.cash)) + field('Cantidad de acciones', 'qty', 100, 1, 1000000) + '<div class="row">' + action('Comprar', 'buy', i) + action('Vender', 'sell', i, '') + '</div><p id="error"></p>');
}
const sources = ['Banco central', 'Línea interbancaria', 'Bonos corporativos', 'Ampliación de capital'];
function finance() {
  return group([card('Obtener fondos', select('Fuente', 'source', sources) + field('Monto (L)', 'amount', 1000000, 10000, 1e9) + select('Plazo de la deuda', 'length', ['3 meses', '12 meses', '36 meses']) + action('Revisar condiciones', 'quote')), card('Estructura de capital', line('Fondos propios', money(capital())) + line('Deuda financiera', money(debt())) + line('Tu participación', pct(s.ownership)) + line('Acciones en bolsa', s.listed ? 'Sí' : 'Sin cotizar') + empty('El crédito aporta liquidez. Emitir acciones aumenta el patrimonio y reduce tu porcentaje de propiedad. La oferta pública inicial exige licencia 3 y tres meses rentables.') + (s.listed ? '' : action('Salir a bolsa', 'ipo')))]) + card('Deudas y vencimientos', table(['Fuente', 'Principal', 'Interés anual', 'Meses', 'Acción'], s.debts.map((x, i) => [x.name, money(x.amount), pct(x.rate), x.term, action('Amortizar', 'repay', i, '')])));
}
function banks() {
  return blocksView()+card('Entidades bajo tu control',privateIds.some(i=>stakeholder(i).owned)?privateIds.filter(i=>stakeholder(i).owned).map(i=>{const x=stakeholder(i);return line(x.name,x.absorbed?'Fusionada · '+money(x.converted):hub().rivals.some(r=>r.name===x.name)?action('Incorporar balance','absorb',i):pill('Sin balance individual'))}).join(''):empty('Completá la compra del 51 % en la tabla de bancos y financieras para habilitar la absorción.'),'section')+card(publicBank+' · Banco público',empty('Propiedad exclusiva del Estado. No admite accionistas privados, compraventa ni fusiones. Compite en las licitaciones y ofrece crédito interbancario.')+line('Capital estatal',money(stateWorth()))+btn('Hablar con Isabel Paz','privateChat(6)','primary')+' '+link('Licitaciones',17),'section')+card('Cooperativas de ahorro y crédito',table(['Cooperativa','Gerencia','Relación'],bankList.slice(27).map((name,k)=>isEmployer(k+27)?null:[name,btn(directors[k+27],'privateChat('+(k+27)+')'),s.alliances.includes(k+27)?pill('Aliada'):action('Asociar · '+money(80000),'ally',k+27,'')]).filter(Boolean)),'section')+card('Bancos y financieras', empty('Un convenio genera ' + money(15000) + ' mensuales. Para adquirir el control, completá el 51 % con una prima del 10 % sobre las acciones faltantes. La filial aportará ' + money(175000) + ' al mes.') + table(['Entidad','CEO', 'Capitalización', 'Participación', 'Relación', 'Inversión para control', 'Acción'], privateIds.filter(i=>!isEmployer(i)).map(i=>{const x=stakeholder(i);return [x.name,btn(directors[i],'privateChat('+i+')'), money(x.price * 1e6), pct(x.held / 1e4), x.absorbed?pill('Absorbida'):x.owned ? pill('Filial') : s.alliances.includes(i) ? pill('Aliado') : action('Asociar', 'ally', i, ''), money(Math.max(0, 510000 - x.held) * x.price * 1.1), x.absorbed?'Inversión eliminada '+money(x.converted):x.owned?action('Incorporar balance','absorb',i):action('Tomar control','merge',i)]})) + empty('Cada convenio cuesta ' + money(80000) + '. Al tomar control se extingue el convenio. Al fusionar se incorpora el balance, se elimina la inversión y cesa el ingreso fijo de la filial.'));
}
function team() {
  return corePeoplePanel()+group([card('Comité ejecutivo', table(['Cargo', 'Efecto', 'Sueldo mensual', ''], ['Riesgos', 'Finanzas', 'Mercadeo', 'Operaciones'].map((x, i) => [x, ['Reduce impagos 32 %', 'Reduce costo de deuda 0,75 puntos', 'Acelera captación', 'Mejora confianza'][i], cash([37000, 44000, 35000, 39000][i]), action(s.staff[i] ? 'Desvincular' : 'Contratar', 'hire', i, '')]))), card('Tecnología y seguridad', line('Banca digital', s.tech + ' / 5') + empty('Cada mejora aumenta la capacidad y reduce el riesgo de impagos.') + (s.tech < 5 ? action('Mejorar por ' + cash(s.tech * 350000), 'tech') : '') + line('Continuidad operativa', s.security + ' / 5') + empty('Reduce las interrupciones y pérdidas operativas.') + (s.security < 5 ? action('Reforzar por ' + cash(s.security * 120000), 'secure') : ''))], 'split');
}
function reputation() {
  return group([card('Confianza del público', line('Reputación del banco', s.trust + ' / 100') + line('Campaña activa', s.campaign + ' meses') + empty('La publicidad acelera la captación durante tres meses. El programa comunitario mejora la confianza en 8 puntos.') + action('Publicidad · ' + money(180000) + '', 'marketing') + ' ' + action('Programa comunitario · ' + money(95000) + '', 'charity', 0, '')), card('Trayectoria personal', line('Reputación del director', s.rep + ' / 100') + empty('Ganás dos puntos por cierre trimestral rentable y conforme, uno al cumplir una deuda al vencimiento y dos por cada alianza nueva. Una infracción trimestral resta seis puntos.') + line('Alianzas', s.alliances.length) + line('Filiales', s.stock.filter(x => x.owned).length))]);
}
function regulator() {
  let ok = ratio() >= simReg().solvency && liquidity() >= simReg().liquidity;
  return group([card('Supervisión trimestral', line('Situación', pill(ok ? 'Conforme' : 'Requiere ajustes', ok ? '' : 'danger')) + line('Solvencia · mínimo 10,5 %', pct(ratio())) + line('Liquidez · mínimo 100 %', pct(liquidity())) + line('Infracciones consecutivas', s.strikes + ' / 3') + empty('Tres inspecciones consecutivas con infracciones provocan la destitución. Podés continuar tu carrera en otra entidad. Vendé títulos o captá capital para mejorar tus indicadores.') + link('Ver fuentes de financiamiento', 8)), card('Licencia bancaria', line('Nivel actual', s.level + ' / 5') + line('Capital', money(capital())) + (s.level < 5 ? line('Capital mínimo posterior al pago', money(threshold())) + line('Confianza requerida', '65 / 100') + empty('La licencia 2 permite emitir bonos y la 3 habilita la bolsa. Cada nivel amplía el crédito disponible.') + action('Solicitar ascenso · ' + cash(s.level * 200000), 'license') : pill('Máximo nivel')))]);
}
const threshold = () => [0, 20000000, 80000000, 150000000, 300000000][s.level];
function ranking() {
  const rivals = privateIds.filter(i=>!isEmployer(i)).map(stakeholder).filter(x => !x.owned).map((x, i) => ({
    name: x.name,
    worth: x.price * 1e6,
    trust: Math.min(99, 62 + (i%7) * 6),
    allied: s.alliances.includes(bankList.indexOf(x.name))
  }));
  bankList.slice(27).forEach((name,k)=>!isEmployer(k+27)&&rivals.push({name,worth:(12+k*4)*1e6+s.t*60000,trust:75+k,allied:s.alliances.includes(k+27)}));
  rivals.push({name:publicBank,worth:stateWorth(),trust:90,state:true});
  rivals.push({
    name: s.name,
    worth: capital(),
    trust: s.trust,
    own: true
  });
  rivals.sort((a, b) => b.worth - a.worth);
  return card('Clasificación nacional', empty('Se compara tu capital contable con el capital estatal y el valor de mercado de los bancos privados independientes. Las filiales se integran a su grupo.') + table(['Puesto', 'Entidad', 'Valor', 'Confianza', 'Relación'], rivals.map((r, i) => [i + 1, esc(r.name), money(r.worth), r.trust + ' / 100', r.state ? pill('Estatal') : r.own ? pill('Tu banco') : r.allied ? pill('Aliado', 'blue') : 'Competidor']))) + card('Tu carrera', line('Reputación personal', s.rep + ' / 100') + line('Patrimonio del director', money(s.personal + equityValue())) + line('Capital al cierre del año 10', s.career.ten!==null ? money(s.career.ten) : 'En curso') + link('Ver adquisiciones', 9));
}
function board() {
  let plan = liquidity() < 115 ? 'Protegé la caja antes de abrir nuevas oficinas.' : ratio() < 14 ? 'Reforzá el patrimonio antes de prestar más.' : s.trust < 65 ? 'Recuperá confianza con un programa comunitario.' : s.clients > (Math.min(1e6,Math.max(s.clients,s.branches.length * 11000 + s.tech * 12000+totalOf(hub().cohorts,x=>x.n)))) * .85 ? 'La red está cerca de su capacidad. Evaluá ampliar la cobertura.' : 'Hay margen para crecer. Compará el rendimiento de la cartera con el costo de captar depósitos.';
  return card('Continuidad del mandato',line('Advertencias',s.career.warnings+' / 3')+empty(esc(s.career.last))+link('Mi carrera',19),'section')+group([card('Junta directiva', line('Participación del director', pct(s.ownership)) + line('Otros accionistas', pct(100 - s.ownership)) + line('Dividendos del último mes', money(s.reports[0]?.div || 0)) + empty(plan) + link('Política de dividendos', 13)), card('Mandato para el próximo trimestre', empty('Elegí una política de distribución. Al ejecutarla se actualiza el porcentaje mensual vigente hasta tu próxima decisión.') + select('Política de dividendos', 'vote', ['Retener todas las utilidades', 'Distribuir el 15 %', 'Distribuir el 35 %']) + action('Someter a votación', 'vote'))]) + card('Participaciones con derecho a voto', table(['Entidad', 'Participación', 'Posición'], s.stock.filter(x => x.held).map(x => [x.name, pct(x.held / 10000), x.owned ? 'Control' : x.held >= 50000 ? 'Consejero' : 'Accionista'])) + link('Operar en bolsa', 7));
}
function profile() {
  return group([card('Dirección general', line('Director', esc(s.ceo)) + line('Efectivo personal', cash(s.personal)) + line('Acciones propias', money(equityValue())) + line('Patrimonio personal', money(s.personal + equityValue())) + line('Reputación', s.rep + '/100') + field('Aporte al banco (L)', 'inject', 100000, 1) + action('Aportar capital', 'inject')), card('Remuneración y accionistas', field('Sueldo mensual (L)', 'salary', s.salary, 0, 1000000) + field('Bono sobre ganancias (%)', 'bonus', s.bonus, 0, 25, .1) + field('Distribución de dividendos (%)', 'payout', s.payout, 0, 100) + action('Guardar', 'pay') + empty('El bono se calcula mensualmente sobre la utilidad positiva. Los dividendos se limitan a la caja disponible sobre el 25 % de los depósitos.'))]);
}
function loanTerms(i) {
  return [s.base + 1.5, s.base + 2.5, s.base + 3.5, 0][i] - (s.staff[1] && i !== 3 ? .75 : 0);
}
function act(kind, i = 0) {
  let old = structuredClone(s);
  const ownQueue=archiveQueue===null;
  if(ownQueue)archiveQueue=[];
  let confirmed=true;
  try {
    checkWriter();
    ensure(!s.ended, 'El mandato terminó. Elegí otra entidad en Mi carrera.');
    if(['merge','ally','chatLoan'].includes(kind))ensure(!isEmployer(i),'Es tu propia entidad.');
    let message = 'Cambios guardados.',
      x = ['merge','absorb','ally','counter','declineBlock'].includes(kind)?stakeholder(i):s.stock[i];
    switch (kind) {
      case 'strategy':
        Object.assign(s.desk,{advisers:value('advisers'),budget:value('budget'),compete:!!value('compete'),auto:value('buffer')});
        message='Estrategia actualizada';break;
      case 'insure': {
        const x=s.loans.filter(x=>x.managed&&!x.arrears&&!x.policy)[value('insured')];
        protectLoan(x.folio,value('cover'),value('premium'),value('validFor'));
        message='Póliza emitida · '+x.folio;break;
      }
      case 'scenario':
        s.desk.scenario=value('scenario');s.desk.months=s.desk.scenario?value('length'):0;message='Escenario · '+conditions().name;break;
      case 'settle':
        settlement(value('rail'),value('payer'),value('receiver'),value('payAmount'),value('merchantFee'),$('paymentRef').value.trim());
        message=value('rail')===2?'ACH en tránsito · Confirmá en Caja y transferencias':rails[value('rail')]+' · '+cash(value('payAmount'),2);break;
      case 'buyFX':case 'sellFX':
        tradeFX(kind==='buyFX',value('dollars'));message=kind==='buyFX'?'Compra de USD':'Venta de USD';break;
      case 'originate':
        message=deskLoan();break;
      case 'modify':
        modifyLoan(i,value('change'),value('adjust'));message='Modificación de crédito · '+i;break;
      case 'recover':
        recover(i,value('adjust'));message='Recuperación · '+i;break;
      case 'showDeposit':openDeposit(i);return;
      case 'saveDeposit':saveDeposit(i);message='Producto guardado.';break;
      case 'startDeposit':startDeposit(i);message='Cuenta abierta.';break;
      case 'removeDeposit':
        if(!confirm('¿Retirar '+s.retail.plans[i].name+' del catálogo? Las cuentas existentes seguirán activas.'))return;
        s.retail.plans[i].retired=true;message='Producto retirado.';break;
      case 'cashIn':
      case 'cashOut':
      case 'closeDeposit': {
        const a=s.retail.accounts[i],closing=kind==='closeDeposit';
        if(closing&&!confirm('¿Devolver el saldo y cerrar la cuenta? La tarjeta, si existe, se conserva por separado.'))return;
        const v=closing?-a.balance:value('movement')*(kind==='cashIn'?1:-1);
        assertCoreLimit(Math.abs(v));
        ensure(a.balance+v>=0&&s.cash+v>=0,'Saldo o caja insuficiente.');
        checkBalance(a,v,closing);
        if(closing&&a.conditions){accountOperation(a,4,0);message='Cuenta liquidada.';break}
        if(v<0&&!closing&&a.conditions){
          a.withdrawals=(a.withdrawals||0)+1;
          if(a.withdrawals>a.conditions.free+(a.level||0)){
            const fee=a.conditions.withdraw;checkBalance(a,v-fee);transactionLine(a,-fee,'Cargo de retiro');s.extra+=fee;
          }
        }
        transactionLine(a,v,closing?'Cancelación':v>0?'Depósito':'Retiro');s.cash+=v;
        if(closing){archiveAccount(a);s.retail.accounts.splice(i,1);if(!a.client)s.clients=Math.max(0,s.clients-1)}
        message=closing?'Cuenta cerrada.':'Saldo actualizado.';break;
      }
      case 'absorb':
        if(!absorb(x))return;
        message='Fusión de '+x.name+' · Inversión eliminada '+native(x.converted);break;
      case 'planSave':
        saveCardPlan(i);
        message='Tarjeta guardada. Se evaluaron las solicitudes pendientes.';
        break;
      case 'ccIssue':
        issueCard(s.plastic.queue[i],value('ccLimit'));
        message='Tarjeta emitida.';
        break;
      case 'ccDeny':
        cardRecord(s.plastic.queue[i],'Rechazo manual');
        s.plastic.queue.splice(i,1);
        message='Solicitud de tarjeta rechazada.';
        break;
      case 'ccCancel': {
        const a=s.plastic.accounts[i],p=a.contract||s.plastic.plans[a.plan],reward=round2(a.points*p.worth);
        ensure(!a.authorized,'Liquidá o revertí las autorizaciones.');if(!confirm('¿Cancelar la tarjeta de '+a.name+'? Se cobrarán '+cash(a.balance+a.due+(a.premiumDue||0),2)+' y se canjearán '+cash(reward,2)+' en puntos.'))return;
        if(a.premiumDue)settlePremium(a);s.cash+=a.balance+a.due;s.extra+=a.due;spend(reward);
        cardRecord(a,'Cancelada · '+p.name+' · Puntos liquidados '+num(a.points));
        for(const account of s.retail.accounts)if(account.cardId===a.id)account.cardId=0;
        s.plastic.accounts.splice(i,1);
        message='Tarjeta cancelada.';
        break;
      }
      case 'declineBlock':
      case 'counter': {
        let b=openBlocks().find(b=>b.id===i);
        ensure(b,'Oferta vencida.');
        if(kind==='declineBlock'){b.done=true;message='Paquete descartado.';break}
        const adjustment=value('discount');
        ensure(adjustment>=-50&&adjustment<=20,'Ajuste fuera del rango.');
        const floor=Math.max(-50,b.floor-Math.floor(s.network.rapport[i]/15));
        if(adjustment<floor){
          b.ask=Math.max(floor,Math.floor((floor+b.ask)/2));
          chatLine(i,i,'No puedo aceptar ese precio. Propongo un ajuste de '+pct(b.ask)+'.');
          save();blockWindow(i);$('error').textContent='Contraoferta del CEO · '+pct(b.ask)+'. Podés volver a negociar.';return;
        }
        const total=b.qty*x.price*(1+adjustment/100);
        ensure(s.cash>=total,'Caja insuficiente.');
        if(!confirm('¿Comprar '+num(b.qty)+' acciones de '+x.name+' por '+cash(total,2)+' en efectivo?'))return;
        pay(total);x.held+=b.qty;x.cost+=total;s.carry+=b.qty*x.price-total;b.done=true;
        chatLine(i,i,'Operación cerrada. Transferí '+num(b.qty)+' títulos con un ajuste de '+pct(adjustment)+'.');
        message='Compra privada · '+x.name+' · '+native(total);break;
      }

      case 'bid': {
        let c=s.network.calls[i];
        c.bid=value('bid'+i);
        c.plan=value('plan'+i);
        message='Oferta registrada · '+mandates[i][c.title]+' · '+pct(c.bid);
        break;
      }
      case 'withdraw':
        s.network.calls[i].bid=null;message='Oferta retirada · '+categories[i];break;
      case 'chatLoan': {
        ensure(i>=0&&i<ROOM&&!integrated(i),'Entidad no disponible.');
        ensure(s.network.borrow[i]!==s.t,'Línea ya utilizada.');
        ensure(ratio()>=10.5&&debt()+1e6<=capital()*3,'Revisá la solvencia y el endeudamiento.');
        let rate=chatRate(i);
        s.network.borrow[i]=s.t;
        s.cash+=1e6;
        s.debts.push({name:bankList[i],amount:1e6,rate,term:6});
        chatLine(i,i,'Línea desembolsada al '+pct(rate)+' anual. El capital vence en seis meses.');
        message='Línea recibida · '+bankList[i]+' · '+native(1e6);
        break;
      }
      case 'vote':
        {
          const target = [0, 15, 35][value('vote')];
          const passed = s.ownership > 50 || target >= 15 && liquidity() >= 110 && ratio() > 12;
          if (passed) s.payout = target;
          message = passed ? 'El consejo aprobó distribuir ' + target + ' % de las utilidades.' : 'Los accionistas rechazaron la propuesta por falta de mayoría.';
          break;
        }
      case 'approve':
        {
          let q = s.pending[i];
          if(q.type===5){
            q.term=value('studyTerm');
            educationReview(q);
            if(q.waiting){save();$('error').textContent=q.waiting;return}
            if(!q.approved){$('box').close();render();return}
          }else{
            q.rate=value('offerRate');
            q.amount=value('authorized');
            approve(q);
          }
          message = 'Préstamo desembolsado a ' + q.name + ' por ' + native(q.amount);
          break;
        }
      case 'deny':
        ensure(s.pending[i].type!==5,'Educación se evalúa automáticamente.');
        s.pending.splice(i, 1);
        message = 'Solicitud rechazada.';
        break;
      case 'saveReject':
      case 'applyReject': {
        s.rejectRules=readRules();
        const count=s.pending.length;
        if(kind==='applyReject')[...s.pending].forEach(rejectMatch);
        message=kind==='applyReject'?'Reglas guardadas · Rechazadas · '+(count-s.pending.length):'Reglas guardadas para nuevas solicitudes.';
        break;
      }
      case 'policy':
      case 'review':
        policies();
        if(kind==='review'){
          let n=s.audit.length,denied=s.rejections.length;
          [...s.pending].forEach(autoReview);
          message='Aprobadas · '+(s.audit.length-n)+' · Rechazadas · '+(s.rejections.length-denied)+' · Pendientes · '+s.pending.length;
        }


        break;
      case 'trackLoans':
      case 'trackDeposits': {
        let k=kind==='trackLoans'?'lr':'dr';
        saveRates(k);
        s.gaps[k]=spreadRates(k);if(k==='dr')s.fee=value('fee');
        s.track[k]=!s.track[k];
        message=(k==='lr'?'Créditos':'Depósitos')+(s.track[k]?' · Seguimiento activado.':' · Tasas manuales.');
        break;
      }
      case 'prices':
        saveRates('dr');

        s.fee = value('fee');
        break;
      case 'loans':
        saveRates('lr');
        break;
      case 'branch':
        ensure(!s.branches.includes(i), 'Ya hay una oficina.');
        spend(450000 + i * 75000);
        s.branches.push(i);
        message = 'Apertura en ' + zones[i];
        break;
      case 'offer':
        ensure(!s.accepted, 'Oferta ya utilizada.');
        s.accepted = true;
        s.cash += 2e6;
        s.debts.push({
          name: bankList[s.offer],
          amount: 2e6,
          rate: s.base + 1.1,
          term: 6
        });
        message = 'Línea recibida de ' + bankList[s.offer];
        break;
      case 'bond':
      case 'lend':
        {
          let isBond = kind === 'bond',
            amount = value(isBond ? 'bond' : 'lent');
          let name = isBond ? 'Estado' : bankList[employers()[value('peer')]];
          if (!isBond) ensure(amount + sum(s.bonds.filter(a => a.name === name).map(a => a.amount)) <= capital() * .25, 'La exposición al banco superaría el 25 % del capital.');
          pay(amount);
          s.bonds.push({
            name,
            amount,
            rate: s.base + (isBond ? 1.5 : 3),
            term: isBond ? [3, 6, 12][value('term')] : 3
          });
          message = 'Inversión en ' + name + ' por ' + native(amount);
          break;
        }
      case 'buy':
      case 'sell':
        {
          ensure(x.name!==bankList[s.career.employer]&&s.level>=3,'Operación no disponible.');
          let n = value('qty'),
            total = n * x.price;
          assertCoreLimit(total);
          ensure(!x.owned, 'Filial integrada.');
          if (kind === 'buy') {
            ensure(n + x.held <= 1e6, 'No hay tantos títulos.');
            pay(total);
            x.held += n;
            x.cost += total;
          } else {
            ensure(n <= x.held, 'No tenés suficientes títulos.');
            x.cost *= 1 - n / x.held;
            x.held -= n;
            s.cash += total;
          }
          message = (kind === 'buy' ? 'Compra' : 'Venta') + ' de ' + num(n) + ' acciones de ' + x.name;
          break;
        }
      case 'quote':
        {
          let k = value('source'),
            amount = value('amount'),
            term = [3, 12, 36][value('length')];
          ensure(k !== 2 || s.level >= 2, 'Necesitás la licencia 2 para emitir bonos.');
          ensure(k === 3 ? amount <= capital() : amount + debt() <= capital() * s.level, 'Supera el límite. Para acciones el máximo es el patrimonio actual y para deuda es capital × licencia.');
          modal('Confirmar financiamiento', line('Origen', sources[k]) + line('Ingreso de caja', cash(amount)) + (k === 3 ? line('Nueva participación propia', pct(s.ownership * capital() / (capital() + amount))) : line('Tasa anual', pct(loanTerms(k))) + line('Interés mensual', cash(amount * loanTerms(k) / 1200)) + line('Pago del principal', term + ' meses')) + btn('Confirmar operación', 'fund(' + [k, amount, term].join(',') + ')', 'primary'));
          return;
        }
      case 'repay':
        ensure(!s.debts[i].qty,'El pagaré se paga en USD al vencimiento.');
        pay(s.debts[i].amount);releaseFunding(s.debts[i]);
        s.debts.splice(i, 1);
        message = 'Principal amortizado.';
        break;
      case 'ipo':
        ensure(!s.listed && s.level >= 3 && s.reports.length >= 3 && s.reports.slice(0, 3).every(a => a.net > 0), 'Requiere licencia 3 y tres meses rentables.');
        s.listed = true;
        fund(3, capital() * .25, 0);
        return;
      case 'ally':
        ensure(i!==6&&i>=0&&i<ROOM,'Entidad no disponible.');
        ensure(!s.alliances.includes(i) && !integrated(i), 'Socio ya registrado.');
        spend(80000);
        s.alliances.push(i);
        s.rep = Math.min(100, s.rep + 2);
        message = 'Nuevo convenio con ' + bankList[i];
        break;
      case 'merge':
        ensure(canSell(i),'Esta entidad no admite compras.');
        {
          let n = Math.max(0, 510000 - x.held),
            price = n * x.price;
          ensure(!x.owned && capital() > price * .1 && s.cash >= price * 1.1, 'No hay fondos para la toma de control.');
          if (!confirm('¿Tomar el control de ' + x.name + ' por ' + cash(price * 1.1) + '? La operación es permanente.')) return;
          pay(price);
          spend(price * .1);
          x.held += n;
          x.cost += price;
          x.owned = true;
          s.alliances = s.alliances.filter(a => a !== i);
          s.career.offers=s.career.offers.filter(o=>o.id!==i);message = 'Control adquirido · ' + x.name;
          break;
        }
      case 'hire':
        s.staff[i] = !s.staff[i];
        message = 'Comité ejecutivo actualizado.';
        break;
      case 'tech':
        spend(s.tech * 350000);
        s.tech++;
        break;
      case 'secure':
        spend(s.security * 120000);
        s.security++;
        break;
      case 'marketing':
        ensure(!s.campaign, 'Ya hay una campaña en curso.');
        spend(180000);
        s.campaign = 3;
        break;
      case 'charity':
        ensure(s.trust < 100, 'La confianza ya está al máximo.');
        spend(95000);
        s.trust = Math.min(100, s.trust + 8);
        break;
      case 'license':
        {
          let cost = s.level * 200000;
          ensure(s.level < 5 && capital() - cost >= threshold() && s.trust >= 65 && ratio() >= 10.5 && liquidity() >= 100, 'Revisá capital, confianza y ratios.');
          spend(cost);
          s.level++;
          message = 'Licencia ' + s.level + ' autorizada.';
          break;
        }
      case 'inject':
        {
          let a = value('inject');
          ensure(s.personal >= a, 'Fondos personales insuficientes.');
          s.ownership = (capital() * s.ownership + 100 * a) / (capital() + a);
          s.cash += a;
          s.personal -= a;
          message = 'Aporte del director por ' + native(a);
          break;
        }
      case 'pay':
        s.salary = value('salary');
        s.bonus = value('bonus');
        s.payout = value('payout');
        break;
    }
    ensure(capital() > 0, 'La decisión agotaría tu capital.');
    $('box').close();
    post(message,null,kind==='inject'?old.personal-s.personal:0);
    if (message !== 'Cambios guardados.') log(message);
    render();
    notify(displayLog(message));
  } catch (err) {
    confirmed=false;
    s = old;
    let error = $('error');
    if ($('box').open && error) {
      error.textContent = err.message;
      error.className = 'down';
    } else notify(err.message);
  } finally {
    if(ownQueue){
     const batch=archiveQueue;archiveQueue=null;
     if(confirmed)for(const args of batch)archive(...args);
    }
  }
}
// La emisión cambia el porcentaje del fundador. El préstamo aumenta el pasivo.
function fund(k, a, term) {
  assertCoreLimit(a);
  if (k === 3) s.ownership *= capital() / (capital() + a);else s.debts.push({
    name: sources[k],
    amount: a,
    rate: loanTerms(k),
    term
  });
  s.cash += a;
  post('Financiación',null,k===3?a:0);
  log(sources[k] + ' · ' + native(a));
  $('box').close();
  render();
  notify('Financiamiento recibido.');
}
function advance() {
  pauseClock();
  if (s.ended) return;
  let n = [1, 7, monthDays()+1-s.day, serialDay(s.t+3-s.t%3,1)-dayNo()][value('time')],
    previous = s.t;
  try{walk(n)}catch(e){render();notify(e.message);return}
  render();
  if (s.ended || previous < 120 && s.t >= 120) modal(s.ended || 'Balance de la primera década', line('Capital propio', money(capital())) + line('Meta de ' + money(200000000) + '', capital() >= 2e8 ? 'Cumplida' : 'Pendiente') + line('Reputación personal', s.rep + '/100') + (s.ended?btn('Ver ofertas laborales',"$('box').close();openPage(19)",'primary'):empty('Podés seguir jugando sin límite de años.')));else if(s.t!==previous&&s.career.offers.some(o=>o.until===s.t+6))notify('Nuevas ofertas de dirección en Mi carrera.');else if (s.t !== previous) notify('Cierre de ' + s.reports[0].date + ' · ' + money(s.reports[0].net) + ' de resultado');
}
function openPage(n) {
  pauseClock();
  if(n===17)contestTab=0;
  if(n===30)n=4;
  if(n===4){bankView.filter=null;categoryFilter=-1;savingsTab=0;bankView.tab=0}
  if(n===16&&isEmployer(channel))channel=ROOM;
  page = n;
  $('sidebar').classList.remove('open');
  render();
  window.scrollTo(0, 0);
}
function settings() {
  pauseClock();
  modal('Mi partida', btn('Tiempo, copias y recuperación',"$('box').close();openPage(24)") + line('Banco', esc(s.name)) + line('Tiempo gestionado', s.t + ' meses') + empty('El juego se guarda en este navegador. Exportá una copia para continuar en otro dispositivo.') + '<div class="row">' + btn('Exportar partida', 'downloadSave()', 'primary') + btn('Importar', "$('upload').click()") + '</div><details><summary>Personalizar o reiniciar</summary><label class="field">Banco<input id="bankName" ' +(s.career.employer>=0?'disabled':'')+' maxlength="36" value="' + esc(s.name) + '"></label><label class="field">Director<input id="director" maxlength="30" value="' + esc(s.ceo) + '"></label>' + btn('Guardar nombres', 'renameBank()') + ' ' + btn('Nueva partida', 'resetGame()', 'danger') + '</details><details><summary>Cómo jugar</summary><p>Dirigís un banco hondureño ficticio. Alcanzá ' + money(200000000) + ' de patrimonio al cierre de 10 años. La carrera no tiene límite de años. Revisá las ofertas laborales en Mi carrera. El gráfico inicial incluye el historial simulado anterior a tu mandato.</p><p>El tiempo solo avanza cuando lo decidís. Cada mes tiene 30 días. Los intereses, la mora y los balances se liquidan al cierre mensual. Los rivales y mercados son simulados. Las reglas de supervisión son propias del juego.</p><p>Revisá créditos, ajustá precios y conservá liquidez antes de avanzar. Las solicitudes vencen tras dos cierres.</p></details><p id="error" class="down"></p>');
}
function renameBank() {
  if(s.career.employer<0)s.name = $('bankName').value.trim() || s.name;
  s.ceo = $('director').value.trim() || s.ceo;
  $('box').close();
  render();
}
function resetGame() {
  if (confirm('¿Reemplazar tu partida actual? Exportá una copia primero si deseás conservarla.')) {
    backup();setup();
    $('box').close();
    openPage(0);
  }
}
function downloadSave() {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(s)], {
    type: 'application/json'
  }));
  a.download = 'Banca-del-Valle-' + s.t + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function valid(o) {
 try{return checkSave(o)}catch{return false}
}
function checkSave(o) {
  if (!o || !validExpert(o) || !validRelations(o) || !validValley(o) || !validDesk(o) || !validRetail(o) || !validCareer(o) || !validCards(o.plastic) || !validNetwork(o.network) || !Array.isArray(o.pending) || !Array.isArray(o.loans) || !Array.isArray(o.debts) || !Array.isArray(o.bonds)) return false;
  if (![...o.pending, ...o.loans, ...o.debts, ...o.bonds].every(x => x && typeof x.name === 'string' && Number.isInteger(x.term) && x.term > 0 && x.amount > 0)) return false;
  if (!Number.isInteger(o.offer) || o.offer < 0 || o.offer >= ROOM || !Number.isInteger(o.level) || o.level < 1 || o.level > 5) return false;
  if (![...o.pending, ...o.loans].every(x => Number.isInteger(x.type) && x.type >= 0 && x.type <= 5)) return false;
  if(o.rejectRules!==undefined){
    const r=o.rejectRules;
    if(!r||![0,1,2].includes(r.mora)||![0,1,2].includes(r.mode)||!Number.isInteger(r.days)||r.days<0||r.days>90||![r.low,r.high].every(v=>Number.isInteger(v)&&v>=300&&v<=850)||r.mode===2&&r.low>r.high)return false;
  }
  if(o.rejections!==undefined&&(!Array.isArray(o.rejections)||!o.rejections.every(x=>x&&Number.isInteger(x.month)&&Number.isInteger(x.folio)&&typeof x.name==='string'&&typeof x.why==='string')))return false;
  const numeric = n => typeof n === 'number' && Number.isFinite(n);
  const matches = (a, b) => Object.keys(b).every(k => Array.isArray(b[k]) ? Array.isArray(a[k]) : typeof a[k] === typeof b[k] && (typeof b[k] !== 'number' || numeric(a[k])));
  const hasFields = (a, keys) => a.every(x => x && keys.every(k => numeric(x[k])));
  if(o.blocks!==undefined&&(!Array.isArray(o.blocks)||!o.blocks.every(b=>b&&canSell(b.id)&&Number.isInteger(b.qty)&&b.qty>0&&b.qty<=1e6&&Number.isInteger(b.ask)&&b.ask>=-50&&b.ask<=20&&Number.isInteger(b.floor)&&b.floor>=-50&&b.floor<=b.ask)))return false;
  if(![...o.pending,...o.loans,...(Array.isArray(o.audit)?o.audit:[])].every(x=>x&&(x.type!==5||(Number.isInteger(x.years)&&x.years>=16&&x.years<=50&&x.rate===4&&x.term<=120&&Array.isArray(x.grades)&&x.grades.length===3&&x.grades.every(g=>Number.isFinite(g)&&g>=0&&g<=100)))))return false;

  if(o.agents!==undefined){
    if(!Array.isArray(o.agents)||o.agents.length!==3||!hasFields(o.agents,['min','max','dti','use','late','score','term','type'])||o.agents.some(a=>typeof a.on!=='boolean'||Object.keys(a).length!==9))return false;
    if(!numeric(o.fx)||o.fx<=0||!numeric(o.carry)||!Number.isInteger(o.serial)||!o.news||!numeric(o.news.forecast)||![o.news.i,o.news.h,o.news.m].every(Number.isInteger)||!issuers[o.news.i]||!headlines[o.news.h]||!macroNews[o.news.m])return false;
    if(!o.track||!o.gaps||!['lr','dr'].every(k=>Array.isArray(o.gaps[k])&&o.gaps[k].length===o[k].length&&o.gaps[k].every(numeric)))return false;
    if(!Array.isArray(o.audit)||!hasFields([...o.pending,...o.audit],['folio','amount','original','duration','initialRate','asOf','rate','term','type']))return false;
  }
  return o && o.version === 4 && matches(o, initial()) && o.t >= 0 && Number.isSafeInteger(o.t) && o.day >= 1 && o.day <= monthDays(o.t,o) && Number.isInteger(o.day) && o.history.length === Math.min(240,o.t-(o.career?.start||0)) + 24 && o.history.every(a => Array.isArray(a) && a.length === 5 && a.every(numeric)) && [10,issuers.length].includes(o.stock.length) && o.stock.every((x, i) => matches(x, initial().stock[i]) && x.name === issuers[i]) && o.dep.length === 3 && o.dr.length === 3 && o.lr.length === 5 && [...o.dr, ...o.lr, ...o.dep, ...o.branches, ...o.alliances].every(numeric) && o.staff.length === 4 && o.staff.every(v => typeof v === 'boolean') && hasFields([...o.loans, ...o.pending], ['amount', 'rate', 'term', 'type'])&&[...o.loans,...o.pending].every(x=>x.type===5||numeric(x.score)) && hasFields([...o.debts, ...o.bonds], ['amount', 'rate', 'term']) && o.reports.length === Math.min(240,o.t-(o.career?.start||0)) && hasFields(o.reports, ['net', 'interest', 'fees', 'other', 'paid', 'loss', 'operating', 'expense', 'bonus', 'div', 'income', 'gain', 'end']) && o.reports.every(x => typeof x.date === 'string' && /^[A-Za-z]{3} [0-9]{4,}$/.test(x.date));
}
$('upload').onchange = async e => {
  let old = s;
  try {
    let file = e.target.files[0];
    if (!file) return;
    pauseClock();
    ensure(file.size < 128e6, 'Archivo demasiado grande.');
    const payload=file.name.endsWith('.gz')?await new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text():await file.text();
    ensure(payload.length<128e6,'Partida demasiado grande.');
    const parsed=JSON.parse(payload);
    const data=parsed?.manifest?await inspectBundle(parsed):parsed;
    ensure(JSON.stringify(data).length<8e6,'Partida activa demasiado grande.');
    ensure(valid(data), 'Partida incompatible.');
    if (confirm('¿Cargar ' + data.name + ' y reemplazar la partida actual?')) {
      backup();
      if(parsed.manifest)await restoreRecords(data,parsed.payload.records);
      ensure(lastStored===localStorage.getItem(key),'Otra pestaña cambió la partida.');
      s = data;
      $('box').close();
      openPage(0);
      notify('Partida recuperada.');
    }
  } catch(err) {
    document.getElementById('box').close();
    s = old;
    render();
    notify('No se pudo abrir esta partida. '+err.message);
  } finally {
    e.target.value = '';
  }
};
// Libro en centavos. Los activos y gastos tienen signo deudor.
const ledgerNames={
 cash:'Caja',loans:'Créditos vigentes',late:'Cartera vencida',reserve:'Estimación por deterioro',
 cards:'Tarjetas',bonds:'Bonos',shares:'Acciones',fx:'Divisas',deposits:'Depósitos de cartera',
 debt:'Financiamiento',capital:'Capital inicial',issue:'Aportes',div:'Dividendos',interest:'Intereses',
 fees:'Comisiones',trust:'Administración fiduciaria',membership:'Membresías',other:'Servicios y filiales',
 income:'Otros ingresos',gain:'Valoración',paid:'Intereses pagados',loss:'Pérdidas',operating:'Operación',
 expense:'Otros gastos',bonus:'Bonificaciones',round:'Redondeo',error:'Diferencia por investigar'
};
const cents=v=>Math.round(v*100);
function auxiliaries(){
 const late=sum(s.loans.filter(x=>x.arrears).map(x=>x.amount));
 const a={...ledgerExtension(),cash:s.cash,loans:credit()-creditCardsBalance()-late,late,reserve:-allowance(),cards:creditCardsBalance(),
  bonds:bonds(),shares:stocks(),fx:foreign(),deposits:-sum(s.dep),debt:-debt()};
 for(const x of s.retail.accounts)a['D'+x.id]=-x.balance;
 return Object.fromEntries(Object.entries(a).map(([k,v])=>[k,cents(v)]));
}
function entry(label,lines,t=s.t,day=s.day,meta={}){
 ensure(t===s.t,'Período cerrado. Usá un contraasiento en el período vigente.');
 ensure(!lines.error&&Object.values(lines).every(Number.isSafeInteger),'Importe o cuenta de diferencias no permitido.');
 const b=s.book;
 for(const k in lines)if(!lines[k])delete lines[k];
 if(!Object.keys(lines).length)return;
 const diff=sum(Object.values(lines));
 ensure(!diff||meta.aggregate&&Math.abs(diff)<=10,'Asiento rechazado · diferencia de '+L(diff/100)+' sin contrapartida.');
 if(diff)lines.round=-diff;
 for(const [k,v] of Object.entries(lines))ensure((Object.hasOwn(ledgerNames,k)||/^D\d+$/.test(k))&&Number.isSafeInteger((b.bal[k]||0)+v),'Cuenta o saldo fuera de rango.');
 for(const [k,v] of Object.entries(lines)){
  ensure(Number.isSafeInteger(v),'Importe fuera de rango.');
  b.bal[k]=(b.bal[k]||0)+v;
 }
 b.rows.unshift({id:++b.seq,t,day,label,lines,version:2,valueDay:serialDay(t,day),actor:meta.actor||s.ceo,ref:meta.ref||'',currency:meta.currency||'HNL',source:meta.aggregate?'Conciliación':'Evento',branch:meta.branch??s.branches[0]??0});
 if(b.rows.length>1000){
  const old=b.rows.pop();archive("asientos",old.id,old);
  for(const [k,v] of Object.entries(old.lines))b.open[k]=(b.open[k]||0)+v;
 }
}
function deskDefaults(seed){
 return {seed,usd:0,losses:[],operations:[],scenario:0,months:0,cover:0,premium:0,auto:0,hour:0};
}
function initDesk(){
 initValley();
 s.desk??=deskDefaults();
 s.desk.marketSeed??=s.desk.seed??Math.floor(Math.random()*4294967296);
 if(s.book)return;
 const a=auxiliaries();
 s.book={seq:0,rows:[],bal:{},open:{},pending:[s.extra,s.expense,s.carry]};
 entry('Apertura · saldos existentes',{...a,capital:-sum(Object.values(a))});
}
function post(label,report=null,issue=0){
 if(!s.book)return;
 const b=s.book,lines=auxiliaries();
 for(const k in b.bal)if(/^D\d+$/.test(k)&&!(k in lines))lines[k]=0;
 for(const k in lines)lines[k]-=b.bal[k]||0;
 const [income,expense,gain]=b.pending,r=report||{income:s.extra,expense:s.expense,gain:s.carry};
 Object.assign(lines,{income:-cents(r.income-income),expense:cents(r.expense-expense),gain:-cents(r.gain-gain),issue:-cents(issue)});
 if(report){
  const membership=s.plastic.monthly[0].fees;
  Object.assign(lines,{interest:-cents(r.interest),fees:-cents(r.fees-r.trustFee-membership),trust:-cents(r.trustFee),
   membership:-cents(membership),other:-cents(r.other),paid:cents(r.paid),loss:cents(r.loss),operating:cents(r.operating),
   bonus:cents(r.bonus),div:cents(r.div)});
 }
 entry(label,lines,s.t,report?monthDays():Math.min(monthDays(),s.day),{aggregate:true});
 b.pending=[s.extra,s.expense,s.carry];
}
const accountTitle=k=>ledgerNames[k]||'Cuenta '+k;
function trial(){
 const b=s.book,dr={},cr={};
 for(const lines of [b.open,...b.rows.map(r=>r.lines)])for(const [k,v] of Object.entries(lines)){
  const side=v>0?dr:cr;
  side[k]=(side[k]||0)+Math.abs(v);
 }
 return Object.keys(b.bal).map(k=>[k,dr[k]||0,cr[k]||0,b.bal[k]]);
}
function bookPage(filter=''){
 const rows=trial(),amount=v=>cash(v/100,2);
 const journal=s.book.rows.filter(r=>!filter||filter in r.lines);
 const ok=rows.every(([k,d,c,v])=>d-c===v)&&!s.book.rows.some(r=>r.lines.error)&&!s.book.bal.error&&
  Object.entries(auxiliaries()).every(([k,v])=>v===(s.book.bal[k]||0));
 return card('Balanza de comprobación',line('Conciliación con auxiliares',pill(ok?'Cuadrada':'Revisar diferencias',ok?'':'warn'))+
 line('Activos',cash(assets(),2))+line('Pasivos',cash(liabilities(),2))+line('Patrimonio',cash(capital(),2))+
 table(['Cuenta · ver mayor','Debe','Haber','Saldo D − H'],rows.map(([k,d,c,v])=>[btn(esc(accountTitle(k)),"showLedger('"+k+"')"),amount(d),amount(c),amount(v)]))+
 line('Total debe / haber',amount(sum(rows.map(r=>r[1])))+' / '+amount(sum(rows.map(r=>r[2]))))+
 btn('Exportar diario CSV','exportBook()')+btn('Imprimir / PDF','window.print()'))+
 card(filter?'Mayor · '+esc(accountTitle(filter)):'Diario · últimas 100 operaciones',
 (filter?btn('Todos','showLedger()')+line('Saldo anterior al archivo',amount(s.book.open[filter]||0)):'')+
 empty('El cierre agrupa los movimientos del mes por cuenta. El archivo conserva hasta 1,000 asientos y acumula los anteriores en el saldo de apertura.')+
 table(['N.º','Fecha','Concepto','Detalle · debe positivo'],journal.slice(0,filter?1000:100).map(r=>[r.id,r.day+' '+date(r.t),esc(r.label)+'<br><small>'+esc([r.source||'Histórico',r.actor,r.ref,r.currency,r.valueDay?when(r.valueDay):''].filter(Boolean).join(' · '))+'</small>',Object.entries(r.lines).filter(([k])=>!filter||k===filter).map(([k,v])=>esc(accountTitle(k))+' '+amount(v)).join('<br>')])),'section');
}
function showLedger(k=''){ $('books').innerHTML=bookPage(k) }
function fileOut(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function exportBook(){
 const rows=['Asiento,Mes,Día,Operación,Cuenta,Debe HNL,Haber HNL'];
 for(const r of [{id:0,t:'',day:'',label:'Saldo anterior',lines:s.book.open},...s.book.rows.slice().reverse()]){
  for(const [k,v] of Object.entries(r.lines))rows.push([r.id,r.t,r.day,'"'+r.label.replaceAll('"','""')+'"',accountTitle(k),Math.max(0,v)/100,Math.max(0,-v)/100].join(','));
 }
 fileOut(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv'}),'Diario-Valle.csv');
}
function foreign(){return round2((s.desk?.usd||0)*(s.fx||0))}
function allowance(){return sum(s.loans.map(x=>x.provision||0))}
// Contratos nuevos. La cartera anterior conserva su sistema de amortización.
function payment(p,annual,n){
 const i=annual/1200;
 return i?p*i/-Math.expm1(-n*Math.log1p(i)):p/n;
}
function installment(x){
 if(x.method!==undefined)return planPayment(x);
 const interest=round2(x.amount*x.rate/1200);
 const principal=x.grace?0:x.term===1?x.amount:clamp(round2(payment(x.amount,x.rate,x.term)-interest),0,x.amount);
 return {interest,principal};
}
function originate(name,amount,rate,term,grace,pledge,variable,score,internal=false,internalScore=false){
 guardCredit();
 assertCoreLimit(amount);
 ensure(name.trim()&&amount>0&&grace<term&&(internalScore?score>=0&&score<=100:s.dios||score>=500),'Revisá titular, plazo, gracia y puntaje mínimo de 500.');
 ensure((internal||s.cash-amount>=totalDeposits()*simReg().reserve/100)&&capital()>=(credit()+amount+stocks()*1.5)*simReg().solvency/100,'Liquidez o solvencia insuficiente.');
 const x={name,amount,original:amount,term,grace,rate,score,pledge,variable,spread:rate-s.base,
  type:0,scale:internalScore?100:850,folio:++s.serial,managed:true,arrears:0,provision:0,duration:term,asOf:s.t,initialRate:rate};
 if(!internalScore)recordVintage(x);
 if(!internal)pay(amount);s.loans.push(x);s.audit.unshift({...x,by:'Mesa de crédito'});
 return x;
}
function release(x){
 s.extra+=x.provision;x.provision=0;x.arrears=0;x.daysLate=0;
}
function serviceLoan(x){
 if(x.serviced===s.t)return {interest:0,loss:0};
 if(x.variable)x.rate=clamp(round2(s.base+x.spread),0,45);
 if(!s.dios&&(x.arrears||randomValley()<riskOf(x)*conditions().risk*(x.client?1+Math.max(0,economy().unemployment-6)*.08:1))){
  if(!x.arrears)x.missed={month:s.t,sequence:x.duration-x.term+1,due:dayNo(),...installment(x)};
  x.arrears++;x.daysLate=Math.max(1,x.daysLate||0);
  const prior=x.provision;
  x.provision=round2(Math.max(0,x.amount-collateralValue(x))*Math.min(1,x.arrears/(x.executionMonth||6)));
  if(x.arrears>=(x.executionMonth??6)){
   const recovery=Math.min(x.amount,collateralValue(x));
   if(x.executionMonth&&recovery)hub().goods.push({id:idNext(),type:0,value:recovery,folio:x.folio,t:s.t,cost:x.legalCost||0});
   else s.cash+=recovery;
   const claim=Math.min(x.policy?.coverage||0,round2(x.amount-recovery));
   s.desk.cover+=claim;s.cash+=claim;
   const balance=round2(x.amount-recovery-claim);
   vintageMove(x.folio,"loss",balance);
   if(balance)s.desk.losses.unshift({name:x.name,folio:x.folio,balance});
   x.amount=0;x.provision=0;
   return {interest:0,loss:balance-prior};
  }
  return {interest:0,loss:x.provision-prior};
 }
 const {principal,interest,accrued=0,fee=0,tax=0,insurance=0}=installment(x);
 if(x.paid){
  x.amount=round2(x.amount+accrued);s.cash+=fee+tax+insurance;hub().tax+=tax;
  if(insurance)hub().loanPremium=round2((hub().loanPremium||0)+insurance);
  x.paid.push({t:s.t,principal,interest,fee,tax,insurance,amount:round2(x.amount-principal)});
  holder(x.client).profit+=interest+fee;
 }
 vintageMove(x.folio,"interest",interest);s.cash+=interest+principal;x.amount=round2(x.amount-principal);x.term--;
 if(x.grace)x.grace--;
 return {interest:interest+accrued+fee,loss:0};
}
function modifyLoan(id,mode,v){
 const x=s.loans.find(a=>a.managed&&a.folio===id);
 ensure(x,'Crédito inexistente.');
 if(mode===0){
  ensure(v>0&&v<=x.amount,'Abono fuera del saldo.');
  s.cash+=v;x.amount=round2(x.amount-v);
  if(!x.amount){release(x);s.loans.splice(s.loans.indexOf(x),1)}
  else if(x.provision){
   const revised=round2(Math.max(0,x.amount-collateralValue(x))*x.arrears/(x.executionMonth||6));
   s.extra+=x.provision-revised;x.provision=revised;
  }
 }else{
  ensure(Number.isInteger(v)&&v>=1&&v<=360,'Indicá el nuevo plazo de 1 a 360 meses.');
  release(x);x.grace=0;x.term=v;x.duration=v;
  if(mode===2){x.rate=s.lr[0];x.variable=false;delete x.pricing}
 }
}
function recover(id,v){
 const x=s.desk.losses.find(l=>l.folio===id);
 ensure(x&&v>0&&v<=x.balance,'Importe fuera del saldo castigado.');
 vintageMove(id,"recovered",v);x.balance=round2(x.balance-v);s.extra+=v;s.cash+=v;
}
const scenarios=[
 {name:'Normal',growth:0,risk:1,rate:0,fx:1,run:0},
 {name:'Recesión',growth:-.035,risk:2,rate:-.25,fx:1.01,run:0},
 {name:'Inflación alta',growth:-.01,risk:1.4,rate:.5,fx:1.02,run:0},
 {name:'Corrida bancaria',growth:-.05,risk:1.8,rate:.25,fx:1,run:.15},
 {name:'Crisis cambiaria',growth:-.02,risk:1.6,rate:.25,fx:1.08,run:0},
 {name:'Expansión',growth:.035,risk:.75,rate:0,fx:1,run:0},
 {name:'Deterioro sectorial · sector 0',sector:0,growth:-.01,risk:1.1,rate:0,fx:1,run:0},
 {name:'Alza de tasas y fuga de depósitos',growth:-.02,risk:1.4,rate:1.5,fx:1,run:.10}
];
function conditions(){return scenarios[s.desk.months?s.desk.scenario:0]}
function stress(i){
 const c=scenarios[i],out=sum(s.dep)*c.run,loss=sum(s.loans.filter(x=>!x.seed).map(x=>x.amount*Math.min(1,riskOf(x,c)*c.risk)*.68));
 return {out,loss,cash:liquidityPlan().end30-out,capital:capital()-loss+foreign()*(c.fx-1)};
}
function ratioText(a,b){return b>0?pct(100*a/b):'Sin base'}
function risks(){
 const r=s.reports[0],h=s.history,late=sum(s.loans.filter(x=>x.arrears).map(x=>x.amount));
 const avg=i=>(h.at(-1)[i]+h.at(-2)[i])/2;
 return card('Riesgo y rendimiento',line('Cartera vencida',cash(late))+line('Mora',ratioText(late,credit()))+
 line('Cobertura',ratioText(allowance(),late))+line('Crédito / depósitos',ratioText(credit(),totalDeposits()))+
 (r?line('Margen financiero',cash(r.interest-r.paid))+line('ROA anualizado',ratioText(r.net*12,avg(1)))+
 line('ROE anualizado',ratioText(r.net*12,avg(0)))+line('Eficiencia operativa',ratioText(r.operating,r.interest-r.paid+r.fees+r.other)):'')+
 empty('Rendimientos del último mes sobre saldos medios de apertura y cierre. Las estimaciones de estrés no modifican la partida.'))+
 card('Prueba de estrés · un mes',table(['Escenario','Retiros','Pérdida esperada','Caja día 30 tras retiros','Capital proyectado'],scenarios.map((c,i)=>{
  const v=stress(i);return [c.name,cash(v.out),cash(v.loss),cash(v.cash),cash(v.capital)];
 }))+empty('Pérdida estimada sobre créditos individuales con severidad del 68 %. El escenario activo modifica tasas, demanda, riesgo y divisas en los próximos cierres. La corrida retira el 15 % de depósitos agregados por mes.')+
 line('En curso',conditions().name+' · '+s.desk.months+' meses restantes')+
 group([select('Escenario','scenario',scenarios.map(c=>c.name),s.desk.scenario),field('Meses','length',3,1,24)])+
 action('Aplicar desde el próximo cierre','scenario'),'section');
}
function settlement(kind,from,to,v,fee,reference=''){
 assertCoreLimit(v);
 ensure(!reference||!(hub().receiptKeys||[]).includes(reference.toUpperCase())&&!hub().orders.some(o=>o.reference.toUpperCase()===reference.toUpperCase())&&!s.desk.operations.some(a=>a.reference?.toUpperCase()===reference.toUpperCase()),'Esta referencia ya fue liquidada.');
 ensure(rails[kind]&&fee>=0&&fee<=10,'Canal o comisión inválidos.');
 const a=s.retail.accounts[from],b=s.retail.accounts[to],charge=round2(v*fee/100);
 ensure(a&&v>0&&v<=a.balance,'Saldo de origen insuficiente.');
 if(kind!==2)ensure(b&&a!==b,'Elegí cuentas distintas.');
 if(kind===2){
  const o=queueTransfer({kind:24,from:a.id,to:0,amount:v,delay:0,reference:reference||'ACH-'+idNext()});
  authorize(o);return o;
 }
 checkBalance(a,-v);if(kind!==2)checkBalance(b,v-(kind===1?charge:0));
 transactionLine(a,-v,rails[kind]);
 transactionLine(b,v-(kind===1?charge:0),rails[kind]);
 if(kind===1)s.extra+=charge;
 const receipt={id:(s.desk.operations[0]?.id||0)+1,reference,t:s.t,day:s.day,kind,from:a.id,to:kind===2?null:b.id,v,fee:kind===1?charge:0};
 if(reference)(hub().receiptKeys??=[]).push(reference.toUpperCase());
 s.desk.operations.unshift(receipt);s.desk.operations.length=Math.min(500,s.desk.operations.length);
}
function usdPosition(){return round2(s.desk.usd+hub().money[1].qty)}
function tradeFX(buy,v,spread=0){
 const ticket=fxTicket(v,s.fx),before=usdPosition();
 const m=hub().money[1];
 ensure(buy||round2(usdPosition()-v)>=m.floor,'Saldo en USD insuficiente.');
 if(m.qty>0){
  s.carry+=round2(m.qty*(s.fx-m.spot));
  s.desk.usd=usdPosition();m.qty=0;
 }
 const cost=ticket.value;
 ensure(v>0&&cost>0,'Monto inválido.');
 if(buy)pay(cost);
 else{ensure(s.desk.usd>=v,'Saldo en USD insuficiente.');s.cash+=cost}
 s.desk.usd=round2(s.desk.usd+(buy?v:-v));
 if(spread)collect(spread);recordFX(ticket,!buy,spread,before);
}
const rails=['Transferencia interna','Compra POS','ACH saliente'];
function payments(){
 const list=s.retail.accounts.map(a=>'#'+a.id+' · '+esc(a.holder)+' · '+cash(a.balance,2));
 return card('Pagos y adquirencia',(list.length?group([select('Operación','rail',rails,0),select('Origen','payer',list,0),select('Destino interno','receiver',list,list.length>1?1:0),
 '<label class="field">Referencia única opcional<input id="paymentRef" maxlength="40"></label>',field('Importe HNL','payAmount',100,0.01,1e9,.01),field('Comisión POS (%)','merchantFee',2,0,10,.01)])+
 empty('El comercio recibe el importe menos la comisión. Confirmá el ACH en Caja y transferencias.')+action('Liquidar','settle'):empty('Abrí cuentas en Captaciones para operar.')+link('Abrir cuenta',4))+
 table(['Recibo','Fecha','Canal','Origen','Destino','Importe','Comisión'],s.desk.operations.slice(0,50).map(o=>[esc(o.reference||o.id||'—'),o.day+' '+date(o.t),rails[o.kind],o.from,o.to??'Externo',cash(o.v,2),cash(o.fee,2)])),'section')+
 card('Mesa de divisas',line('Posición USD',num(usdPosition(),2))+line('HNL por USD',num(s.fx,2))+line('Valor contable',cash(usdPosition()*s.fx,2))+
 field('Dólares','dollars',100,.01,1e8,.01)+action('Comprar USD','buyFX')+action('Vender USD','sellFX'));
}
function creditDesk(){
 const active=s.loans.filter(x=>x.managed);
 return card('Nueva solicitud · HNL',group(['<label class="field">Titular<input id="borrower" maxlength="60"></label>',
 field('Principal HNL','principal',20000,1,1e8,.01),field('Tasa anual (%)','annual',12,0,45,.01),field('Plazo total en meses','tenor',24,1,360),
 field('Gracia de capital en meses','grace',0,0,359),field('Garantía HNL','pledge',0,0,1e9,.01),field('Seguro mensual HNL','quickInsurance',0,0,1e6,.01),field('Comisión anual %','quickFee',0,0,100,.01),
 select('Desembolso','quickDestination',['Caja · nuevo expediente',...s.retail.accounts.map(a=>esc(a.holder)+' #'+a.id)]),field('Ingreso nuevo titular','quickIncome',35000,1,1e9),field('Gastos nuevo titular','quickExpenses',10000,0,1e9),
 select('Tasa','floating',['Fija','Variable · referencia + diferencial inicial'],0)],'trio')+
 empty('Durante la gracia se pagan intereses. En mora se suspenden las cuotas hasta regularizar. En nuevos expedientes se adjudica el bien al vencer la gestión de cobro. La subasta genera efectivo. La cartera anterior conserva sus condiciones.')+
 btn('Ver cronograma','schedule()')+action('Enviar a evaluación','originate')+link('Bandeja de solicitudes',33)+'<output class="corePreview" id="quickView"></output>','section')+
 card('Cartera',table(['Cliente','Saldo','Tasa','Meses en mora','Estimación','Gestión'],active.map(x=>[esc(x.name),cash(x.amount,2),pct(x.rate),x.arrears,cash(x.provision,2),btn('Gestionar','manage('+x.folio+')')])))+
 card('Mora y cobranza',link('Abrir cobranza',37)+
 table(['Castigado','Por recuperar','Acción'],s.desk.losses.filter(x=>x.balance).map(x=>[esc(x.name),cash(x.balance,2),btn('Recuperar','manage('+x.folio+',true)')])),'section')+panel('Garantías',rowsOf('Folio|Titular|Avalúo|Estado',active.filter(x=>x.pledge),x=>[x.folio,esc(x.name),L(x.pledge),x.arrears?'En mora':'Al día']));
}
function schedule(){
 const p={amount:value('principal'),rate:value('annual'),term:value('tenor'),grace:value('grace'),feePct:value('quickFee'),insurance:value('quickInsurance')};
 if(p.grace>=p.term)return notify('La gracia debe ser menor al plazo.');
 modal('Cronograma de borrador · HNL',empty('Cerrá la proyección para ajustar los parámetros antes de enviar.')+
 table(['Mes','Saldo','Principal','Interés','Diferido','Seguro','Comisión','Impuesto','Cuota','Final'],scheduleRows({...p,duration:p.term})));
}
function manage(id,bad=false){
 const x=(bad?s.desk.losses:s.loans).find(x=>x.folio===id);
 modal(esc(x.name),(bad?'':select('Operación','change',['Abono o liquidación','Reestructurar al mismo tipo','Refinanciar a tasa personal vigente'],0))+
 field('Importe HNL o nuevo plazo en meses','adjust',bad?x.balance:x.amount,.01,1e9,.01)+action('Confirmar',bad?'recover':'modify',id)+'<p id="error"></p>');
}
// Tiempo y continuidad de la partida
let timer=null;
function randomValley(){
 if(!s?.desk||s.desk.seed===undefined)return Math.random();
 return (s.desk.seed=(Math.imul(s.desk.seed,1664525)+1013904223)>>>0)/4294967296;
}
function walkDay(){
 moveMarket();advanceAux(dayNo());post('Movimiento de mercado');
 if(expert())settleExpert(dayNo()+1);
 settleProgress(dayNo()+1);
 s.day++;
 if(s.day>monthDays()){
  if(expert())expert().processing='Cierre '+date(s.t);
  s.day=monthDays();closeMonth();
  if(expert())expert().processing='';
 }else if(s.day%7===1){const x=request((s.t+s.day)%5);s.pending.push(x);autoReview(x);post('Comité semanal')}
}
function walk(days){
 checkWriter();
 if(s.ended||days<=0)return;
 s.desk.seed??=s.desk.marketSeed??Math.floor(Math.random()*4294967296);
 if(expert())return walkExpert(days);
 return rollbackScope(()=>{
  if(hub().unsettled&&hub().coreDesk?.enabled.includes(1))runCoreRole(1,dayNo(),2);
  while(days-->0&&!s.ended&&!hub().unsettled)walkDay();
 });
}
function pauseClock(){
 clearInterval(timer);timer=null;
 const el=$('playClock');if(el)el.textContent='Reanudar';
}
function playClock(){
 if(timer!==null)return pauseClock();
 const speed=[1,2,5,10,50,100,500][value('speed')];
 clockStart();$('playClock').textContent='Pausar';
 timer=setInterval(()=>{
  if(s.ended||$('box').open||document.hidden||page!==24)return pauseClock();
  try{clockStep(Math.max(1,speed/10));render()}catch(e){pauseClock();notify(e.message)}
 },Math.max(100,1000/speed));
}
function fastForward(n){
 pauseClock();
 if(s.ended)return;
 if(n===-1){
  const target=(value('year')-hub().profile.year)*12+value('month')-1;
  if(value('day')>monthDays(target))return notify('Día fuera del mes.');
  n=serialDay(target,value('day'))-dayNo();
  if(n<1)return notify('Elegí una fecha posterior.');
 }
 if(!n){s.desk.hour=(s.desk.hour+1)%24;if(!s.desk.hour)n=1;else rollbackScope(()=>scheduledCredit(s.desk.hour))}
 if(n<=90){try{walk(n);render()}catch(e){render();notify(e.message)}return}
 clockStart();
 timer=setInterval(()=>{
  if(s.ended||page!==24||$('box').open||document.hidden)return pauseClock();
  const step=Math.min(n,90);
  try{n-=clockStep(step);if(n<=0)pauseClock();render()}
  catch(e){pauseClock();notify(e.message)}
 },50);
}
function timeDesk(){
 const speed=$('speed')?.selectedIndex??0;
 return card('Calendario financiero · '+(hub().profile.civil?'civil':'30/360'),line('Hora simulada',s.day+' '+date(s.t)+' · '+s.desk.hour+' h')+
 '<div class="row">'+[0,1,7,15,30,90,180,360,720].map(n=>btn(n===0?'1 hora':n<30?n+' días':n/30+' mes'+(n===30?'':'es'),'fastForward('+(n>=30?serialDay(s.t+n/30,Math.min(s.day,monthDays(s.t+n/30)))-dayNo():n)+')')).join('')+'</div>'+
 group([field('Día','day',s.day,1,31),field('Mes','month',s.t%12+1,1,12),field('Año','year',hub().profile.year+1+Math.floor(s.t/12),hub().profile.year,9999)],'trio')+
 btn('Avanzar a fecha','fastForward(-1)')+select('Días por segundo · velocidad objetivo','speed',['1','2','5','10','50','100','500'],speed)+
 '<button class="primary" id="playClock" onclick="playClock()">'+(timer===null?'Reanudar':'Pausar')+'</button>'+
 empty('El avance continuo se pausa al cambiar de sección o abrir un diálogo. Los intereses y los cobros se liquidan al cierre mensual.'))+
 command('Configurar pausas','pauses')+clockReport()+card('Copias locales',slotsView()+btn('Fundar otra entidad','founding()'));
}
function slotsView(){
 return [1,2,3,0].map(i=>{
  let data;
  try{data=JSON.parse(localStorage.getItem(key+'-'+i))}catch{}
  return '<div class="spread">'+line(i?'Partida '+i:'Respaldo',data?esc(data.name)+' · '+date(data.t):'Vacía')+
  '<div class="row">'+(i?btn('Guardar','slot('+i+',true)'):'')+(data?btn('Restaurar','slot('+i+')'):'')+'</div></div>';
 }).join('')+btn('Copia completa con historial','fullSave()')+btn('Exportar JSON','downloadSave()')+btn('Exportar comprimida','zipSave()')+btn('Importar',"$('upload').click()");
}
function backup(){localStorage.setItem(key+'-0',JSON.stringify(s))}
function slot(i,write=false){
 pauseClock();
 try{
  const k=key+'-'+i,old=localStorage.getItem(k);
  if(write){
   if(old&&!confirm('¿Reemplazar esta copia?'))return;
   localStorage.setItem(k,JSON.stringify(s));render();return;
  }
  const data=JSON.parse(old);
  ensure(valid(data),'Copia incompatible.');
  if(!confirm('¿Restaurar la partida y respaldar la actual?'))return;
  backup();s=data;openPage(0);
 }catch(e){notify(e.message)}
}
async function zipSave(){
 try{
  const input=new Blob([JSON.stringify(s)]).stream().pipeThrough(new CompressionStream('gzip'));
  fileOut(await new Response(input).blob(),'Valle.json.gz');
 }catch{notify('No se pudo comprimir. Usá la exportación JSON.')}
}
// Estrategia opcional. Las partidas anteriores mantienen sus políticas.
const strategies=['Banco comercial','Banco digital','Microfinanciera','Banco corporativo'];
function newInstitution(name,director,paid,shares,ownership,kind,branch,seed){
 ensure(name.trim()&&director.trim()&&paid>=1e6&&shares>0&&ownership>=0&&ownership<=100,'Revisá los datos de constitución.');
 setup(seed);
 Object.assign(s,{name,ceo:director,cash:paid,loans:[],audit:[],pending:[],clients:0,dep:[0,0,0],
  branches:[branch],ownership,log:[],rejections:[],edu:{fund:1e7,received:1e7,fees:0,grants:0,events:[],threshold70:true}});
 Object.assign(s.desk,{seed,kind,shares,paid});
 s.history=Array.from({length:24},()=>point());
 delete s.book;initDesk();
 for(let i=0;i<5;i++)s.pending.push(request(i));
 log('Constitución · '+strategies[kind]+' · '+native(paid));
}
function founding(){
 modal('Fundar otra entidad','<p>Se respalda la partida actual. Empezás sin depósitos ni créditos. Los gastos y la supervisión empiezan el primer mes.</p>'+
 group(['<label class="field">Nombre<input id="newName" maxlength="50"></label>','<label class="field">Dirección<input id="newCEO" maxlength="40"></label>',
 field('Capital pagado en HNL','paidCapital',12500000,1e6,1e9),field('Acciones','stockCount',100000,1,1e9),
 field('Participación (%)','stake',100,0,100,.01),select('Modelo','model',strategies,0),select('Sede','headquarters',zones,0),
 field('Semilla del mercado','seed',2027,1,4294967295)])+
 foundationOptions()+empty('Digital mejora captación por tecnología, microfinanzas por asesores y corporativo por convenios. Comercial conserva el modelo base.')+
 btn('Respaldar y fundar','foundNow()','primary')+'<p id="error"></p>');
}
function foundNow(){
 const old=s;
 try{
  const args=[$('newName').value.trim(),$('newCEO').value.trim(),...['paidCapital','stockCount','stake','model','headquarters','seed'].map(value)];
  if(!confirm('¿Respaldar la partida actual e iniciar una nueva?'))return;
  backup();newInstitution(...args);configureFoundation();$('box').close();openPage(0);
 }catch(e){s=old;$('error').textContent=e.message}
}
function competitors(){
 const d=s.desk;
 return bankList.slice(0,6).map((bank,i)=>{
  const target=reference('dr',2)+[.45,.25,-.35,.1,-.2,0][i];
  const prior=d.offers?.[i]??target;
  return round2(clamp(prior*.5+target*.35+s.dr[2]*.15,0,25));
 });
}
function strategyGrowth(){
 const d=s.desk;
 const model=[0,s.tech*.001,(d.advisers||0)*.002,s.alliances.length*.002][d.kind||0];
 let growth=Math.min(.02,model)+(d.advisers||0)*.0005;
 if(d.compete){
  d.offers=competitors();
  const offers=d.offers.filter((_,i)=>!isEmployer(i)&&!integrated(i));
  if(offers.length)growth+=clamp((s.dr[2]-sum(offers)/offers.length)*.005,-.03,.03);
 }
 return growth;
}
function protectLoan(id,coverage,monthly,term){
 const x=s.loans.find(x=>x.managed&&x.folio===id);
 ensure(x&&!x.arrears&&!x.policy&&coverage>0&&coverage<=x.amount&&monthly>0&&term>0,'Revisá cobertura, prima y vigencia.');
 x.policy={coverage,monthly,term,start:s.t};
 log('Póliza de deuda · '+id);
}
function business(){
 const d=s.desk,r=s.reports[0],eligible=s.loans.filter(x=>x.managed&&!x.arrears&&!x.policy);
 return group([card('Dirección comercial',line('Institución',esc(s.name))+line('Modelo',strategies[d.kind||0])+
 (d.shares?line('Valor nominal',cash(d.paid/d.shares,2))+line('Acciones al fundar',num(d.shares)):'')+
 line('Nómina mensual adicional',cash((d.advisers||0)*18000))+
 field('Asesores · 0.05 puntos de crecimiento mensual por persona','advisers',d.advisers||0,0,40)+
 field('Presupuesto mensual operativo HNL','budget',d.budget??500000,0,1e9)+
 (r&&d.budget!==undefined?line('Último gasto menos presupuesto actual',cash(r.operating-d.budget)):'')+
 field('Meta automática de caja sobre depósitos (%) · 0 desactiva','buffer',d.auto||0,0,100)+
 empty('La meta genera una propuesta de fondeo. Dirección debe autorizar el crédito garantizado en Tesorería.')+
 select('Competencia de captación','compete',['Solo referencia general','Incluir ofertas rivales'],d.compete?1:0)+
 action('Guardar estrategia','strategy')),
 card('Tasas rivales de plazo fijo',empty('Proyección para el próximo cierre. Cada entidad ajusta su oferta según su diferencial, el mercado y tu tasa. La opción de competencia añade hasta ±3 puntos al crecimiento mensual.')+
 table(['Banco','Próxima tasa'],competitors().flatMap((v,i)=>isEmployer(i)||integrated(i)?[]:[[esc(bankList[i]),pct(v)]]))+
 line('Tu tasa',pct(s.dr[2]))+link('Gestionar captación',4))])+
 card('Seguro de deuda · intermediación',empty('La aseguradora externa cobra al titular la prima mensual y paga al banco el 10 % por intermediación. En el sexto mes de mora indemniza el saldo después de ejecutar la garantía, hasta la cobertura vigente.')+
 (eligible.length?group([select('Crédito','insured',eligible.map(x=>esc(x.name)+' · '+cash(x.amount)),0),field('Cobertura HNL','cover',eligible[0].amount,.01,1e8,.01),field('Prima HNL','premium',100,.01,1e6,.01),field('Vigencia en meses','validFor',12,1,360)])+action('Emitir póliza','insure'):link('Abrir crédito elegible',22))+
 table(['Póliza','Titular','Prima','Cobertura','Meses restantes'],s.loans.filter(x=>x.policy).map(x=>[x.folio,esc(x.name),cash(x.policy.monthly,2),cash(x.policy.coverage,2),x.policy.term]))+
 line('Comisiones acumuladas',cash(d.premium,2))+line('Indemnizaciones acumuladas',cash(d.cover,2)),'section');
}
function autoLiquidity(){
 const gap=round2(s.desk.auto*totalDeposits()/100-s.cash);
 if(hub().paused||!s.desk.auto||gap<=0)return;
 const h=hub();
 if(h.fundingProposal?.month===s.t)return;
 h.fundingProposal={month:s.t,gap,term:3,rate:s.base+9};
 log('Tesorería · Faltante proyectado '+L(gap)+' · requiere línea garantizada y firma de Dirección.');
}

function financialAnalysis(p,rate,n,flow,discount){
 const i=rate/1200,k=discount/1200;
 const pv=r=>r===0?flow*n:flow*(-Math.expm1(-n*Math.log1p(r)))/r;
 let low=-.99,high=Math.max(1,flow/p);
 for(let j=0;j<80;j++){
  const mid=(low+high)/2;
  if(pv(mid)>p)low=mid;else high=mid;
 }
 return {simple:p*i*n,compound:p*(1+i)**n,tea:100*Math.expm1(12*Math.log1p(i)),
   daily:p*rate/36000,quota:payment(p,rate,n),npv:pv(k)-p,irr:flow?100*low:null};
}
function calculateFinance(){
 const p=value('pv'),rate=value('calcRate'),n=value('periods'),flow=value('flow'),discount=value('discount');
 const a=financialAnalysis(p,rate,n,flow,discount);
 const v=num(p,2),i=num(rate/1200,7);
 $('formulaResults').innerHTML=table(['Concepto','Sustitución','Resultado'],[
  ['Interés simple',v+' × '+i+' × '+n,num(a.simple,2)],
  ['Valor futuro',v+' × (1 + '+i+') ^ '+n,num(a.compound,2)],
  ['Interés diario',v+' × '+rate+' % / 360',num(a.daily,2)],
  ['Tasa efectiva anual','(1 + '+i+') ^ 12 − 1',pct(a.tea)],
  ['Cuota nivelada',rate?v+' × '+i+' / (1 − (1 + '+i+') ^ −'+n+')':v+' / '+n,num(a.quota,2)],
  ['VAN',n+' cobros de '+num(flow,2)+' descontados al '+discount+' % nominal anual menos '+v,num(a.npv,2)],
  ['TIR mensual','Tasa que iguala el valor de los cobros a '+v,a.irr===null?'Sin cobros':pct(a.irr)]
 ])+empty(a.npv>0?'Los cobros superan la inversión a la tasa exigida.':a.npv<0?'Los cobros no cubren la inversión descontada.':'El proyecto está en equilibrio.');
}
function statements(n){
 const period=s.reports.slice(0,n);
 if(!period.length)return empty('El primer informe se genera al cerrar el mes.');
 const h=s.history,start=h.at(-1-period.length),end=h.at(-1);
 const total=k=>sum(period.map(r=>r[k]||0));
 const net=total('net'),div=total('div'),change=end[0]-start[0],delta=i=>end[i]-start[i];
 return line('Cierres incluidos',period.length+' · '+period.at(-1).date+' – '+period[0].date)+
 group([card('Resultados',line('Ingresos financieros',cash(total('interest'),2))+line('Gastos financieros',cash(total('paid'),2))+
 line('Comisiones',cash(total('fees'),2))+line('De ellas, fideicomiso',cash(total('trustFee'),2))+
 line('Pérdidas netas',cash(total('loss'),2))+line('Resultado neto',cash(net,2))),
 card('Cambios en patrimonio',line('Apertura',cash(start[0],2))+line('Resultado neto',cash(net,2))+line('Dividendos',cash(-div,2))+
 line('Aportes y otros cambios',cash(change-net+div,2))+line('Cierre',cash(end[0],2))),
 card('Variaciones de saldos',line('Caja',cash(delta(4),2))+line('Cartera bruta',cash(delta(3),2))+line('Depósitos',cash(delta(2),2))+
 line('Activos netos',cash(delta(1),2))+line('Pasivos',cash(delta(1)-change,2)))],'trio');
}
function analytics(){
 return card('Cierres acumulados',empty('Los 24 puntos anteriores al mandato son históricos sintéticos. Los estados siguientes incluyen únicamente meses jugados.')+'<div class="row">'+[1,3,6,12,24,60,240].map(n=>btn(n+' M',"$('totals').innerHTML=statements("+n+")")).join('')+
 '</div><div id="totals">'+statements(12)+'</div>'+btn('Informe JSON','exportReports()')+btn('Imprimir / PDF','window.print()'),'section')+
 card('Calculadora financiera · HNL',group([field('Inversión inicial','pv',10000,1,1e9,.01),field('Tasa nominal anual (%)','calcRate',12,0,100,.01),
 field('Meses','periods',12,1,360),field('Cobro mensual constante','flow',1000,0,1e9,.01),field('Descuento nominal anual (%)','discount',10,0,100,.01)],'trio')+
 btn('Calcular','try{calculateFinance()}catch(e){notify(e.message)}','primary')+'<div id="formulaResults"></div>'+empty('Base 30/360, tasa mensual nominal dividida entre doce. Los importes se presentan con dos decimales. La calculadora no modifica el banco.'),'section');
}
function exportReports(){
 fileOut(new Blob([JSON.stringify({bank:s.name,currency:'HNL',reports:s.reports,history:s.history},null,2)],{type:'application/json'}),'Estados-Valle.json');
}

function validDesk(o){
 if(!o.book&&!o.desk)return !o.loans?.some(x=>x?.managed);
 if(!Array.isArray(o.retail?.accounts)||!o.retail.accounts.every(a=>Number.isSafeInteger(a.id)))return false;
 const b=o.book,d=o.desk,integer=Number.isSafeInteger;
 const lines=a=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>(Object.hasOwn(ledgerNames,k)||/^D\d+$/.test(k))&&integer(a[k]))&&sum(Object.values(a))===0;
 if(!b||!d||(d.marketSeed!==undefined&&!integer(d.marketSeed))||!lines(b.open)||!lines(b.bal)||!integer(b.seq)||!Array.isArray(b.rows)||b.rows.length>1000||
 !Array.isArray(b.pending)||b.pending.length!==3||!b.pending.every(Number.isFinite)||!Array.isArray(d.operations)||!Array.isArray(d.losses)||
 !integer(d.scenario)||!scenarios[d.scenario]||!Number.isFinite(d.usd)||d.usd<0||!integer(d.months)||d.months<0||!integer(d.hour)||d.hour<0||d.hour>23)return false;
 // Comprobar los auxiliares importados sin sustituir la partida activa.
 const previous=s;
 try{
  s=o;
  if(!Object.entries(auxiliaries()).every(([k,v])=>v===(b.bal[k]||0))||
    b.pending.some((v,i)=>v!==[s.extra,s.expense,s.carry][i]))return false;
 }finally{s=previous}
 const total={...b.open};
 for(const [i,r] of b.rows.entries()){
  if(!r||!integer(r.id)||r.id!==b.seq-i||!lines(r.lines)||typeof r.label!=='string'||!integer(r.day)||!integer(r.t))return false;
  for(const [k,v] of Object.entries(r.lines))total[k]=(total[k]||0)+v;
 }
 if(![d.premium,d.cover,d.auto].every(v=>Number.isFinite(v)&&v>=0)||d.auto>100||
  (d.kind!==undefined&&(!integer(d.kind)||!strategies[d.kind]))||
  (d.seed!==undefined&&(!integer(d.seed)||d.seed<0||d.seed>4294967295))||
  (d.offers!==undefined&&(!Array.isArray(d.offers)||d.offers.length!==6||!d.offers.every(Number.isFinite)))||
  (d.advisers!==undefined&&(!integer(d.advisers)||d.advisers<0||d.advisers>40)))return false;
 if(!Array.isArray(o.loans)||o.loans.some(x=>x?.managed&&(!integer(x.folio)||!integer(x.grace)||!integer(x.arrears)||
  ![x.provision,x.pledge,x.spread].every(Number.isFinite)||x.provision<0||x.provision>x.amount||
  (x.policy&&(!integer(x.policy.term)||x.policy.term<1||![x.policy.monthly,x.policy.coverage].every(v=>Number.isFinite(v)&&v>0))))))return false;
 return [...Object.keys(total),...Object.keys(b.bal)].every(k=>total[k]===b.bal[k])&&
 d.operations.every(a=>a&&(a.id===undefined||integer(a.id))&&integer(a.kind)&&rails[a.kind]&&integer(a.from)&&(a.to===null||integer(a.to))&&Number.isFinite(a.v)&&Number.isFinite(a.fee)&&integer(a.day)&&integer(a.t))&&
 d.losses.every(a=>a&&typeof a.name==='string'&&integer(a.folio)&&Number.isFinite(a.balance)&&a.balance>=0);
}
nav.push(['Control','Contabilidad','file'],['','Pagos y divisas','card'],['','Cartera y mora','bank'],['','Pruebas de estrés','trend'],['','Tiempo y partidas','calendar'],['','Estrategia y seguros','bank'],['','Análisis financiero','trend']);
