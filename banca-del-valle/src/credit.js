const riskDefaults=[10,6,6,9,8,5,4,4,10,6,4,5,6,3,4,5,5];
const methods=['Francesa · nivelada','Alemana · capital constante','Americana','Capital creciente','Capital decreciente','Pago al vencimiento','Estacional','Según flujo','Cuota final extraordinaria'];
function rating(x,kind=0,v=0,pledge=0,rate=12,n=36){
 const loans=loansFor(x.id),ead=totalOf(loans,a=>a.amount);
 const due=x.externalDue+totalOf(loans,a=>{const p=installment(a);return p.interest+p.principal});
 const income=x.income+x.other,free=income-x.expenses-due;
 const arrears=Math.max(x.arrears,...loans.map(a=>a.arrears*30)),cards=s.plastic.accounts.filter(a=>a.client===x.id);
 const ratio=(a,b)=>a/Math.max(1,b);
 const factors=[100-2*x.arrears,50+income/1000,60+8*x.tenure,100-100*ratio(due,income),55+100*ratio(free,income),50+50*ratio(x.wealth-x.liabilities,x.wealth),
  65+x.history.length,100-100*ratio(totalOf(cards,a=>a.balance),totalOf(cards,a=>a.limit)),100-2*arrears,100-(x.worst||x.arrears),
  100-x.queries*6,v?60+40*ratio(pledge,v):90,60+100*ratio(free,income),90-x.sector,100-(x.incomeFX?15:0),x.loyalty,100-x.arrears].map(a=>clamp(a,0,100));
 const cfg=hub().settings['weights'+kind]||{},weights=cfg.weights||riskDefaults;
 const score=factors.reduce((r,z,i)=>r+z*weights[i],0)/100;
 const pd=clamp((cfg.scale??1)*.008*Math.exp((88-score)/15),.001,.99);
 const lgd=clamp(1-.7*pledge/Math.max(1,ead+v),.05,1),el=pd*lgd*(ead+v);
 const maxPay=Math.max(0,Math.min(free,.45*income-due));
 return {score,weights,factors,pd,lgd,ead,el,free,due,maxPay,cap:maxPay/payment(1,rate,n),unexpected:Math.sqrt(pd*(1-pd))*lgd*(ead+v),raroc:v?(v*(rate-refRate(2))/100-el)/(.105*v):0};
}
function gradeBand(v){
 return ['Excelente','Muy bueno','Bueno','Aceptable','Moderado','Elevado','Alto','Crítico'][[95,90,85,80,75,70,60,-1].findIndex(a=>v>=a)];
}
workflows.riskView=id=>{
 const x=holder(id),r=rating(x);
 modal('Riesgos · '+esc(x.name),line('Puntaje',num(r.score,4)+' % · '+gradeBand(r.score))+line('PD anual / LGD',pct(100*r.pd)+' / '+pct(100*r.lgd))+
 line('Exposición',L(r.ead))+line('Pérdida esperada / inesperada',L(r.el)+' / '+L(r.unexpected))+line('Cuota máxima',L(r.maxPay))+line('Monto a 36 meses al 12 %',L(r.cap))+
 table(['Factor','Ponderación','Evaluación','Aporte'],r.factors.map((f,i)=>[catalogues.weights[i],pct(r.weights[i]),pct(f),num(f*r.weights[i]/100,4)])));
};
workflows.weights=()=>form('Ponderación por producto',{kind:choice('Producto',catalogues.loans)},({kind})=>()=>{
 const cfg=hub().settings['weights'+kind]||{};
 form('Modelo · '+catalogues.loans[kind],Object.fromEntries([['scale',amountField('Multiplicador de PD',cfg.scale??1,.01,10)],...catalogues.weights.map((name,i)=>['w'+i,amountField(name,(cfg.weights||riskDefaults)[i],0,100)])]),data=>{
 const weights=catalogues.weights.map((_,i)=>data['w'+i]);ensure(Math.abs(sum(weights)-100)<1e-8,'La suma debe ser 100 %.');hub().settings['weights'+kind]={weights,scale:data.scale};
 },empty('PD anual simulada = 0.008 × exp((88 − puntaje) / 15) × multiplicador.'));
});
function bureauPage(){
 return panel('Central de riesgos',command('Ponderaciones','weights')+link('Registro de clientes',29)+empty('Resumen para crédito personal. Cada solicitud utiliza los pesos de su producto. El puntaje es independiente de la probabilidad de pago.')+
 rowsOf('Titular|Puntaje|Clasificación|PD|LGD|EAD|Pérdida esperada|Acción',hub().people,x=>{const r=rating(x);return [esc(x.name),num(r.score,4),gradeBand(r.score),pct(100*r.pd),pct(100*r.lgd),L(r.ead),L(r.el),command('Explicar','riskView',x.id)]}));
}
workflows.policyOff=id=>confirmValley('Desactivar versión',()=>byId(hub().policies,id).active=false);
const isEducation=k=>k>=13&&k<22;
function submitLoan(id,p){
 assertCoreLimit(p.amount);
 const ref=p.sourceRef?.trim().toUpperCase();
 const signature=ref?JSON.stringify([id,Object.keys(p).filter(k=>k!=='sourceRef').sort().map(k=>[k,p[k]])]):null;
 if(ref){
  const existing=hub().queue.find(q=>q.sourceRef===ref);
  if(existing){
   ensure(signature===existing.signature,'Referencia de solicitud incompatible.');
   return existing;
  }
 }
 const c=holder(id);
 ensure(p.term>p.grace,'La gracia debe ser menor al plazo.');
 if(isEducation(p.kind)){
  ensure(!p.outbound,'El programa educativo no admite transferencias de terceros.');
  ensure(c.age>=16&&c.age<=50&&p.term<=120&&p.term>=1,'Educación requiere 16 a 50 años y hasta 120 meses.');
  ensure(p.amount>=.02&&cents(p.amount)%2===0,'Ingresá un coste divisible en mitades de centavo entero.');
  admissions(p.amount);
  const x=s.pending[0];Object.assign(x,{name:c.name,client:id,grades:[p.a,p.b,p.c],term:Math.min(p.term,120),duration:Math.min(p.term,120)});
  educationReview(x);return x;
 }
 checkPerson(c);
 const risk=rating(c,p.kind,p.amount,p.pledge,p.rate,p.term);
 c.queries++;
 const r=assess(c,p,risk).match;
 const offer=currentOffer(p.kind);
 if(!s.dios)checkTerms(p,c,risk,offer);
 const q={maker:'Originación',registeredBy:s.ceo,offer,...initRate({...p,active:true}),sourceRef:ref,signature,id:idNext(),client:id,day:dayNo(),score:risk.score,level:r?.level??11,action:r?.action??10,rule:r?.id||0,state:'Pendiente'};
 if(expert())q.model={pd:risk.pd,weights:risk.weights.slice(),scale:hub().settings['weights'+q.kind]?.scale??1};
 hub().queue.unshift(q);
 if(s.dios)guaranteedCredit(q);else evaluateDeskCredit(q,risk,0);
 return q;
}
function checkDisbursement(q){
 guardCredit();
 if(!s.dios)verifyMandate(q);
 if(!s.dios&&q.flowReview)ensure(q.amount<=creditCeiling(holder(q.client),q.flowReview).max,'Cambió el límite de riesgo');
 assertCoreLimit(q.amount);
 const c=holder(q.client),reg=simReg();checkPerson(c);
 ensure(q.amount+totalOf(loansFor(c.id),a=>a.amount)<=capital()*reg.limit/100,'Excede el límite regulatorio individual.');
 const destination=q.destination?bankAccount(q.destination):null;
 if(q.outbound){
  ensure(destination&&q.currency===0&&!destination.conditions?.currency&&!termOf(destination)&&!destination.blocked,'Para transferir necesitás cuenta a la vista HNL del titular.');
  ensure(q.outbound!==1||q.amount<=(hub().settings.achLimit??1e6),'Excede el límite ACH simulado.');
 }
 if(destination){
  ensure(destination.client===c.id,'El titular no coincide.');checkBalance(destination,q.amount);
  ensure(s.cash+hub().cb>=(totalDeposits()+q.amount)*reg.reserve/100,'No alcanza el encaje.');
 }
 ensure(s.cash>=(destination?0:q.amount)+(q.offer?.processing||0),'Fondos insuficientes para el contrato.');
 ensure(Number.isFinite(q.score)&&q.score>=0&&q.score<=100,'No evaluable · puntaje /100.');
 ensure((destination||s.cash-q.amount>=totalDeposits()*reg.reserve/100)&&capital()>=(credit()+q.amount+stocks()*1.5)*reg.solvency/100,'Liquidez o solvencia insuficiente.');
 return {c,destination};
}
function decideLoan(q,yes){
 ensure(q.state==='Pendiente'||q.state==='Autorizada','Ya procesada.');
 if(q.state==='Pendiente'&&q.rule)ensure(false,'Se requiere el actor autorizado de la política.');
 if(q.state==='Autorizada')ensure(dayNo()<=q.expiry,'Autorización expirada.');
 else if(yes&&q.deferred){sanction(q);return}
 if(!yes){q.state='Rechazada';return}
 const {c,destination}=checkDisbursement(q);
 q.acceptance??={day:dayNo(),client:q.client};
 post('Previo a desembolso');
 const x=originate(c.name,q.amount,q.rate,q.term,q.grace,q.pledge,false,q.score,!!destination,true);
 if(destination)transactionLine(destination,q.amount,'Desembolso #'+x.folio);
 q.approver??='Comité de crédito';q.executor='Operaciones';q.accepted=dayNo();
 voucher('Desembolso de crédito','CR-'+x.folio,{loans:q.amount,[destination?'D'+destination.id:'cash']:-q.amount},{actor:q.executor});
 if(q.outbound){
  const order=queueTransfer({from:destination.id,to:0,amount:q.amount,kind:q.outbound===1?24:25,delay:0,reference:'CREDITO-'+q.id,receiver:q.receiver});
  q.order=order.id;creditTrace(q,'Enviado a Operaciones · '+order.reference,'Operaciones');
 }
 if(q.offer?.processing)spend(q.offer.processing);
 Object.assign(x,{executionMonth:q.executionMonth||6,recoveryPct:q.recoveryPct??70,senior:q.senior||0,legalCost:q.legalCost||0,offer:q.offer,applicationOrder:['seguro','impuesto','comisión','intereses','principal'],paymentVersion:1,officer:q.level,site:c.city,clienteId:c.id,client:c.id,kind:q.kind,method:q.method,fullGrace:q.fullGrace,feePct:q.feePct,insurance:q.insurance,taxRate:q.taxRate,currency:q.currency,spot:hub().money[q.currency].spot,paid:[],pricing:{...q,name:catalogues.loans[q.kind],next:s.t+q.delay}});
 recordVintage(x,q,c);Object.assign(s.audit[0],structuredClone(x));q.state='Desembolsada';q.folio=x.folio;creditTrace(q,'Liquidada · CR-'+x.folio,'Operaciones');
 const fee=round2(q.amount*q.upfront/100);collect(fee);c.profit+=fee;
}
workflows.requestLoan=id=>form('Solicitud · '+holder(id).name,{sourceRef:inputText('Referencia comercial','EXP-'+(hub().serial+1)),kind:choice('Destino',catalogues.loans),amount:amountField('Principal o costo educativo HNL',20000,1),term:integerField('Meses',24),
 outbound:choice('Transferir tras abono a cuenta propia',['Sin envío','ACH · orden pendiente de segunda firma','BCH-TR · orden pendiente de segunda firma']),receiver:choice('Banco receptor simulado',bankList),destination:choice('Desembolso',['Caja',...accountsFor(id).filter(a=>!termOf(a)).map(a=>'Cuenta '+a.id)]),deferred:choice('Momento',['Al aprobar','Autorización separada por 30 días'],1),
 method:choice('Método',methods),grace:integerField('Gracia',0,0,359),fullGrace:choice('Capitalizar intereses en gracia',yesNo),
 currency:choice('Moneda',hub().money.map(x=>x.code)),pledge:amountField('Avalúo de garantía'),upfront:amountField('Desembolso %',0,0,100),
 executionMonth:integerField('Ejecución tras meses de mora',6,1,36),recoveryPct:amountField('Valor recuperable %',70,0,100),senior:amountField('Gravámenes anteriores'),legalCost:amountField('Coste de realización'),
 feePct:amountField('Administración anual %',0,0,100),insurance:amountField('Seguro mensual HNL'),taxRate:amountField('Impuesto sobre comisión %',0,0,100),
 ...rateFields(true),a:amountField('Educación · nota 1',70,0,100,.0001),b:amountField('Nota 2',70,0,100,.0001),c:amountField('Nota 3',70,0,100,.0001)},p=>{
 if(p.destination)p.destination=accountsFor(id).filter(a=>!termOf(a))[p.destination-1].id;
 const q=submitLoan(id,p);
 return ()=>modal('Resolución',line('Estado',esc(q.state||(q.approved?q.waiting?'Aprobada · '+q.waiting:'Desembolsada':'Rechazada')))+line('Titular',esc(holder(id).name))+line('Decisión',esc(q.reason||'Programa educativo')));
},empty('Educación usa las tres notas, 4 % fijo, capital constante, plazo de hasta 120 meses y fideicomiso 50 %. Las demás condiciones corresponden a la cartera comercial.'));
workflows.resolveLoan=id=>{
 const q=byId(hub().queue,id);
 form('Revisión de expediente',{yes:choice('Resolución',['Aprobar','Rechazar']),actor:choice('Autoriza · rol simulado',officials,Math.max(0,(q.level||11)-1)),document:choice('Documentación y garantías verificadas',yesNo),reason:inputText('Justificación de excepción','Sin excepción')},p=>{
 humanDecision(q,!p.yes,p.actor+1,p.document,p.reason==='Sin excepción'?'':p.reason);
 },(q.proposal?line('Propuesta pendiente',q.proposal.amount?L(q.proposal.amount):q.proposal.term?q.proposal.term+' meses':pct(q.proposal.rate))+empty('La resolución se aplica a la solicitud original. Para cambiar las condiciones, ingresá una nueva solicitud.'):'')+line('Acción recomendada',catalogues.actions[q.action])+line('Puntaje',num(q.score,4))+line('Cuota de referencia',L(payment(q.amount,q.rate,q.term-q.grace)))+empty(esc(q.reason||'')));
};
function delegationPage(){
 return panel('Mesa de crédito',command('Ejecutar Crédito y Riesgos','coreRun',0,'primary')+link('Ver responsables y bitácora',42))+panel('Facultades y excepciones',command('Nueva regla','delegate',0,'primary')+command('Tarifario','loanOffer')+btn('Exportar políticas','downloadPolicies()')+btn('Importar políticas','importPolicies()')+
 empty('Los intervalos fuera de los límites configurados se envían al jugador. Las políticas desactivadas conservan su versión.')+
 mandateTable())+
 panel('Solicitudes por titular',link('Solicitar desde clientes',29)+rowsOf('Titular|Producto|Importe|Tasa|Puntaje|Autoridad|Acción|Estado',hub().queue,q=>[esc(holder(q.client).name),catalogues.loans[q.kind],L(q.amount),pct(q.rate),num(q.score,3),catalogues.levels[q.level],catalogues.actions[q.action],caseButtons(q)]));
}
function downloadPolicies(){fileOut(new Blob([JSON.stringify(hub().policies.filter(p=>p.active))]),'Politicas.json')}
function importPolicies(){
 const el=document.createElement('input');el.type='file';el.accept='.json';el.onchange=async()=>{
 try{
  const list=JSON.parse(await el.files[0].text());
  atomic('Importar políticas',()=>{
   ensure(Array.isArray(list)&&list.length<=500,'Archivo de reglas inválido.');
   for(const p of list){
    ensure(['kind','segment','level','action','min','max','low','high','term','dti','ltv','exposure','risk','returnMin'].every(k=>Number.isFinite(p[k]))&&catalogues.levels[p.level]&&catalogues.actions[p.action]&&catalogues.loans[p.kind]&&!isEducation(p.kind),'Regla incompatible.');
    publishMandate({...policyBase(),...p},0,true);
   }
  });render();
 }catch(e){notify(e.message)}
 };el.click();
}
function planPayment(x){
 const n=x.term,p=x.amount,i=round2(p*x.rate/1200),m=x.method||0;
 const weights=Array.from({length:n},(_,j)=>{
  const k=x.duration-n+j+1;
  return m===3?k:m===4?n-j:m===6?(k%6===0||j===n-1?1:0):m===7?1+.4*Math.sin(k*Math.PI/6):m===8&&j===n-1?Math.max(1,x.duration*.4):1;
 });
 const principal=x.grace?0:n===1?p:m===0?payment(p,x.rate,n)-i:m===2||m===5?0:p*weights[0]/sum(weights);
 const defer=x.grace&&x.fullGrace||m===5&&n>1;
 const fee=round2(p*(x.feePct||0)/1200),tax=round2(fee*(x.taxRate||0)/100),insurance=x.insurance||0;
 return {principal:clamp(round2(principal),0,p),interest:defer?0:i,accrued:defer?i:0,fee,tax,insurance};
}
function scheduleRows(x){
 const a={...x},rows=[];
 while(a.term>0&&a.amount>0){
  const v=planPayment(a),start=a.amount;
  a.amount=round2(start-v.principal+v.accrued);a.term--;if(a.grace)a.grace--;
  rows.push([date(s.t+rows.length),L(start),L(v.principal),L(v.interest),L(v.accrued),L(v.insurance),L(v.fee),L(v.tax),L(v.interest+v.principal+v.fee+v.tax+v.insurance),L(a.amount)]);
 }
 return rows;
}
workflows.contract=id=>{
 const x=s.loans.find(a=>a.folio===id);
 modal(esc(x.name),line('Método',methods[x.method||0])+line('Garantía neta',L(collateralValue(x)))+line('Provisión registrada',L(x.provision||0))+line('Pérdida esperada estimada',L(impairment(x).el))+(x.missed?line('Primera cuota impagada',x.missed.sequence+' · '+date(x.missed.month)):'')+table(['Mes','Inicial','Principal','Interés','Capitalizado','Seguro','Cargo','Impuesto','Cuota','Saldo'],scheduleRows(x))+
 rowsOf('Cierre|Capital pagado|Interés|Saldo',x.paid||[],a=>[date(a.t),L(a.principal),L(a.interest),L(a.amount)]));
};
function impairment(x,shock=1){
 const stage=x.arrears>=3?3:x.arrears||x.score<620?2:1;
 const pd=stage===3?1:1-(1-Math.min(1,riskOf(x)*shock))**Math.min(stage===1?12:x.term,x.term);
 const lgd=Math.max(0,x.amount-collateralValue(x))/x.amount;
 return {stage,pd,lgd,el:round2(pd*lgd*x.amount/(1+x.rate/1200)**Math.min(x.term,12))};
}
function pursue(x,p){
 const op=p.kind;
 const charge=[0,30,40,60,80,50,120,350,1200][op]??150;
 spend(charge);
 if(op<=8){
  const chance=clamp(.25+x.score/2000+.03*op-.09*x.arrears,.05,.95);
  hub().cases.push({id:idNext(),folio:x.folio,op,chance,due:dayNo()+1+op*2,charge,state:'En curso'});return;
 }
 if(op===9||op===10||op===11){modifyLoan(x.folio,op===9?2:1,p.term);if(op===9)delete x.pricing;return}
 if(op===12){x.rate=Math.min(x.rate,p.v);delete x.pricing;x.variable=false;return}
 if(op===13){ensure(p.term<x.term,'La gracia debe terminar antes del vencimiento.');x.grace=p.term;return}
 if(op===19){const old=payment(x.amount,x.rate,x.term);modifyLoan(x.folio,0,p.v);if(x.amount)x.term=Math.min(x.term,Math.max(1,Math.ceil(x.rate?-Math.log1p(-x.amount*x.rate/1200/old)/Math.log1p(x.rate/1200):x.amount/old)));return}
 if(op===14){ensure(p.v>0&&p.v<=x.amount,'Condonación fuera del saldo.');x.amount=round2(x.amount-p.v);cost(0);vintageMove(x.folio,"loss",p.v);s.expense+=p.v;release(x);if(!x.amount)s.loans.splice(s.loans.indexOf(x),1);return}
 const recovery=op===18?0:Math.min(x.amount,p.v);
 if(op===15||op===16){
  ensure(recovery>0&&recovery<=x.pledge,'El bien debe tener un avalúo admisible.');
  hub().goods.push({id:idNext(),type:p.good,value:recovery,folio:x.folio,t:s.t,cost:0});
 }else s.cash+=recovery;
 const left=round2(x.amount-recovery);
 vintageMove(x.folio,"loss",left);s.expense+=left-x.provision;
 if(left&&op!==17)s.desk.losses.unshift({folio:x.folio,name:x.name,balance:left});
 s.loans.splice(s.loans.indexOf(x),1);
}
workflows.collectLoan=id=>form('Gestión de cartera',{kind:choice('Estrategia',[...catalogues.collections.slice(0,19),'Abono para reducir plazo']),term:integerField('Nuevo plazo o gracia',6),v:amountField('Avalúo, cobro, condonación o nueva tasa'),good:choice('Bien',catalogues.goods)},p=>pursue(s.loans.find(x=>x.folio===id),p),empty('Las gestiones de contacto tardan de uno a diecisiete días. Las demás decisiones tienen coste administrativo de L 150. La ejecución extingue el préstamo y separa el saldo castigado.'));
workflows.sellGood=id=>{
 const a=byId(hub().goods,id);
 form('Subasta de bien',{price:amountField('Precio de salida',a.value,.01)},p=>{
 const bid=round2(a.value*(.8+.35*randomValley()));ensure(bid>=p.price,'La oferta no alcanzó la reserva.');
 s.cash+=bid;s.carry+=bid-a.value;hub().goods.splice(hub().goods.indexOf(a),1);
 });
};
function collectionPage(){
 return panel('Cartera individual',empty('Deterioro simplificado para la simulación. No corresponde a una implementación completa de IFRS 9.')+line('Primas de préstamo pendientes',L(hub().loanPremium||0))+(hub().loanPremium?command('Remitir primas','remitLoan'):'')+command('Tramos de mora','bands')+rowsOf('Expediente|Método|Vencida|Etapa|PE favorable|PE base|PE adversa|Acciones',s.loans.filter(x=>x.managed),x=>[esc(x.name),methods[x.method||0],lateBand(x),impairment(x).stage,...[.6,1,2].map(k=>L(impairment(x,k).el)),command('Plan','contract',x.folio)+(x.client&&!x.arrears&&x.serviced!==s.t?command('Pagar cuota','loanPayment',x.folio):'')+command('Gestionar','collectLoan',x.folio)]))+
 panel('Acciones de cobro',rowsOf('Crédito|Acción|Vence|Coste|Probabilidad|Estado',hub().cases,x=>[x.folio,catalogues.collections[x.op],when(x.due),L(x.charge),pct(x.chance*100),x.state]))+
 panel('Bienes recibidos',rowsOf('Origen|Bien|Valor neto|Costes|Acción',hub().goods,x=>[x.folio,catalogues.goods[x.type],L(x.value),L(x.cost),command('Subastar','sellGood',x.id)])+link('Recuperar castigos',22));
}

