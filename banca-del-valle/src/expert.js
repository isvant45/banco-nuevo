// Dirección. Todas las fechas de la proyección son desplazamientos desde el cierre actual.
const climates=[
 {name:'Base',run:0,miss:0,renew:1,use:0,cut:2},
 {name:'Propio',run:.08,miss:.12,renew:.5,use:.08,cut:4},
 {name:'Mercado',run:.05,miss:.08,renew:.7,use:.05,cut:6},
 {name:'Combinado',run:.15,miss:.25,renew:.25,use:.15,cut:9}
];
const expert=()=>s.valle?.expert;
const maturity=x=>x.dueDay??(Number.isInteger(x.term)?serialDay(s.t+x.term,1):null);
const pendingALCO=()=>expert()?.orders.filter(o=>o.status==='Pendiente')||[];
function startExpert(){
 lastAdvance=0;
 return hub().expert??={mode:1,pause:1,limit:0,hard:0,orders:[],cases:{},groups:[],history:[],weeks:[],start:dayNo(),anchor:s.dr.slice(),priorNet:s.reports[0]?.net||0,quarter:[]};
}
function entities(){
 return [{name:s.name},...(hub().mergers||[]),...hub().subs];
}
function liquidityPlan(currency=0,profile=0,entity=0){
 const h=hub(),p=climates[profile],now=dayNo(),unit=entities()[entity];
 const flows=[],notes=new Set(),close=k=>serialDay(s.t+k,1);
 const opening=entity?(currency?unit.wallet?.[currency]:unit.available):currency?fxPosition(currency)-(h.money[currency].floor||0):s.cash-round2(totalDeposits()*simReg().reserve/100);
 const spot=h.money[currency].spot;
 function add(date,v,ref,reason='',cc=0){
  if(cc!==currency||!v)return;
  if(!Number.isFinite(date)||!Number.isFinite(v)){notes.add(ref+' · estimado, sin calendario suficiente');return}
  const d=Math.max(1,date-now);
  if(d<=90&&cents(v))flows.push({d,v:cents(v),ref,reason});
 }
 if(entity){
  notes.add('Entidad separada. Deuda, depósitos y cartera agregados sin vencimientos verificables. Estimación parcial.');
  for(const x of unit.flows||[])add(x.due,x.amount,x.ref,'',x.currency);
 }else{
  if(!currency){
   add(now+1,-h.unsettled,'Obligaciones vencidas');
   for(const m of h.merchants)for(const lot of m.pending)if(lot.receivable)add(lot.due,lot.receivable,'POS #'+lot.lot,'Conciliación de red');
  }
  for(const o of h.orders)if(!o.to&&['En procesamiento','Pendiente'].includes(o.state))
   add(o.due,-o.amount,o.reference,o.held?'':'Pendiente de autorización');
  const fixed=(x,sign,i)=>{
   const cc=x.currency||0,ref=(x.name||'Contrato')+' #'+(x.id??(i+1)),due=maturity(x);
   if(!Number.isFinite(due)||(!x.dueDay&&x.term<=0)){notes.add(ref+' · estimado sin vencimiento');return}
   add(due,sign*(x.qty??x.amount),ref,'',cc);
   if(x.interest)add(due,sign*x.interest,ref+' · interés','',cc);
   for(let k=1;k<=4&&close(k)<=due;k++)add(close(k),sign*x.amount*x.rate/1200,ref+' · interés','',cc);
  };
  s.debts.forEach((x,i)=>fixed(x,-1,i));
  s.bonds.forEach((x,i)=>{if(!x.sale)fixed(x,1,i)});
  for(const x of h.instruments){
   const cc=0,gross=paperValue(x,x.due),tax=round2(Math.max(0,gross-x.principal)*(x.borrow?0:x.tax/100));
   const v=(x.borrow?-gross:gross)-tax;
   if(x.currency)notes.add('Los títulos indexados liquidan en HNL al cambio simulado.');
   add(x.due,v,'Título #'+x.id,'',cc);
   if(x.renew&&v>0)add(x.due,-v*p.renew,'Título #'+x.id,'Renovación',cc);
  }
  const termIds=new Set();
  for(const x of h.terms){
   const a=bankAccount(x.account),cc=a.conditions?.currency||0,v=(a.balance+x.interest)/h.money[cc].spot;
   termIds.add(a.id);
   add(x.until,-v,'Plazo #'+a.id,'',cc);
   if(a.conditions?.renew||a.pledged)add(x.until,v*(a.pledged?1:p.renew),'Plazo #'+a.id,'Renovación',cc);
  }
  let demand=currency?0:sum(s.dep);
  for(const a of s.retail.accounts)if(!termIds.has(a.id)&&(a.conditions?.currency||0)===currency)demand+=Math.max(0,a.balance-(a.reserved||0))/spot;
  if(!currency&&sum(s.dep))notes.add('Depósitos agregados estimados, sin vencimientos individuales. No se supone captación nueva.');
  for(let d=1;d<=5;d++)add(now+d,-demand*p.run/5,'Depósitos a la vista','Retiro',currency);
  if(!currency){
   for(const q of h.queue)if(q.state==='Autorizada'&&q.expiry>=now&&!q.destination){
    add(Math.max(now+1,(expert()?.freeze||0)+1)<=q.expiry?Math.max(now+1,(expert()?.freeze||0)+1):now+91,
      -q.amount*p.use,'Solicitud #'+q.id,'Uso esperado de crédito autorizado');
   }
   const unused=totalOf(s.plastic.accounts,x=>x.cancelled||x.blocked?0:Math.max(0,x.limit-x.balance));
   add(now+3,-unused*p.use,'Cupos disponibles','Uso de líneas');
   for(let k=1;k<=4;k++)add(close(k),-sum(s.dep.map((v,i)=>v*s.dr[i]/1200)),'Depósitos agregados','Interés a tasa actual');
  }
  for(const [i,a] of s.loans.entries()){
   if(currency)continue;
   if(a.currency)notes.add('Los créditos indexados se cobran en HNL, estimados al tipo actual.');
   const ref='CR-'+(a.folio??('grupo '+(i+1))),x={...a};
   if(!x.dueDay&&(!Number.isInteger(x.term)||x.term<=0||!Number.isFinite(x.rate))){notes.add(ref+' · estimado sin vencimiento');continue}
   if(x.seed&&!x.dueDay)notes.add('Cartera heredada estimada con plazos registrados.');
   const missed=x.arrears||x.daysLate?1:Math.max(p.miss,x.vintage?.pd/12||0);
   function receipt(day,v){
    add(day,v/spot,ref,'',currency);
    add(day,-v*missed/spot,ref,x.arrears?'Mora · cobro excluido':'Riesgo de impago',currency);
   }
   if(x.dueDay){receipt(x.dueDay,x.amount);continue}
   for(let k=x.serviced===s.t?2:1;k<=4&&x.term>0&&close(k)<=now+90;k++){
    const q=x.managed?installment(x):{principal:x.amount/x.term,interest:x.amount*x.rate/1200};
    receipt(close(k),q.principal+q.interest+(q.fee||0)+(q.insurance||0)+(q.tax||0));
    x.amount=round2(x.amount-q.principal+(q.accrued||0));x.term--;if(x.grace)x.grace--;
   }
  }
  for(const q of h.quotes||[]){
   if(q.status==='Compromiso vigente'&&q.until>=now)add(q.until,-q.amount*p.use,'Carta #'+q.id,'Utilización contingente',1);
   if(q.status==='Aceptada'&&q.until>=now){
    if([0,1,5,9].includes(q.kind))add(q.due,q.amount,'Fondeo #'+q.id,'Sujeto a liquidación');
    if(q.kind===6||q.kind===4)add(q.due,-q.amount*q.price,'Compra #'+q.id);
    if(q.kind===2){add(q.due,-q.price*q.amount,'Cambio #'+q.id);add(q.due,q.amount,'Cambio #'+q.id,'',1)}
   }
  }
  for(const o of pendingALCO()){
   if(o.kind==='fx'){
    if(s.fx>o.cap||s.cash<o.price){notes.add(o.ref+' · falta caja o precio fuera del límite');continue}
    add(o.due,o.amount,o.ref,'',1);add(o.due,-o.price,o.ref,'Límite de cambio y coste');
   }else if(o.kind==='sale'){
    add(o.due,o.amount,o.ref);add(o.due,-o.cost,o.ref,'Descuento firmado');
   }
  }
 }
 flows.sort((a,b)=>a.d-b.d);
 let cash=cents(opening??0),min=cash,low=0,gap=0;
 const days=[],weeks=[];
 for(let d=1,j=0;d<=90;d++){
  let plus=0,minus=0;
  while(flows[j]?.d===d){const {v}=flows[j++];if(v>0)plus+=v;else minus-=v}
  cash+=plus-minus;
  if(cash<min){min=cash;low=d}
  if(cash<0&&!gap)gap=d;
  days.push({d,plus:plus/100,minus:minus/100,cash:cash/100,min:min/100,low});
 }
 for(let i=30;i<90;i+=7){
  const a=days.slice(i,i+7);
  weeks.push({d:a.at(-1).d,plus:totalOf(a,x=>x.plus),minus:totalOf(a,x=>x.minus),cash:a.at(-1).cash,min:Math.min(...a.map(x=>x.cash))});
 }
 return {opening,flows,notes:[...notes],days,weeks,min:min/100,low,gap,end30:days[29].cash,min30:days[29].min};
}

