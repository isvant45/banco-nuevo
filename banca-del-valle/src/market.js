function switchCampaign(){location.href=location.pathname+(campaign?'':'?campana=1')}
const levels=['Básica','Plus','Preferente','Privada'],ranks=['Clásica','Oro','Platinum','Élite'];
const promotionRules=()=>hub().promotion||{average:10000,months:1,payroll:0,spent:0,late:0,profit:-1e6,grace:30,expiry:30,fee:0};
workflows.promotion=()=>{const p=promotionRules();form('Reglas para contratos nuevos',{
 average:amountField('Saldo promedio',p.average),months:integerField('Meses continuos',p.months,0),payroll:choice('Exigir nómina',yesNo,p.payroll),spent:amountField('Consumo liquidado',p.spent),late:integerField('Mora máxima en días',p.late,0),profit:amountField('Rentabilidad mínima',p.profit,-1e8),grace:integerField('Gracia del descenso',p.grace),expiry:integerField('Vigencia de oferta',p.expiry),fee:amountField('Coste mensual por nivel',p.fee)},x=>{hub().promotion=x})};
function eligibility(a,card=false){
 const r=a.rules||promotionRules(),list=operating(a.client),base=card?primaryOf(a.client):a;
 const late=Math.max(0,...loansFor(a.client).map(l=>l.daysLate||0));
 const checks=[[base?.lastAverage??base?.balance??0,r.average,'Saldo promedio'],[a.age,r.months,'Meses'],[+list.some(x=>x.payroll||x.conditions?.kind===23),r.payroll,'Nómina'],[card?a.spent:totalOf(s.plastic.accounts.filter(x=>x.client===a.client),x=>x.spent),r.spent,'Consumo liquidado'],[base?.profit||0,r.profit,'Rentabilidad']];
 const missing=checks.filter(([v,n])=>v<n).map(([v,n,k])=>k+' · '+num(v,2)+' / '+num(n,2));
 if(late>r.late||a.overdue)missing.push('Regularizar mora');
 if(card&&holder(a.client).income-holder(a.client).expenses<=0)missing.push('Capacidad insuficiente');
 return missing;
}
function reviewLevel(a,card=false){
 if(!a.rules||!a.client||a.proposal&&['Pendiente','Aceptada'].includes(a.proposal.state))return;
 const down=!!eligibility(a,card).length,level=(a.level||0)+(down?-1:1);
 if(level<0||level>3)return;
 a.proposal={level,state:'Pendiente',issued:dayNo(),expires:dayNo()+a.rules.expiry,notice:down?a.rules.grace:1};
}
function acceptLevel(a,card,yes){
 const o=a.proposal;
 ensure(o?.state==='Pendiente'&&o.expires>=dayNo(),'Oferta vencida');
 if(yes&&o.level>(a.level||0))ensure(!eligibility(a,card).length,'Revisá capacidad y condiciones');
 o.state=yes?'Aceptada':'Rechazada';o.effective=dayNo()+o.notice;
}
function settleProgress(today){
 for(const [list,card] of [[s.retail.accounts,false],[s.plastic.accounts,true]])for(const a of list){
  const o=a.proposal;if(!o)continue;
  if(o.state==='Pendiente'&&o.expires<today)o.state='Vencida';
  if(o.state!=='Aceptada'||today<o.effective)continue;
  if(o.level>(a.level||0)&&eligibility(a,card).length){o.state='Reevaluación';continue}
  a.level=o.level;o.state='Aplicada';(a.levelHistory??=[]).push({...o});
  if(card)a.rank=ranks[a.level];
  else{a.levelName=levels[a.level];a.conditions.fee=(a.baseFee??=a.conditions.fee)+a.rules.fee*a.level}
 }
}
function levelDialog(a,card){
 const names=card?ranks:levels,o=a.proposal,r=a.rules||promotionRules();
 const act=card?'cardLevel':'accountLevel';
 modal('Revisión de categoría',line('Tu categoría',names[a.level||0])+line('Qué te falta',eligibility(a,card).join(' · ')||'Cumple')+
 line('Fecha de revisión',when(serialDay(s.t+1,1)))+line('Nuevo coste mensual',L((o?.level??0)*r.fee))+
 line('Beneficios que cambian',card?'Bonificación de puntos por nivel · 5 %':'Retiros gratis adicionales por nivel · 1')+
 (o?line(names[o.level]+' · '+o.state,when(o.effective||o.expires)):'')+
 (o?.state==='Pendiente'?command('Aceptar',act,a.id)+command('Rechazar',act,-a.id):command('Revisar requisitos',act+'Review',a.id)));
}
for(const card of [false,true]){
 const name=card?'cardLevel':'accountLevel',get=id=>card?byId(s.plastic.accounts,Math.abs(id)):bankAccount(Math.abs(id));
 workflows[card?'cardProgress':'progress']=id=>levelDialog(get(id),card);
 workflows[name]=id=>confirmValley(id>0?'Confirmar aceptación':'Rechazar oferta',()=>acceptLevel(get(id),card,id>0));
 workflows[name+'Review']=id=>confirmValley('Evaluar condiciones',()=>{const a=get(id);a.rules??={...promotionRules()};reviewLevel(a,card);return ()=>levelDialog(a,card)});
}
function linkCard(id,p){
 const c=holder(id),a=primaryOf(id);checkPerson(c);
 ensure(a&&!a.cardId&&(s.dios||p.limit<=(c.income-c.expenses-c.externalDue)*3),'Sin cuenta libre o capacidad de pago');
 ensure(s.plastic.plans[p.plan]?.mode!==2,'Emisión pausada');
 const x={manual:true,contract:structuredClone(s.plastic.plans[p.plan]),client:id,clienteId:id,name:c.name,gross:c.income,score:Math.round(300+rating(c).score*5.5),plan:p.plan,id:++s.plastic.seq,t:s.t,reward:p.reward,level:p.plan%4,rules:{...promotionRules()}};
 s.plastic.queue.push(x);issueCard(x,p.limit);spend(x.contract.issueCost||0);a.cardId=x.id;
}
workflows.linkedCard=id=>form('Tarjeta opcional',{plan:choice('Contrato',s.plastic.plans.map(x=>x.name)),reward:choice('Recompensas',['Puntos','Cashback','Viajes']),limit:amountField('Cupo',5000,1)},p=>linkCard(id,p),empty('Cashback en supermercado 2 % y otros rubros 1 %, hasta L 500 al mes. Viajes duplica puntos en transporte. El cupo requiere capacidad.'));
function rewardPurchase(x,p,v,category){
 const before=x.points,carry=x.carryUSD;
 let cash=0;
 if(x.reward===1){
  if(x.rewardMonth!==s.t){x.rewardMonth=s.t;x.paidBack=0}
  cash=Math.min(500-x.paidBack,round2(v*(category===1?.02:.01)));x.paidBack+=cash;
 }else{
  cardPoints(x,p,v);
  const bonus=Math.min(p.cap-x.annual,Math.floor((x.points-before)*((x.reward===2&&category===2?1:0)+(x.level||0)*.05)));
  x.points+=bonus;x.annual+=bonus;
  if(x.reward===undefined)cash=round2(v*(p.cashback||0)/100);
 }
 (x.rewards??=[]).push({v,points:x.points-before,carry:x.carryUSD-carry,cash,fx:s.fx,month:s.t});
 return cash;
}
function undoReward(x,p,v){
 let left=v;
 for(const lot of [...(x.rewards||[])].reverse()){
  if(!lot.v||!left)continue;
  const used=Math.min(left,lot.v),ratio=used/lot.v,n=Math.floor(lot.points*ratio),cash=round2(lot.cash*ratio);
  ensure(n<=x.points,'Revisá puntos ya canjeados');
  x.points-=n;x.annual=Math.max(0,x.annual-n);x.carryUSD=Math.max(0,x.carryUSD-lot.carry*ratio);
  if(cash){collect(cash);if(x.rewardMonth===lot.month)x.paidBack-=cash}
  lot.carry*=1-ratio;lot.points-=n;lot.cash=round2(lot.cash-cash);lot.v=round2(lot.v-used);left=round2(left-used);
 }
 const n=Math.min(x.points,Math.floor(left/s.fx/p.usd));x.points-=n;x.annual=Math.max(0,x.annual-n);
}
const purposes=['Personal','Garantía patrimonial','Inventario estacional','Proyecto corporativo','Comercio exterior'];
function creditCeiling(c,p){
 const d=c.division||0,r=rating(c,0,p.amount,p.pledge,12,12),own=loansFor(c.id);
 const pool=hub().people.filter(x=>x.sector===c.sector||x.group&&x.group===c.group);
 const risk=totalOf(s.loans,x=>pool.some(y=>y.id===x.client)?x.amount:0);
 const terms=currentOffer(0),cash=s.cash-totalDeposits()*simReg().reserve/100-terms.processing;
 const exposure=totalOf(own,x=>x.amount);
 const groupExposure=totalOf(s.loans,x=>x.client===c.id||c.group&&pool.some(y=>y.group===c.group&&y.id===x.client)?x.amount:0);
 const delegated=hub().policies.filter(x=>activePolicy(x)&&!x.kind&&!x.currency&&(!x.segment||x.segment===c.segment+1)&&r.score>=x.low&&r.score<=x.high);
 const authority=delegated.length?Math.max(...delegated.map(x=>Math.min(x.max,x.daily-policyUsage(x)/100,x.exposure-exposure))):100000;
 const limits={Capacidad:r.cap,Producto:[500000,p.pledge*.7,p.sales*p.quality/100*(1+p.season/100),p.sales*3,p.sales][d],
 Cliente:capital()*simReg().limit/100-totalOf(own,x=>x.amount),Sector:capital()*.5-risk,
 Grupo:Math.min(terms.groupLimit,capital()*.35)-groupExposure,
 Pérdida:capital()*.005/Math.max(.001,r.pd*r.lgd),Disponibilidad:cash,Facultad:p.committee?capital()*.25:Math.min(100000,authority),General:coreMaxHNL()};
 limits.Producto=Math.min(limits.Producto,terms.maximum);
 limits.Solvencia=capital()*100/simReg().solvency-credit()-stocks()*1.5;
 limits.Endeudamiento=((c.income+c.other)*terms.dtiMax/100-r.due)/payment(1,12,12);
 if(terms.ltvMax)limits.Garantía=p.pledge*terms.ltvMax/100;
 if(p.facility===1)limits.Facturas=p.sales*p.quality/100;
 if(p.facility===2)limits.Revolvente=p.lineLimit-totalOf(own,x=>x.pricing?.flowReview?.facility===2?x.amount:0);
 if(!p.docs||c.tenure<Math.max(1,terms.tenureMin)||r.score<Math.max(40,terms.scoreMin)||c.income<terms.incomeMin||c.income<=0||r.pd*100>terms.pdMax||c.reviewRequired||c.validUntil<dayNo())limits.Documentación=0;
 const [reason,n]=Object.entries(limits).sort((a,b)=>a[1]-b[1])[0];
 return {reason,max:Math.max(0,Math.floor(n*100)/100),limits};
}
function routeCredit(c,p){
 checkPerson(c);
 const cut=creditCeiling(c,p);
 ensure((s.dios||p.amount<=cut.max)&&p.amount>0,'Contraoferta · '+L(cut.max)+' · '+cut.reason);
 if(p.facility)ensure(c.division===2,'Modalidad exclusiva de PyME');
 const q=submitLoan(c.id,{...Object.fromEntries(Object.entries(rateFields(true)).map(([k,v])=>[k,Array.isArray(v[1])?v[2]:v[1]])),amount:p.amount,rate:12,term:12,kind:0,method:0,grace:0,fullGrace:0,pledge:p.pledge,upfront:0,feePct:0,insurance:0,taxRate:0,currency:0,deferred:1,purpose:p.facility===1?'Descuento de facturas':p.facility===2?'Disposición revolvente':purposes[c.division||0],flowReview:{...p}});
 return q;
}
workflows.flowCredit=id=>form('Evaluación · '+purposes[holder(id).division||0],{...(holder(id).division===2?{facility:choice('Modalidad',['Inventario','Descuento de facturas','Disposición revolvente']),lineLimit:amountField('Límite solicitado de línea',100000,1)}:{}),amount:amountField('Solicitud HNL',20000,1),docs:choice('Documentación verificada',yesNo),pledge:amountField('Garantía',25000),sales:amountField('Ventas o flujo mensual',50000),quality:amountField('Facturas admisibles %',80,0,100),season:amountField('Variación estacional %',0,-90,100),committee:choice('Escalar al comité',yesNo)},p=>{routeCredit(holder(id),p)},empty('Tasa 12 % a 12 meses. Confirmar remite a evaluación.'),'Remitir solicitud',p=>{
 const {reason,max}=creditCeiling(holder(id),p),text='Límite · '+reason+' · '+L(max);
 return {max,text,error:!s.dios&&p.amount>max?'Contraoferta · '+text:''};
});