// Las ofertas se versionan. Cada solicitud conserva su tarifario.
const loanOfferDefaults={minimum:1,maximum:1e8,first:1,last:360,scoreMin:0,incomeMin:0,tenureMin:0,dtiMax:100,ltvMax:0,marginMin:-1000,pdMax:100,penalty:0,legal:0,appraisal:0,down:0,processing:0,groupLimit:1e10};
workflows.loanOffer=()=>form('Tarifario de crédito',{kind:choice('Producto',catalogues.loans)},({kind})=>()=>{
 const e=currentOffer(kind);
 form('Condiciones de '+catalogues.loans[kind],{
 start:integerField('Reemplazar desde día de partida',dayNo(),dayNo(),999999),minimum:amountField('Importe mínimo',e.minimum,1),maximum:amountField('Importe máximo',e.maximum,1),first:integerField('Meses mínimos',e.first),last:integerField('Meses máximos',e.last),
 scoreMin:amountField('Puntaje mínimo %',e.scoreMin,0,100,.001),incomeMin:amountField('Ingreso requerido',e.incomeMin),tenureMin:integerField('Antigüedad mínima en años',e.tenureMin,0,100),
 dtiMax:amountField('Máximo de cuotas / ingresos %',e.dtiMax,0,100),ltvMax:amountField('Principal / garantía % · 0 sin garantía obligatoria',e.ltvMax),
 marginMin:amountField('RAROC mínimo %',e.marginMin,-1000,1000),pdMax:amountField('PD máxima %',e.pdMax,0,100),penalty:amountField('Interés moratorio anual %',e.penalty,0,100),
 legal:amountField('Gasto legal',e.legal),appraisal:amountField('Avalúo',e.appraisal),down:amountField('Prima % sobre precio',e.down,0,95),processing:amountField('Coste de otorgamiento',e.processing),
 groupLimit:amountField('Exposición máxima al grupo',e.groupLimit)},p=>{
 ensure(!isEducation(kind),'Educación se evalúa exclusivamente por promedio.');
 ensure(p.minimum<=p.maximum&&p.first<=p.last,'Los límites están invertidos.');
 (hub().offers??=[]).push({...p,kind,t:s.t,id:idNext()});
 },empty('Se aplicará solo a solicitudes posteriores. Los gastos legales y de avalúo son pagos externos del titular.'));
});
function checkTerms(p,c,r,terms){
 const due=payment(p.amount,p.rate,p.term-p.grace);
 const exposure=totalOf(hub().people.filter(v=>v.group&&v.group===c.group||v===c),v=>totalOf(loansFor(v.id),a=>a.amount));
 ensure(p.amount>=terms.minimum&&p.amount<=terms.maximum&&p.term>=terms.first&&p.term<=terms.last,'Fuera de plazo o monto autorizado.');
 ensure(c.income>=terms.incomeMin&&c.tenure>=terms.tenureMin&&r.score>=terms.scoreMin,'No cumple el perfil de ingreso, antigüedad o puntaje.');
 ensure((due+r.due)*100<=(c.income+c.other)*terms.dtiMax,'Excede el endeudamiento autorizado.');
 ensure(!terms.ltvMax||p.amount*100<=terms.ltvMax*p.pledge,'Garantía insuficiente.');
 ensure(r.pd*100<=terms.pdMax&&r.raroc*100>=terms.marginMin&&p.amount+exposure<=terms.groupLimit,'Exposición o riesgo fuera de política.');
 const own=p.amount*terms.down/(100-terms.down)+terms.legal+terms.appraisal;
 ensure(c.wealth+totalOf(accountsFor(c.id),x=>x.balance)>=own,'No alcanza la aportación propia.');
}
function sanction(q){
 ensure(q.state==='Pendiente','Resolución ya registrada.');
 q.approver='Comité de crédito';q.state='Autorizada';q.expiry=dayNo()+30;
}
workflows.disburse=id=>{
 const q=byId(hub().queue,id);
 confirmValley('Aceptar contrato y desembolsar',()=>{q.acceptance={day:dayNo(),client:q.client};decideLoan(q,true)},'Al confirmar se registra la aceptación simulada del titular y la comprobación documental. '+L(q.amount)+' · '+(q.destination?'Abono a cuenta '+q.destination:'Salida por caja')+' · vigencia hasta '+when(q.expiry));
};
function checkDelinquency(){
 for(const q of hub().queue)if(q.state==='Autorizada'&&s.dios&&q.approver==='Dios')q.expiry=dayNo()+30;else if(q.state==='Autorizada'&&dayNo()>q.expiry)q.state='Expirada';
 for(const x of s.loans)if(x.managed&&x.arrears){
  x.daysLate=(x.daysLate||0)+1;
  if(x.client){
   const c=holder(x.client);c.worst=Math.max(c.worst||0,x.daysLate);
   x.lateCost=round2(x.amount*(x.offer?.penalty||0)*x.daysLate/36000);
  }
 }
}
function lateBand(x){
 if(!x.arrears)return x.term===1?'Próximo a vencer':'Al día';
 if(hub().cases.some(c=>c.folio===x.folio&&c.op===8&&c.state==='En curso'))return 'Judicial';
 const d=Math.max(1,x.daysLate||0);
 const levels=hub().settings.bands||[15,30,60,90,120,180,360];
 const i=levels.findIndex(v=>d<=v);
 return i<0?'Más de '+levels.at(-1)+' días':(i?levels[i-1]+1:1)+'–'+levels[i]+' días';
}
workflows.bands=()=>form('Tramos de mora',Object.fromEntries((hub().settings.bands||[15,30,60,90,120,180,360]).map((v,i)=>['d'+i,integerField('Máximo del tramo '+(i+1),v,1,3650)])),p=>{
 const bands=Object.values(p);ensure(bands.every((v,i)=>!i||v>bands[i-1]),'Los límites deben aumentar.');hub().settings.bands=bands;
});