function expertCase(late=false){
 newInstitution('Banco del Río · Comité ALCO','Dirección',8e6,100000,100,0,0,2027);
 s.bonds.push({name:'Tesoro',amount:6e6,term:12,rate:0});
 s.debts.push({id:501,name:'Pagaré',amount:12e6,term:late?12:1,dueDay:dayNo()+(late?360:5),rate:0});
 s.loans.push({folio:++s.serial,name:'Cobro certificado',amount:6e6,type:0,score:800,seed:true,term:1,rate:0,dueDay:dayNo()+10});
 s.history=Array.from({length:24},()=>point());delete s.book;initDesk();
 startExpert();
}
function expertCharter(id=s.career.employer){
 const kind=jobType(id);
 return {kind,limit:({Banco:.25,Financiera:.2,Cooperativa:.15,Microfinanciera:.12})[kind],service:kind==='Cooperativa'?56:kind==='Banco'?48:45};
}
function lineRoom(term=3){
 const share=expertCharter().limit*(expert()?.hard?.8:1);
 return Math.max(0,Math.floor(100*Math.min(coreMaxHNL(),freeSecurity(term)*.75,capital()*share-totalOf(s.debts,x=>x.emergency?x.amount:0)))/100);
}
function saleEligible(x,delay){
 return x&&!x.sale&&['Estado','Tesoro'].includes(x.name)&&x.amount>0&&x.amount<=coreMaxHNL()&&
  maturity(x)>dayNo()+delay&&freeSecurity(1)>=x.amount&&
  !s.debts.some(a=>a.collateral)&&!hub().instruments.some(a=>a.kind===18);
}
function rivalRate(){
 const rivals=hub().rivals.filter(x=>x.status==='Activo'&&!integrated(x.id)&&!isEmployer(x.id));
 return totalOf(rivals,x=>x.rate*x.deposits)/Math.max(1,totalOf(rivals,x=>x.deposits));
}
function demandSignal(i,rate=s.dr[i]){
 const spread=rate-rivalRate()+[3,1.5,0][i];
 return clamp(spread*[.004,.009,.016][i]+(quality()-60)*.00015+(s.trust-65)*.0001-(s.fee-65)*.00012,-.065,.055);
}
function marketingQuote(){
 const rate=round2(Math.min(25,s.dr[2]+.5)),flow=round2(s.dep[2]*(demandSignal(2,rate)-demandSignal(2)));
 const cost=round2(s.dep[2]*(rate-s.dr[2])/1200);
 return {rate,flow,cost,margin:round2(flow*(s.lr[0]-rate)/1200-cost)};
}
function optionsALCO(delay=2,profile=0){
 const e=expert(),list=[],b=s.bonds.findIndex(x=>saleEligible(x,delay)),room=lineRoom(),plan=liquidityPlan(0,profile);
 const index=e?.orders.length||0;
 function offer(kind,title,amount,cost,due=dayNo(),data={}){
  list.push({kind,title,amount,cost,due,delay,profile,ref:'AL-'+dayNo()+'-'+index+'-'+kind,...data});
 }
 if(b>=0){
  const v=s.bonds[b].amount;
  offer('sale','Vender '+s.bonds[b].name+' · T+'+delay,v,round2(v*climates[profile].cut/100),dayNo()+delay,{b});
 }
 if(room>0){
  const v=Math.min(room,Math.max(10000,-plan.min30));
  offer('draw','Línea garantizada · 3 meses',v,round2(v*(s.base+9)*3/1200));
 }
 if(!(e?.freeze>=dayNo()))offer('freeze','Pausar créditos · 7 días',0,0);
 if(list.length<3&&s.dr[2]<25){
  const m=marketingQuote();
  offer('price','Captación a '+pct(m.rate),m.flow,m.cost,dayNo(),{rate:m.rate});
 }
 if(list.length<2&&s.dr[0]<25){
  const rate=round2(Math.min(25,s.dr[0]+.25));
  offer('sight','Ahorro a '+pct(rate),round2(s.dep[0]*(demandSignal(0,rate)-demandSignal(0))),round2(s.dep[0]*(rate-s.dr[0])/1200),dayNo(),{rate});
 }
 return list;
}
function fxOffer(amount,delay){
 const cap=round2(s.fx*1.01),cost=round2(amount*cap*.002);
 return {ref:'FX-'+dayNo()+'-'+expert().orders.length,kind:'fx',title:'Compra USD',delay,due:dayNo()+delay,amount,cap,cost,price:round2(amount*cap+cost)};
}
function authorizeALCO(order,actor){
 const e=expert();
 ensure(e&&['Dirección','CFO'].includes(actor),'Falta autorización');
 if(e.orders.some(x=>x.ref===order.ref))return false;
 const o=order.kind==='fx'?fxOffer(order.amount,order.delay):optionsALCO(order.delay,order.profile).find(x=>x.kind===order.kind);
 ensure(o&&JSON.stringify(order)===JSON.stringify(o)&&Number.isInteger(o.delay)&&o.delay>=1&&o.delay<=30,'Cotización vencida o activo comprometido');
 if(actor==='CFO')ensure(o.kind==='draw'&&e.mode===2&&!hub().paused&&o.amount<=e.limit&&!e.orders.some(a=>a.actor==='CFO'&&a.signed>dayNo()-7),'Fuera de facultades del CFO');
 post('Previo al comité');
 o.actor=actor;o.month=s.t;o.signed=dayNo();o.status='Pendiente';
 if(o.kind==='sale'){
  assertCoreLimit(o.amount);s.bonds[o.b].sale=o.ref;
 }else if(o.kind==='fx'){
  assertCoreLimit(o.price);
  ensure(o.amount>0&&o.amount<=200e6&&cents(o.amount)/100===o.amount&&s.cash-totalOf(pendingALCO(),x=>x.price||0)>=o.price,'Cupo de cambio insuficiente');
 }else{
  if(o.kind==='draw'){
   ensure(o.amount<=lineRoom(),'Excede el mandato');
   emergencyDraw(o.amount,3,'Dirección');e.lastDraw=dayNo();o.debt=s.debts.at(-1).id;
  }else if(o.kind==='freeze')e.freeze=dayNo()+6;
  else{const i=o.kind==='sight'?0:2;s.dr[i]=o.rate;s.gaps.dr[i]=round2(o.rate-reference('dr',i));e.rateActor=actor}
  o.status='Ejecutada';
 }
 e.orders.push(o);
 if(e.stop&&!liquidityPlan().gap&&!liquidityPlan(1).gap)e.stop='';
 ensure(reconciled(),'El comité no concilia');
 return true;
}
function settleExpert(today){
 const e=expert();
 for(const o of pendingALCO().filter(x=>x.due<=today)){
  e.processing=o.ref;
  if(o.kind==='sale'){
   const b=s.bonds.find(x=>x.sale===o.ref);
   ensure(b&&b.amount===o.amount&&['Tesoro','Estado'].includes(b.name)&&maturity(b)>today&&o.cost===round2(b.amount*climates[o.profile].cut/100),'Bono inelegible');
   assertCoreLimit(b.amount);
   const net=round2(b.amount-o.cost);
   s.bonds.splice(s.bonds.indexOf(b),1);s.expense+=o.cost;s.cash+=net;
   voucher('Venta liquidada',o.ref,{cash:net,bonds:-b.amount,expense:o.cost});
  }else{
   if(s.fx>o.cap||s.cash<o.price){o.status='Vencida sin ejecución';continue}
   assertCoreLimit(o.price);tradeFX(true,o.amount);spend(o.cost);post('Conversión '+o.ref);
  }
  o.status='Liquidada';o.settled=today;
 }
 for(const x of s.loans.filter(x=>x.dueDay<=today)){
  e.processing='CR-'+x.folio;s.cash+=x.amount;s.loans.splice(s.loans.indexOf(x),1);
  voucher('Cobro certificado',e.processing,{cash:x.amount,loans:-x.amount});
 }
 for(const x of s.debts.filter(x=>x.dueDay<=today)){
  e.processing='Deuda #'+x.id;
  if(x.qty){payUSDNote(x);continue}
  if(x.amount>s.cash){x.overdue=true;continue}
  s.cash-=x.amount;s.debts.splice(s.debts.indexOf(x),1);
  voucher('Pago al vencimiento',e.processing,{cash:-x.amount,debt:x.amount});
 }
 e.processing='';
}
function compareALCO(profile=0,delay=2){
 return [null,...optionsALCO(delay,profile)].map(o=>inPreview(()=>{
  if(o)authorizeALCO(o,'Dirección');
  const plan=liquidityPlan(0,profile),cost=totalOf(pendingALCO(),x=>x.cost);
  return {o,plan,capital:capital()-cost,free:freeSecurity(1),pending:debt()+(hub().unsettled||0)+totalOf(hub().orders,x=>x.held||0)};
 }));
}
function curveShock(bp){
 const delta=bp/10000,plan=liquidityPlan(),curve=s.base/100;
 const pv=r=>totalOf(plan.flows,x=>x.v/100/(1+r)**(x.d/360));
 const sensitive=totalOf(s.loans,x=>!x.currency&&(x.variable||x.pricing?.mode===2)?x.amount*Math.min(12,x.term)/12:0)-sum(s.dep)*.6;
 return {bp,nii:round2(delta*sensitive),eve:round2(pv(curve+delta)-pv(curve))};
}