const quoteTypes=['Fondeo interbancario','Repo','Compra de USD','Sindicación','Subasta del Tesoro','Banco Central','Participación','Carta de crédito USD','Corresponsalía','Línea mayorista','Compra de cartera','Venta de cartera'];
function quoteParty(q){return q.kind===4?'Tesoro':q.kind===5?'Banco Central':bankList[q.bank]}
function quoteMarket(p,parent){
 const id=idNext(),r=hub().rivals.find(x=>x.id===p.bank);
 ensure(p.amount>0&&p.days>=1&&p.delay>=0&&p.expiry>p.delay,'Verificá monto y vigencia');
 assertCoreLimit(p.amount*([2,7].includes(p.kind)?s.fx:1));
 if(![4,5].includes(p.kind))ensure(!isEmployer(p.bank)&&!integrated(p.bank)&&p.bank!==6,'Contraparte no disponible');
 if(p.kind===6)ensure(canSell(p.bank)&&r&&stakeholder(p.bank).held+p.amount<=1e6&&Number.isInteger(p.amount),'No admite compra accionaria');
 const marketPrice=p.kind===6?stakeholder(p.bank).price:p.kind===2?s.fx:1;
 const price=p.kind===6?round2(marketPrice*(1+(p.adjust||0)/100)):marketPrice;
 const q={...p,marketPrice,id,version:(parent?.version||0)+1,previous:parent?.id,price,actor:p.actor||'Dirección',day:dayNo(),due:dayNo()+p.delay,until:dayNo()+p.expiry,status:parent?'Contraoferta':'Cotizada',reason:'Pendiente de firma'};
 if([0,1,9].includes(q.kind)&&(q.amount>(r?.equity||1e7)*.2||q.rate<s.base)){
  q.status='Rechazada';q.reason='Cupo de contraparte o tasa insuficiente';
 }
 if(q.kind===6&&q.adjust<-15){q.status='Rechazada';q.reason='Descuento superior al 15 %'}
 else if(q.kind===6&&q.adjust<-5){q.status='Contraoferta';q.price=round2(marketPrice*.95);q.reason='Descuento propuesto por la contraparte del 5 %'}
 if(q.kind===3&&(!r||q.amount*(100-q.share)/100>r.equity*.2)){q.status='Rechazada';q.reason='Participación superior al cupo del socio'}
 if(q.kind===5)q.rate=s.base+9;
 if(q.kind===4&&q.rate>yieldAt(1,q.days*30)){q.status='Rechazada';q.reason='Fuera de la tasa de corte'}
 if(parent){parent.status='Sustituida';parent.reason='Nueva versión #'+id}
 (hub().quotes??=[]).unshift(q);
 if(![4,5].includes(q.kind))chatLine(q.bank,q.bank,'Oferta #'+id+' · '+quoteTypes[q.kind]+' · '+q.status);
 return q;
}
function checkQuote(q){
 ensure(dayNo()<=q.until,'Oferta vencida');
 ensure([4,5].includes(q.kind)||!integrated(q.bank)&&!isEmployer(q.bank),'Contraparte incompatible');
 assertCoreLimit(q.amount*([2,7].includes(q.kind)?s.fx:q.price));
 if([0,1,9].includes(q.kind)){
  const r=hub().rivals.find(x=>x.id===q.bank);
  ensure((!r||r.status==='Activo')&&q.amount<=(r?.equity||1e7)*.2&&q.rate>=s.base&&debt()+q.amount<=capital()*3,'Precio o cupo fuera de rango');
 }
 if(q.kind===1)ensure(freeSecurity(q.days)>=Math.ceil(q.amount*100/.75)/100,'Garantía ya comprometida');
 if(q.kind===5)ensure(q.amount<=lineRoom(q.days)&&q.rate===s.base+9,'Revisá cupo o tasa');
 if(q.kind===3)ensure(hub().rivals.some(r=>r.id===q.bank&&r.status==='Activo'&&q.amount*(100-q.share)/100<=r.equity*.2),'Cupo sindicado insuficiente');
 if(q.kind===6)ensure(canSell(q.bank)&&stakeholder(q.bank).price===q.marketPrice&&remainingShares(stakeholder(q.bank))>=q.amount,'Cotización accionaria cambió');
}
function decideQuote(q,action){
 ensure(['Cotizada','Contraoferta','Condicionada'].includes(q.status),'Propuesta ya resuelta');
 if(action<2)checkQuote(q);
 if(action===0)checkMarketAuthority(q);
 q.status=['Aceptada','Condicionada','Rechazada','Retirada'][action];q.reason=q.actor+' · '+when(dayNo());
}
function settleQuote(q){
 if(q.status==='Liquidada')return false;
 ensure(q.status==='Aceptada'&&dayNo()>=q.due,'Falta firma o fecha valor');checkQuote(q);
 checkMarketAuthority(q);
 const v=q.amount,kind=q.kind;
 if([0,1,9].includes(kind)){
  const lender=hub().rivals.find(a=>a.id===q.bank);
  if(lender){ensure(lender.assets-lender.loans>=v,'Contraparte sin caja');lender.loans+=v}
  s.cash+=v;s.debts.push({name:quoteParty(q),lender:q.bank,id:q.id,amount:v,rate:q.rate,term:q.days,collateral:kind===1?Math.ceil(v*100/.75)/100:0});
 }else if(kind===2){ensure(s.fx<=q.price,'Precio vencido');tradeFX(true,v)}
 else if(kind===5)emergencyDraw(v,q.days,'Dirección');
 else if(kind===4){
  ensure(q.rate<=yieldAt(1,q.days*30),'Subasta fuera de corte');pay(v);s.bonds.push({name:'Tesoro',amount:v,term:q.days,rate:q.rate,id:q.id});
 }else if(kind===6){
  const x=stakeholder(q.bank),cost=round2(v*q.price);pay(cost);
  if(x.held+v>=510000)ensure(capital()>cost*.1&&s.cash>=cost*.1,'Colchón insuficiente para tomar control');
  s.carry+=v*x.price-cost;x.cost+=cost;x.held+=v;x.owned=x.held>=510000;
  if(x.owned){s.alliances=s.alliances.filter(i=>i!==q.bank);s.career.offers=s.career.offers.filter(o=>o.id!==q.bank)}
 }else if(kind===7){
  ensure(usdPosition()>=v,'Sin USD disponibles');
  ensure(usdPosition()>=v+totalOf(hub().quotes.filter(x=>x.status==='Compromiso vigente'&&x.until>=dayNo()),x=>x.amount),'USD ya comprometidos');checkPerson(holder(q.client));q.status='Compromiso vigente';q.reason='Documentación pendiente';return true;
 }else if(kind===8){
  spend(round2(v*q.rate/100));(hub().correspondents??=[]).push(q.bank);
 }else if(kind===11){
  const x=s.loans.find(x=>x.folio===q.client);
  ensure(x&&x.managed&&!x.arrears&&x.amount===v&&!x.provision&&!x.currency,'Revisá folio, calidad y saldo de cartera');
  s.loans.splice(s.loans.indexOf(x),1);s.cash+=v;q.sold=structuredClone(x);
 }else{
  const c=holder(q.client),share=kind===3?round2(v*q.share/100):v;
  const p={amount:share,pledge:0,docs:1,committee:1,sales:c.income,quality:80,season:0};
  checkPerson(c);
  const score=rating(c,0,share,0,q.rate,q.days);
  ensure(share>0&&share<=creditCeiling(c,p).max&&score.cap>=share&&score.score>=50&&!c.arrears,'Capacidad o calidad insuficiente');
  checkTerms({amount:share,term:q.days,rate:q.rate,grace:0,pledge:0},c,score,currentOffer(0));
  const x=originate(c.name,share,q.rate,q.days,0,0,false,score.score,false,true);
  Object.assign(x,{client:c.id,clienteId:c.id,kind:0,quote:q.id});recordVintage(x,null,c);Object.assign(s.audit[0],structuredClone(x));
  x.paid=[];x.executionMonth=6;x.recoveryPct=70;q.local=share;q.partner=round2(v-share);
 }
 post('Liquidación de oferta #'+q.id);ensure(reconciled(),'Revisá conciliación');
 q.status='Liquidada';q.settledDay=dayNo();q.fundedMonth=s.t;q.reason='Diario #'+s.book.seq;q.entry=s.book.seq;return true;
}
function honorLetter(q){
 ensure(q.status==='Compromiso vigente'&&dayNo()<=q.until&&usdPosition()>=q.amount,'Sin USD o compromiso vencido');
 const c=holder(q.client);checkPerson(c);
 ensure(c.wealth>=q.amount*s.fx,'Sin cobertura documentada');
 const v=round2(q.amount*s.fx);assertCoreLimit(v);
 ensure(v<=capital()*simReg().limit/100-totalOf(loansFor(c.id),x=>x.amount),'Exposición insuficiente');
 const m=hub().money[1];s.carry+=m.qty*(s.fx-m.spot);s.desk.usd=round2(usdPosition()-q.amount);m.qty=0;
 const x=originate(c.name,v,q.rate,q.days,0,0,false,700,true);
 Object.assign(x,{client:c.id,clienteId:c.id,currency:1,spot:s.fx,quote:q.id});
 Object.assign(s.audit[0],structuredClone(x));q.status='Liquidada';q.reason='Documentos aceptados';post('Carta #'+q.id);
}
workflows.quoteMarket=id=>{
 const q=id?byId(hub().quotes,id):null;
 form('Solicitar cotización',{role:choice('Responsable',['Dirección','CFO']),kind:choice('Producto',quoteTypes,q?.kind||0),bank:choice('Contraparte',bankList,q?.bank??0),amount:amountField('Nominal o número de acciones',q?.amount||10000,1),adjust:amountField('Ajuste de precio de acciones %',0,-50,50),rate:amountField('Tasa o tarifa %',q?.rate||8,0,45),days:integerField('Plazo en meses',q?.days||12,1,12),delay:integerField('Fecha valor en días',0,0,30),expiry:integerField('Vigencia en días',7,1,90),share:amountField('Participación propia %',50,1,99),client:integerField('ID de cliente o folio de venta',hub().people[0]?.id||1,1,1e9)},p=>{
  if(q){checkQuote(q);ensure(['Cotizada','Contraoferta','Condicionada'].includes(q.status),'Oferta cerrada')}
  p.actor=p.role?'CFO':'Dirección';checkMarketAuthority(p,true);quoteMarket(p,q);
 },empty('El cambio y las cartas se expresan en USD. Los demás importes en HNL. La participación se expresa en acciones. Cotizar no compromete caja.'));
};
workflows.quoteDecision=id=>form('Decidir propuesta',{action:choice('Decisión',['Aceptar','Condicionar','Rechazar','Desistir'])},p=>decideQuote(byId(hub().quotes,id),p.action));
workflows.settleMarket=id=>confirmValley('Autorizar liquidación',()=>{const q=byId(hub().quotes,id);if(q.status==='Compromiso vigente')honorLetter(q);else settleQuote(q)},'Dirección confirma condiciones y documentos. Se vuelven a verificar los límites.');
function diligence(q){
 const r=hub().rivals.find(x=>x.id===q.bank),cost=q.amount*q.price;
 return 'Activos '+L(r.assets)+' · deuda '+L(r.debt)+' · depósitos '+L(r.deposits)+' · mora '+pct(r.npl)+' · patrimonio '+L(r.equity)+' · precio '+L(cost)+' · caja posterior '+L(s.cash-cost)+' · capital posterior '+L(capital()+q.amount*(q.marketPrice-q.price))+' · precio / patrimonio proporcional '+ratioText(cost,r.equity*q.amount/1e6)+' · concentración y contingencias sin desglose';
}
function negotiationPanel(){
 return panel('Mesa de negociación',command('Mandato de mesa','marketMandate')+command('Solicitar cotización','quoteMarket',0,'primary')+link('Integrar entidad',9)+'<details><summary>Evaluar adquisición antes de ofertar</summary>'+rowsOf('Objetivo|Balance para 51 % al precio actual',hub().rivals.filter(r=>canSell(r.id)&&!integrated(r.id)&&!isEmployer(r.id)&&r.equity>0),r=>[esc(r.name),diligence({bank:r.id,amount:510000,price:stakeholder(r.id).price,marketPrice:stakeholder(r.id).price})])+'</details>'+rowsOf('Folio|Entidad|Producto|Condiciones|Valor / vence|Estado|Acción',hub().quotes||[],q=>[
 '#'+q.id+' v'+q.version,esc(quoteParty(q)),quoteTypes[q.kind],num(q.amount,2)+' '+([2,7].includes(q.kind)?'USD':q.kind===6?'acciones':'HNL')+' × '+q.price+' · '+pct(q.rate)+' · '+q.days+' m '+([1,5].includes(q.kind)?' · recorte 25 % · '+L(Math.ceil(q.amount*100/.75)/100):'')+(q.kind===6?'<details><summary>Balance objetivo</summary>'+diligence(q)+'</details>':''),
 when(q.due)+' / '+when(q.until),esc((q.until<dayNo()&&q.status!=='Liquidada'?'Vencida':q.status)+' · '+q.reason)+' · '+esc(q.actor),
 ['Aceptada','Compromiso vigente'].includes(q.status)?command(q.status==='Aceptada'?'Liquidar':'Aceptar documentos','settleMarket',q.id):['Cotizada','Contraoferta','Condicionada'].includes(q.status)?command('Decidir','quoteDecision',q.id)+command('Contraofertar','quoteMarket',q.id):'—']));
}
const missions=['Primer cierre','Resolver el faltante','Calificar un ascenso','Ganar una nómina','Sanear cartera','Negociar fondeo','Obtener licencia','Adquirir participación'];
function marketClose(){
 for(const [list,card] of [[s.retail.accounts,false],[s.plastic.accounts,true]])for(const a of list)reviewLevel(a,card);
 if(!hub().missions)return;
 const h=hub(),m=h.missions,late=totalOf(s.loans,x=>x.arrears?x.amount:0);
 const done=[s.reports.length,m.gap&&liquidityPlan().min30>=0,s.retail.accounts.some(a=>a.level||a.transitions?.length),s.network.awards.some(x=>x.i===1&&x.title===0&&x.bids[0]?.own),m.late>late&&s.reports[0].loss<=0,h.quotes?.some(q=>[0,1,9].includes(q.kind)&&q.status==='Liquidada'),s.level>m.level,s.stock.some(x=>x.owned||x.absorbed)||h.quotes?.some(q=>q.kind===6&&q.status==='Liquidada')];
 m.late=Math.max(late,m.late);m.gap||=liquidityPlan().min30<0;
 done.forEach((ok,i)=>{if(ok&&!m.won[i]){m.won[i]=s.t;s.rep=Math.min(100,s.rep+1);log('Misión · '+missions[i])}});
}
function beginMissions(){
 startExpert();hub().missions??={won:{},gap:liquidityPlan().min30<0,late:totalOf(s.loans,x=>x.arrears?x.amount:0),level:s.level};
}
function todayMarket(){
 const h=hub(),today=dayNo(),p=liquidityPlan();
 const pending=(h.quotes||[]).find(q=>q.until>=today&&['Aceptada','Cotizada','Contraoferta'].includes(q.status));
 const rows=[['CFO',today+(p.gap||7),Math.max(0,-p.min30),p.gap?'Pagos sin cubrir':'Revisar liquidez',45],
 ['Riesgos',serialDay(s.t+1,1),totalOf(s.loans,x=>x.arrears?x.amount:0),'Deterioro de cartera',37],
 ['COO',today+1,totalOf(h.orders,x=>x.held||0)+(h.unsettled||0),'Compensación pendiente',35]];
 if(pending)rows.push(['Dirección',pending.until,pending.amount,'Vence oferta #'+pending.id,16]);
 return panel('Hoy en Dirección',rowsOf('Responsable|Límite|Importe|Impacto de esperar|Expediente',rows.sort((a,b)=>Number(!a[2])-Number(!b[2])||a[1]-b[1]).slice(0,3),x=>[x[0],when(x[1]),L(x[2]),x[3],link('Resolver',x[4])])+link('Facultades',42)+link('Carrera y Mercado',46));
}
workflows.missions=()=>confirmValley('Activar misiones y Modo Experto',beginMissions);
workflows.portfolio=id=>form('Gestión patrimonial',{managed:amountField('Activos administrados fuera de balance',holder(id).managed||0),group:inputText('Grupo económico',holder(id).group||'Individual '+id)},p=>{ensure(p.managed<=holder(id).wealth,'Supera el patrimonio declarado');Object.assign(holder(id),p)});
workflows.promise=id=>form('Promesa de pago',{value:amountField('Importe',100,1),days:integerField('Días',7)},p=>{const x=s.loans.find(a=>a.folio===id);ensure(p.value<=x.amount,'Supera el saldo');x.promise={...p,due:dayNo()+p.days}});
workflows.licenseMarket=()=>confirmValley('Solicitar licencia simulada',()=>{
 ensure(s.level<5,'Nivel máximo');
 const cost=s.level*200000,ok=capital()-cost>=threshold()&&s.trust>=65&&ratio()>=10.5&&liquidity()>=100&&s.cash>=cost;
 if(ok){spend(cost);s.level++}
 hub().licenseDecision=(ok?'Concedida':'Rechazada por requisitos')+' · '+when(dayNo());
});
let divisionIndex=0;
function marketPage(){
 const h=hub(),m=h.missions,people=h.people.filter(c=>(c.division||0)===divisionIndex);
 const balances=people.map(c=>totalOf(accountsFor(c.id),a=>a.balance));
 return panel('Carrera y Mercado',btn(campaign?'Volver a la partida':'Campaña independiente','switchCampaign()')+link('Ofertas laborales',19)+link('Cierre y atribución',45)+command('Reglas de ascenso','promotion')+
 (m?rowsOf('Misión|Progreso|Acción',missions,(t,i)=>[t,m.won[i]?'Completada · +1 reputación':'En curso',link('Gestionar',[24,45,4,17,37,16,46,9][i])]):command('Activar misiones','missions'))+
 line('Licencia simulada · nivel '+s.level,h.licenseDecision||'Sin solicitud')+empty('Coste '+L(s.level*200000)+' · capital posterior ≥ '+L(threshold())+' · confianza ≥ 65 · solvencia ≥ 10.5 % · liquidez ≥ 100 %. Nivel 2 habilita inversión avanzada, nivel 3 permite solicitar salida a bolsa.')+(s.level<5?command('Solicitar licencia','licenseMarket'):''))+
 panel('Divisiones',divisions.map((d,i)=>btn(d,'divisionIndex='+i+';render()',divisionIndex===i?'primary':'')).join('')+
 empty(['Personas · equilibrar captación y mora','Privada · diversificar patrimonio y margen','PyME · cubrir inventario con flujo de ventas y facturas','Corporativa · vigilar exposición de grupo y sindicación','Internacional · cubrir pagos y compromisos USD'][divisionIndex])+
 line('Depósitos',L(sum(balances)))+line('Mayor concentración',ratioText(Math.max(...balances,0),sum(balances)))+
 line('Activos administrados fuera de balance',L(totalOf(people,c=>c.managed||0)))+
 rowsOf('Cliente|Gestor|Captación|Cartera|Margen|Gestión',people,(c,i)=>[esc(c.name),esc(c.manager||s.ceo),L(balances[i]),L(totalOf(loansFor(c.id),x=>x.amount)),L(c.profit),btn('Ficha','ownerSheet('+c.id+')')+command('Grupo y patrimonio','portfolio',c.id)])+
 link('Cuentas y depósitos',4)+link('POS',38)+link('Tesorería',34)+link('Divisas',7))+
 panel('Promesas de pago',rowsOf('Folio|Saldo|Promesa|Acción',s.loans.filter(x=>x.arrears),x=>[x.folio,L(x.amount),x.promise?L(x.promise.value)+' · '+when(x.promise.due):'Sin promesa',command('Registrar promesa','promise',x.folio)])+link('Gestionar cobranza',37))+negotiationPanel();
}
workflows.marketMandate=()=>form('Facultad de mesa',{permission:choice('CFO',['Sin facultad','Cotizar y negociar','Negociar, firmar y liquidar']),max:amountField('Cupo diario HNL',0),until:integerField('Vigencia en días',30)},p=>{hub().marketMandate={...p,until:dayNo()+p.until}},empty('Solo fondeo, mayorista y repo. Se revalida el cupo al firmar y liquidar.'));
function checkMarketAuthority(q,proposal=false){
 if(q.actor==='Dirección')return;
 const m=hub().marketMandate;
 const used=totalOf(hub().quotes||[],x=>x.actor==='CFO'&&x.status==='Liquidada'&&x.settledDay===dayNo()?x.amount:0);
 ensure(!hub().paused&&q.actor==='CFO'&&m&&m.until>=dayNo()&&[0,1,9].includes(q.kind)&&m.permission>=(proposal?1:2)&&used+q.amount<=m.max,'Fuera del mandato de mesa');
}
function startCampaign(){
 beginMissions();
 const c=enroll({name:'María Lagos',income:60000,expenses:9000,wealth:380000});
 modelAccount(c.id,10,120000);post('Apertura de campaña');page=46;
}
function releaseFunding(d){
 if(d.lender===undefined)return;
 const r=hub().rivals.find(x=>x.id===d.lender);
 if(r)r.loans=Math.max(0,r.loans-d.amount);
}