function recordVintage(x,q,c){
 const e=expert();
 if(!e||!x.folio)return;
 const policy=q?.rule?hub().policies.find(a=>a.id===q.rule):null;
 const cfg=hub().settings['weights'+q?.kind]||{};
 const pd=q?.model?.pd??(q?clamp((cfg.scale??1)*.008*Math.exp((88-x.score)/15),.001,.99):clamp(12*riskOf(x),0,.99));
 const version=JSON.stringify([q?q.model?.weights||cfg.weights||riskDefaults:x.scale||850,q?.model?.scale??cfg.scale??1,policy||s.agents]);
 const id=(e.versions??=[]).indexOf(version);
 const vintage={month:s.t,product:q?catalogues.loans[q.kind]:products[x.type]||'Educativo',segment:c?catalogues.segments[c.segment]:'General',sector:c?.sector,
  score:x.score,pd,term:x.term,version:id<0?e.versions.push(version):id+1,policyVersion:q?.policyVersion,principal:x.amount};
 x.vintage=vintage;
 e.cases[x.folio]={...vintage,loss:0,recovered:0,interest:0,late:false};
}
function vintageMove(folio,key,value){
 const a=expert()?.cases[folio];
 if(a)a[key]=round2(a[key]+value);
}
function vintageClose(){
 const e=expert(),book=new Map(s.loans.map(x=>[String(x.folio),x])),groups=new Map();
 for(const [id,c] of Object.entries(e.cases)){
  const x=book.get(id),age=s.t-c.month;
  const key=[c.month,c.product,c.segment,c.version].join('|');
  if(!groups.has(key))groups.set(key,{month:c.month,product:c.product,segment:c.segment,version:c.version,age,n:0,pd:0,expected:0,late:0,balance:0,principal:0,interest:0,loss:0,recovered:0,d30:0,d60:0,d90:0});
  const g=groups.get(key);
  g.n++;g.expected+=1-(1-c.pd/12)**Math.min(age,c.term||age);g.balance+=x?.amount||0;
  for(const k of ['principal','pd','interest','loss','recovered'])g[k]+=c[k];
  for(const d of [30,60,90])if(x?.daysLate>=d)g['d'+d]+=x.amount;
  if(x?.daysLate>=30||c.loss)c.late=true;
  if(c.late)g.late++;
 }
 e.groups.unshift(...groups.values());
 if(e.groups.length>1200)archive('cohortes',s.t,e.groups.splice(1200));
}
function mandateScore(){
 const r=s.reports.slice(0,3),net=totalOf(r,x=>x.net),loss=totalOf(r,x=>Math.max(0,x.loss));
 const el=totalOf(s.loans,x=>x.vintage?x.amount*x.vintage.pd*.25:0);
 const min=liquidityPlan().min30;
 const metrics=[['Resultado menos riesgo estimado > 0',L(net-el),net>el],['Caja mínima 30 días ≥ 0',L(min),min>=0],
 ['Deterioro trimestral ≤ 2 % cartera',L(loss),loss<=credit()*.02],['Servicio ≥ '+expertCharter().service,pct(quality()),quality()>=expertCharter().service],
 ['Solvencia y liquidez reglamentarias, sin vencidos',pct(ratio())+' / '+pct(liquidity()),ratio()>=simReg().solvency&&liquidity()>=simReg().liquidity&&!hub().unsettled&&!s.debts.some(x=>x.overdue)]];
 return {metrics,score:20*metrics.filter(x=>x[2]).length};
}
function expertMonth(){
 const e=expert();if(!e)return;
 vintageClose();
 const r=s.reports[0],base=e.priorNet,market=-sum(s.dep)*(rivalRate()-(e.market??rivalRate()))/1200;
 const price=-sum(s.dep.map((v,i)=>v*(s.dr[i]-e.anchor[i])/1200));
 let player=0,delegated=0,carry=0;
 if(e.rateActor)player+=price;else carry+=price;
 for(const o of e.orders){
  const cost=o.kind==='draw'&&s.t>o.month&&s.t-o.month<=3?o.cost/3:o.settled&&o.settled>serialDay(s.t-1,1)&&o.settled<=dayNo()?o.cost:0;
  if(!cost)continue;
  if(o.month<s.t-1)carry-=cost;
  else if(o.actor==='CFO')delegated-=cost;
  else player-=cost;
 }
 for(const q of hub().quotes||[])if(q.status==='Liquidada'&&q.settledDay&&[0,1,9].includes(q.kind)){
  const age=s.t-1-q.fundedMonth;
  if(age<0||age>=q.days)continue;
  const interest=q.amount*q.rate/1200;
  if(age)carry-=interest;else if(q.actor==='CFO')delegated-=interest;else player-=interest;
 }
 e.quarter.push({base,market,player,delegated,carry,net:r.net});
 e.market=rivalRate();e.priorNet=r.net;e.anchor=s.dr.slice();delete e.rateActor;
 if(s.t%3===0){
  const a={t:s.t,n:e.quarter.length,...mandateScore(),evidence:s.career.last,trust:s.trust,strikes:s.strikes};
  for(const k of ['base','market','player','delegated','carry','net'])a[k]=round2(totalOf(e.quarter,x=>x[k]));
  a.residual=round2(a.net-a.base-a.market-a.player-a.delegated-a.carry);
  e.history.unshift(a);e.quarter=[];
  if(e.history.length>80)archive('dirección',s.t,e.history.pop());
 }
}
function guardCredit(){
 ensure(!(expert()?.freeze>=dayNo()),'Desembolsos pausados por ALCO');
}
function preflight(){
 const e=expert(),now=dayNo(),weekly=(now-e.start)%7===0;
 const plan=liquidityPlan(),usd=s.debts.some(x=>x.qty)||hub().terms.some(x=>bankAccount(x.account).conditions?.currency===1)?liquidityPlan(1):null;
 const critical=plan.gap&&plan.gap<=7?now+plan.gap:0;
 const fxGap=usd?.gap&&usd.gap<=7?now+usd.gap:0;
 const commitment=(hub().quotes||[]).find(q=>['Aceptada','Compromiso vigente'].includes(q.status)&&q.until>=now&&Math.max(now,q.status==='Aceptada'?q.due:q.until)<=now+1);
 const reason=commitment?'Liquidación #'+commitment.id:fxGap?'Faltante USD '+when(fxGap):critical?'Faltante '+when(critical):weekly?'Comité semanal '+when(now):'';
 if(reason&&e.weeks[0]?.reason!==reason){
  e.weeks.unshift({reason,now,min:plan.min30,actions:optionsALCO().map(x=>x.title)});
  e.weeks.length=Math.min(26,e.weeks.length);
 }
 if(e.mode===2&&!hub().paused){
  if(critical&&e.limit>0&&e.lastDraw!==now){
   const o=optionsALCO().find(x=>x.kind==='draw');
   if(o&&o.amount<=e.limit&&!e.orders.some(a=>a.actor==='CFO'&&a.signed>now-7))authorizeALCO(o,'CFO');
  }
  if(hub().coreDesk?.enabled.includes(1))runCoreRole(1,now,2);
  if(hub().coreDesk?.enabled.includes(2))runCoreRole(2,now,1);
  post('Conciliación COO');ensure(reconciled(),'COO · revisar diario');
 }
 e.stop=e.pause&&reason&&(critical||fxGap||commitment||e.pause===2)&&e.ack!==reason?reason:'';
 return !e.stop;
}
let lastAdvance=0;
function walkExpert(days){
 const from=dayNo();
 while(days-->0&&!s.ended){
  let ref='Comité';
  try{
   const proceed=expert().mode===2?rollbackScope(()=>preflight()):preflight();
   if(!proceed||hub().unsettled){pauseClock();break}
   rollbackScope(()=>{
    const e=expert();
    try{
     ref='Día '+dayNo();
     walkDay();
     ensure(reconciled(),'Diario descuadrado');
     e.confirmed=dayNo();delete e.error;
    }catch(err){ref=e.processing||ref;throw err}
   });
  }catch(err){
   expert().error=ref+' · '+err.message;pauseClock();break;
  }
 }
 lastAdvance=dayNo()-from;
}

// Pagaré en unidades originales. La contrapartida del principal son USD, nunca caja HNL.
function issueUSD(qty,days){
 const ticket=fxTicket(qty,s.fx),amount=ticket.value;
 assertCoreLimit(amount);
 ensure(expert()&&qty>0&&qty<=CORE_USD_LIMIT&&Number.isInteger(days)&&days>=1&&days<=90&&debt()+amount<=capital()*3,'Excede el cupo de deuda');
 const id=idNext(),rate=s.base+4,interest=round2(qty*rate*days/36000);
 s.desk.usd=round2(s.desk.usd+qty);
 s.debts.push({id,name:'Pagaré USD',amount,rate:0,apr:rate,term:Math.ceil(days/30),currency:1,qty,interest,dueDay:dayNo()+days});
 post('Pagaré USD #'+id);
}
function payUSDNote(x){
 const qty=round2(x.qty+x.interest);
 if(usdPosition()-qty<hub().money[1].floor){x.overdue=true;return}
 const other=hub().money[1];
 s.carry+=other.qty*(s.fx-other.spot);
 s.desk.usd=round2(usdPosition()-qty);other.qty=0;
 s.carry+=x.amount-round2(x.qty*s.fx);
 s.expense+=round2(x.interest*s.fx);
 s.debts.splice(s.debts.indexOf(x),1);
 post('Pago en USD #'+x.id);
}

// Las partidas anteriores no tienen esta sección. No se sintetizan mandatos al importarlas.
function validExpert(state){
 const e=state.valle?.expert;
 if(e===undefined)return true;
 if(!e||![0,1,2].includes(e.mode)||![0,1,2].includes(e.pause)||![0,1].includes(e.hard)||
  !Number.isFinite(e.limit)||e.limit<0||!Number.isSafeInteger(e.start)||!e.cases||
  !['orders','weeks','groups','quarter','anchor','history'].every(k=>Array.isArray(e[k])))return false;
 if(new Set(e.orders.map(o=>o.ref)).size!==e.orders.length)return false;
 for(const o of e.orders){
  if(!['Dirección','CFO'].includes(o.actor)||!['draw','freeze','sale','fx','price','sight'].includes(o.kind)||
    !['Ejecutada','Liquidada','Pendiente','Vencida sin ejecución'].includes(o.status)||
    typeof o.ref!=='string'||!Number.isSafeInteger(o.due)||!Number.isSafeInteger(o.signed)||o.due<o.signed||
    !Number.isFinite(o.amount)||!Number.isFinite(o.cost)||o.cost<0)return false;
  if(o.status!=='Pendiente')continue;
  if(o.due-o.signed!==o.delay||o.delay<1||o.delay>30||o.amount<=0)return false;
  if(o.kind==='sale'){
   const matches=state.bonds.filter(x=>x.sale===o.ref);
   if(matches.length!==1||matches[0].amount!==o.amount||o.cost!==round2(o.amount*climates[o.profile].cut/100))return false;
  }else if(o.kind!=='fx'||!Number.isFinite(o.cap)||o.cap<=0||o.amount>CORE_USD_LIMIT||
    o.cost!==round2(o.amount*o.cap*.002)||o.price!==round2(o.amount*o.cap+o.cost))return false;
 }
 return state.bonds.every(b=>!b.sale||e.orders.some(o=>o.ref===b.sale&&o.kind==='sale'&&o.status==='Pendiente'))&&
  state.debts.every(x=>!x.qty||x.currency===1&&x.qty>0&&x.qty<=CORE_USD_LIMIT&&x.interest>=0&&Number.isSafeInteger(x.dueDay));
}
