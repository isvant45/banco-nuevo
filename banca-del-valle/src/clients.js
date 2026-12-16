const customerNames=()=>hub().people.map(x=>'#'+x.id+' '+x.name);
const acctNames=()=>s.retail.accounts.map(x=>'#'+x.id+' '+x.holder+' · '+L(x.balance));
const holder=id=>byId(hub().people,id);
const bankAccount=id=>byId(s.retail.accounts,id);
const accountsFor=id=>s.retail.accounts.filter(x=>x.client===id);
const loansFor=id=>s.loans.filter(x=>x.client===id);
const availableFunds=x=>x.blocked?0:round2(x.balance-(x.frozen||0)-(x.reserved||0));
function transactionLine(a,v,label){
 const m=hub().money[a.conditions?.currency||0],rate=m.spot;
 const qty=label==='Revaluación'?0:units(v/rate);
 a.units=units((a.units??a.balance/rate)+qty);
 a.balance=round2(a.balance+v);a.low=Math.min(a.low,a.balance);
 a.moves??=[];a.moves.unshift({id:idNext(),day:dayNo(),v,total:a.balance,label,rate,qty,currency:m.code});
 archiveOverflow(a.moves,120,'cuenta'+a.id);
}
function enroll(p){
 ensure(p.name.trim()&&p.income>0&&p.expenses>=0,'Revisá identificación e ingresos.');
 const taxNumber=p.taxNumber??'VAL-'+(hub().serial+1);
 const identity=verifyIdentity({...p,taxNumber});
 const id=idNext(),x={id,taxNumber,identity,reviewRequired:!!p.sensitive,requestedBy:s.ceo,validUntil:dayNo()+365,arrears:0,queries:0,complaints:0,loyalty:65,satisfaction:75,profit:0,age:30,tenure:4,other:0,
  incomeFX:0,liabilities:0,wealth:0,sector:0,dependants:0,digital:50,tolerance:50,segment:2,city:0,job:'Comercio',owner:'Titular',bank:id%24,externalDue:0,history:[],...p};
 x.clienteId=id;hub().people.push(x);s.clients++;return x;
}
workflows.newOwner=()=>workflows.person(-1);
workflows.person=from=>form('Alta en el registro único',{
 name:inputText('Nombre o razón social'),taxNumber:inputText('Identificación ficticia · no ingresés datos reales','VAL-'+(hub().serial+1)),country:inputText('País',hub().profile.country),docType:choice('Tipo de documento',['Personal','Empresa','Otro']),sensitive:choice('Alta sensible · requiere segunda firma',yesNo),segment:choice('Segmento',catalogues.segments,2),city:choice('Ciudad',zones),
 sector:choice('Actividad',catalogues.sectors),age:integerField('Edad o años de actividad',32,1,110),job:inputText('Empleador o giro','Comercio'),
 owner:inputText('Representante o beneficiario','Titular'),tenure:integerField('Antigüedad en años',3,0,100),dependants:integerField('Dependientes o empleados',2,0,1e6),
 income:amountField('Ingresos o ventas mensuales HNL',35000,1),other:amountField('Otros ingresos'),expenses:amountField('Gastos o costes HNL',17000),
 wealth:amountField('Activos HNL',100000),liabilities:amountField('Deuda en otra entidad',5000),externalDue:amountField('Cuota externa HNL',400),
 bank:choice('Entidad externa',bankList.slice(0,24)),arrears:integerField('Atraso externo en días',0,0,1000),
 incomeFX:choice('Moneda de ingreso',hub().money.map(x=>x.code)),digital:integerField('Preferencia digital %',60,0,100),tolerance:integerField('Sensibilidad a tasas %',50,0,100)
},p=>{const c=enroll(p);if(from===-1)return ()=>ownerSheet(c.id)});
function personSummary(id){
 const x=holder(id),firm=x.segment>=10,c=rating(x),a=accountsFor(id);
 return group([card('Ficha #'+x.id,line('Cliente',esc(x.name))+line('Segmento',catalogues.segments[x.segment])+line('Ciudad',zones[x.city])+line('Relación externa',esc(bankList[x.bank]))+
 line('Actividad',esc(x.job))+line('Antigüedad',x.tenure+' años')+line(firm?'Empleados':'Dependientes',x.dependants)+line('Satisfacción',pct(x.satisfaction))+line('Fidelidad',pct(x.loyalty))+line('Reclamos',x.complaints)+line('Margen registrado',L(x.profit))),
 card(firm?'Estado empresarial':'Presupuesto familiar',line('Activos declarados',L(x.wealth))+line('Pasivos externos',L(x.liabilities))+line('Patrimonio declarado',L(x.wealth-x.liabilities))+
 line('Ingresos',L(x.income+x.other))+line('Gastos',L(x.expenses))+line(firm?'EBITDA aproximado':'Excedente',L(x.income-x.expenses))+line('Saldo disponible mensual',L(c.free))+line('Crédito interno',L(c.ead))+line('Ahorros',L(totalOf(a,v=>v.balance)))+
 line('Puntaje',num(c.score,3)+' %')+line('Beneficiario',esc(x.owner)))])+
 rowsOf('Cuenta|Producto|Saldo|Disponible',a,v=>[v.id,esc(v.p.name),L(v.balance),L(availableFunds(v))])+
 rowsOf('Mes|Ingreso|Egresos|Pago externo|Puntaje',x.history,r=>[date(r.t),L(r.income),L(r.expenses),L(r.due),num(r.score,3)]);
}
workflows.personView=id=>modal('Expediente',personSummary(id));
function clientsPage(){
 return panel('Registro único',command('Registrar cliente','person',0,'primary')+command('Incorporar cohorte','cohort')+
 line('Clientes individuales',hub().people.length)+line('Población agregada',num(Math.max(0,s.clients-hub().people.length)))+
 rowsOf('N.º|Titular|Segmento|Ingreso|Cuentas|Puntaje|Acciones',hub().people,x=>[x.id,esc(x.name),catalogues.segments[x.segment],L(x.income),accountsFor(x.id).length,num(rating(x).score,3),command('Ficha','personView',x.id)+command('Datos','editPerson',x.id)+command(x.reviewRequired||x.validUntil<dayNo()?'Revisión pendiente':'Verificar identidad','kyc',x.id)+command('Cuenta','openClient',x.id)+command('Solicitud','requestLoan',x.id)]))+
 panel('Cohortes',rowsOf('Segmento|Clientes|Ahorro medio inicial|Capital captado',hub().cohorts,x=>[catalogues.segments[x.segment],num(x.n),L(x.avg),L(x.n*x.avg)]));
}
workflows.cohort=()=>form('Captar una cohorte',{segment:choice('Segmento',catalogues.segments),n:integerField('Clientes',100,1,1e6),avg:amountField('Depósito por persona',1200,1),acquisition:amountField('Coste por alta',25)},p=>{
 ensure(s.clients+p.n<=1e6,'Máximo del modelo agregado de un millón.');
 assertCoreLimit(round2(p.n*p.avg));
 s.clients+=p.n;s.dep[1]+=p.n*p.avg;s.cash+=p.n*p.avg;spend(p.n*p.acquisition);hub().cohorts.push(p);
});
const fixedDays=[7,15,30,60,90,120,180,270,360,365,540,720,1080,1800];
const allDeposits=[...catalogues.accounts,...fixedDays.map(x=>'Plazo fijo · '+x+' días'),'Plazo personalizado'];
const rateModes=['Fija','Igualar','Diferencial constante','Diferencial porcentual','Superar','Por debajo','Margen objetivo','Liquidez','Competencia','Riesgo','Rentabilidad'];
const rateRefs=['Corriente','Ahorro','Plazo fijo','Política','Crédito personal','Interbancaria','Exterior'];
const refRate=k=>k<3?reference('dr',k):[s.base,reference('lr',0),s.base+1.1,3+economy().risk][k-3];
function quoteRate(p,market=refRate(p.ref)){
 ensure(!p.mode||Number.isFinite(market),'Referencia sin dato válido.');
 const gap=p.delta;
 const raw=[p.rate,market,market+gap,market*(1+gap/100),market+Math.abs(gap),market-Math.abs(gap),
  p.active?s.dr[2]+gap:s.lr[0]-gap,market+gap+(100-liquidity())*.01,
  totalOf(hub().rivals,x=>x.rate)/hub().rivals.length+gap,market+gap+economy().risk/2,
  market+gap+(s.reports[0]?.net<0?-.5:.1)][p.mode];
 const step=clamp((raw-p.rate)*p.speed/100,-p.limit,p.limit);
 return round2(clamp(p.rate+step,p.min,p.max));
}
function rateFields(active=false){return {mode:choice('Regla de ajuste',rateModes),ref:choice('Referencia',rateRefs,active?4:2),
 rate:amountField('Tasa inicial %',active?15:4,0,100),delta:amountField('Diferencial · puntos porcentuales o % relativo',0,-100,100),min:amountField('Piso %',0,0,100),max:amountField('Techo %',active?45:25,0,100),
 every:integerField('Revisar cada N meses',1,1,120),speed:amountField('Velocidad %',100,0,100),limit:amountField('Movimiento máximo en puntos',100,0,100),
 delay:integerField('Meses hasta primera revisión',1,1,120),manual:choice('Requiere autorización',yesNo)}}
function initRate(p){
 if(!p.mode){p.min=Math.min(p.min,p.rate);p.max=Math.max(p.max,p.rate)}
 ensure(p.min<=p.rate&&p.rate<=p.max,'La tasa inicial debe estar entre el piso y el techo.');
 return {...p,prev:p.rate,next:s.t+p.delay};
}
function updateRate(p){
 if(!p.mode||p.next>s.t+1)return;
 const proposed=quoteRate(p);p.next=s.t+1+p.every;
 if(p.manual)p.proposed=proposed;
 else{p.prev=p.rate;p.rate=proposed}
}
const rateTargets=['Depósitos generales','Créditos generales','Tarjetas','Mercado monetario','Interbancario'];
workflows.follow=()=>form('Política de tasa',{target:choice('Cartera',rateTargets),...rateFields()},p=>{
 const q=initRate({...p,active:p.target>0,id:idNext(),signedDay:dayNo()});(hub().oldRates??=[]).push(...hub().rates.filter(x=>x.target===q.target));hub().rates=hub().rates.filter(x=>x.target!==q.target);hub().rates.push(q);setTarget(q);
});
function setTarget(p){
 if(!p.target){s.dr[2]=p.rate;s.gaps.dr[2]=p.rate-refRate(2)}
 if(p.target===1){s.lr[0]=p.rate;s.gaps.lr[0]=p.rate-refRate(4)}
 if(p.target===2)for(const x of s.plastic.plans)x.apr=p.rate;
}
function reviewRates(){
 for(const p of hub().rates){updateRate(p);setTarget(p)}
 for(const a of s.retail.accounts)if(a.conditions){
  updateRate(a.conditions);
  if(a.p.category!==9)a.current=a.conditions.rate;
 }
 for(const x of s.loans)if(x.pricing){updateRate(x.pricing);x.rate=x.pricing.rate}
}
const pricePolicies=()=>[...hub().rates,...s.retail.accounts.map(x=>x.conditions).filter(Boolean),...s.loans.map(x=>x.pricing).filter(Boolean)];
workflows.approveRate=id=>confirmValley('Autorizar revisión',()=>{
 const p=byId(pricePolicies(),id);ensure(p.proposed!==undefined,'Ya aplicado.');p.prev=p.rate;p.rate=p.proposed;delete p.proposed;
 if(p.target!==undefined)setTarget(p);
 for(const a of s.retail.accounts)if(a.conditions===p&&!a.p.peg)a.current=p.rate;
 for(const x of s.loans)if(x.pricing===p)x.rate=p.rate;
});
function ratePage(){
 return panel('Seguimiento de mercado',command('Vincular cartera','follow',0,'primary')+empty('El diferencial se conserva al alcanzar los límites. La variación financiera proyectada usa los saldos vigentes durante un mes, sin crecimiento.')+
 rowsOf('Producto|Modalidad|Antes|Actual|Mercado|Diferencial|Piso|Techo|Revisión|Impacto mensual|Autorización',pricePolicies(),p=>{
 const balance=p.target===0?s.dep[2]:p.target===1?credit()-creditCardsBalance():p.target===2?creditCardsBalance():p.target===3?bonds():p.target===4?debt():
 s.retail.accounts.find(a=>a.conditions===p)?.balance??s.loans.find(x=>x.pricing===p)?.amount??0;
 return [esc(p.name||rateTargets[p.target]),!p.mode?'Fija':p.manual?'Vinculada con revisión':'Vinculada automática',pct(p.prev),pct(p.rate),p.mode?pct(refRate(p.ref)):'—',p.mode?num(p.delta,2):'—',p.mode?pct(p.min):'—',p.mode?pct(p.max):'—',p.mode?date(p.next):'—',
 L(balance*(quoteRate(p)-p.rate)/1200*(p.active&&p.target!==4?1:-1)),p.proposed===undefined?rateModes[p.mode]:command('Aplicar '+pct(p.proposed),'approveRate',p.id)]}))+
 panel('Incrementa · topes obligatorios',line('Mercado a plazo',pct(refRate(2)))+line('Básica',pct(marketCap(1)))+line('Élite',pct(marketCap(2)))+link('Productos y tasas',4));
}
workflows.contractDetails=id=>form('Contrato de depósito',{kind:choice('Producto',allDeposits),balance:amountField('Importe inicial',10000,1),minimum:amountField('Saldo mínimo'),top:amountField('Máximo',1e8,1),
 days:integerField('Plazo personalizado en días',360,1,10000),currency:choice('Moneda',hub().money.map(x=>x.code)),physical:choice('Unidad del importe inicial',['Equivalente en HNL','Efectivo en moneda elegida']),beneficiary:inputText('Beneficiario',holder(id).owner),
 base:choice('Base de días',['360','365']),tax:amountField('Retención %',0,0,100),fee:amountField('Mantenimiento mensual'),withdraw:amountField('Coste por retiro'),free:integerField('Retiros gratis',1,0,1000),
 penalty:amountField('Cancelación anticipada %',1,0,100),renew:choice('Renovación automática',yesNo),...rateFields()},p=>registerContract(id,p,!!primaryOf(id)));
function openContract(id,data){
 const c=holder(id),p=initRate({...data,id:idNext(),name:allDeposits[data.kind]});
 checkPerson(c);
 const m=hub().money[p.currency||0];
 ensure(m,'Divisa no disponible.');
 if(p.physical){p.originalUnits=p.balance;p.balance=round2(p.balance*m.spot)}
 assertCoreLimit(p.balance);
 p.signedRate=p.rate;p.signedDay=dayNo();
 ensure(p.balance>=p.minimum&&p.balance<=p.top,'Monto fuera del rango.');
 const peg=p.kind===15?1:p.kind===16?2:0;
 const term=p.kind>=26?(fixedDays[p.kind-26]||p.days):0;
 const tariff=currentDepositFee(p.kind);
 ensure(p.balance>=tariff.open,'Apertura inferior al mínimo del producto.');
 ensure(!tariff.segment||tariff.segment===c.segment+1,'Segmento fuera del producto.');
 spend(tariff.acquisition);c.profit-=tariff.acquisition;
 const a={tariff,profit:-tariff.acquisition,id:++s.retail.serial,client:id,holder:c.name,conditions:p,balance:0,low:p.balance,prior:p.balance,current:p.rate,age:0,cardId:0,flow:0,last:0,recurring:0,
 p:{name:p.name,open:p.balance,minimum:p.minimum,rate:p.rate,top:peg?marketCap(peg):p.max,step:.25,category:peg?9:term?5:p.kind>=17?1:0}};
 if(peg){a.p.peg=peg;a.current=Math.min(a.current,a.p.top)}
 a.clienteId=id;a.openDay=dayNo();a.certificate=!!term;a.additional=!term&&operating(id).length>0;fundAccount(a,p,m);
 if(term)hub().terms.push({id:idNext(),account:a.id,start:dayNo(),until:workingDay(dayNo()+term),term,interest:0});
 return a;
}
function termOf(a){return hub().terms.find(x=>x.account===a.id)}
function accrueTerms(today){
 const h=hub();
 for(const t of [...h.terms]){
  if(today<=t.start)continue;
  const a=bankAccount(t.account),p=a.conditions;
  const prev=t.interest;t.interest=round2((t.raw??0)+a.balance*a.current/(p.base?36500:36000));t.raw=(t.raw??0)+a.balance*a.current/(p.base?36500:36000);
  s.expense+=t.interest-prev;
  if(today<t.until)continue;
  const tax=round2(t.interest*p.tax/100);h.tax+=tax;transactionLine(a,t.interest-tax,'Vencimiento');
  a.last=t.interest;t.interest=t.raw=0;
  if(p.renew||a.pledged){t.start=today;t.until=workingDay(today+t.term);p.renewedRate=a.current}
  else{h.terms.splice(h.terms.indexOf(t),1);a.current=p.rate=0;p.mode=0}
 }
}
function accountOperation(a,op,v){
 const p=a.conditions,t=termOf(a);
 if(op===0){a.blocked=!a.blocked;return}
 if(op===1){ensure(v<=a.balance-(a.reserved||0)&&!a.pledged,'Retención superior al disponible.');a.frozen=v;return}
 if(op===2){ensure(t&&!a.reserved&&!a.frozen,'Necesitás un plazo fijo libre.');a.pledged=!a.pledged;return}
 if(op===3){ensure(t,'No hay depósito a plazo activo.');p.renew=!p.renew;return}
 ensure(!a.blocked&&!a.pledged&&!a.reserved&&!a.frozen,'Fondos comprometidos.');
 ensure(!hub().merchants.some(m=>m.account===a.id&&m.active)&&!hub().plastic.some(x=>x.account===a.id&&!x.cancelled),'Desvinculá tarjetas y terminales.');
 ensure(!hub().orders.some(o=>(o.from===a.id||o.to===a.id)&&['Pendiente','En procesamiento','Devolución solicitada'].includes(o.state))&&!hub().merchants.some(m=>m.account===a.id&&m.pending.length),'Hay fondos en compensación.');
 const fee=t?round2(a.balance*p.penalty/100):0;
 pay(a.balance-fee+(a.unpaid||0));s.extra+=fee;
 archiveAccount(a);if(t){s.expense-=t.interest;hub().terms.splice(hub().terms.indexOf(t),1)}
 s.retail.accounts.splice(s.retail.accounts.indexOf(a),1);
}
workflows.controlAccount=id=>{
 const a=bankAccount(id),t=termOf(a);
 form('Controles de cuenta',{op:choice('Acción',['Bloquear o desbloquear','Fijar retención · cero libera','Pignorar o liberar','Alternar renovación','Cancelar y devolver fondos']),v:amountField('Retención HNL')},p=>accountOperation(a,p.op,p.v),
 line('Saldo',L(a.balance))+line('Moneda y unidades',esc(hub().money[a.conditions?.currency||0].code)+' '+num(a.units??a.balance/hub().money[a.conditions?.currency||0].spot,4))+line('Tasa contratada',pct(a.conditions?.signedRate??a.current)+' · '+(a.conditions?.mode?'Variable':'Fija'))+line('Margen neto registrado',L(a.profit||0))+line('TEA teórica mensual',pct(100*((1+a.current/1200)**12-1)))+line('Interés pendiente',L(a.unpaid||0))+line('Retenido',L((a.frozen||0)+(a.reserved||0)))+line('Beneficiario',esc(a.conditions?.beneficiary||a.holder))+
 (t?line('Vencimiento',when(t.until))+line('Devengado',L(t.interest))+line('Renovación',yesNo[+!!a.conditions.renew]):'')+
 rowsOf('Fecha|Movimiento|Importe|Saldo|Cambio|Unidades',a.moves||[],x=>[when(x.day),esc(x.label),L(x.v),L(x.total),x.rate?num(x.rate,4):'—',x.currency?esc(x.currency)+' '+num(x.qty,4):'—']));
};
function accountPage(){return unifiedAccounts()}
function controlPanel(){
 return panel('Disponibilidad y depósitos a plazo',command('Tarifas de captación','tariff')+command('Pagar retenciones','chargeTax')+line('Retenciones pendientes',L(hub().tax))+rowsOf('Cuenta|Titular|Producto|Contable|Disponible|Interés|Estado|Gestión',s.retail.accounts,a=>[a.id,esc(a.holder),esc(a.p.name),L(a.balance),L(spendable(a)),pct(a.current),a.blocked?'Bloqueada':a.pledged?'Pignorada':termOf(a)?'A plazo':'Activa',command('Estado y controles','controlAccount',a.id)]));
}
function spendable(a){return termOf(a)||a.pledged?0:availableFunds(a)}
function peopleMonth(){
 for(const x of hub().people){
  const m=economy();if(x.auto&&!x.reviewRequired&&(!x.validUntil||x.validUntil>=dayNo()))clientBehavior(x);
  if(x.auto&&randomValley()<m.unemployment/1500){x.income=round2(x.income*.8);x.satisfaction-=5}
  else if(x.auto&&(s.t+1)%12===0)x.income=round2(x.income*(1+m.inflation/100));
  x.satisfaction=clamp(x.satisfaction+(s.trust-70)/30-x.complaints*.2,0,100);
  x.loyalty=clamp(.85*x.loyalty+.15*x.satisfaction,0,100);
  const a=accountsFor(x.id).find(v=>v.conditions&&!v.blocked&&!v.pledged&&!termOf(v));
  if(x.auto&&a&&!x.reviewRequired&&(!x.validUntil||x.validUntil>=dayNo())){
   let incentive=(a.current-refRate(1))*x.tolerance;
   if(expert()){
    incentive=x.nextDepositFlow||0;
    const group=x.segment%3;
    x.nextDepositFlow=round2(x.income*demandSignal(group,a.current)*(.5+x.tolerance/100));
   }
   const v=round2(clamp((x.income*(1+(x.seasonal||0)*.01*Math.sin(s.t*Math.PI/6))-x.expenses-x.externalDue)*(x.saving??4)*.01+incentive,-Math.min(spendable(a),Math.max(0,s.cash)),Math.max(0,a.conditions.top-a.balance)));
   if(v){transactionLine(a,v,'Flujo del titular');s.cash+=v}
  }
  if(x.loyalty<35)x.bank=(x.bank+1)%24;
  x.history.unshift({t:s.t,income:x.income,expenses:x.expenses,due:x.externalDue,score:rating(x).score});
  archiveOverflow(x.history,60,'cliente'+x.id);
 }
}
// Las modificaciones de tarifa no cambian contratos ya firmados.
const depositDefaults={open:1,average:0,tier:0,bonus:0,inactive:0,insufficient:0,acquisition:0,operation:0,service:0,technology:0,card:0,budget:0,margin:2,frequency:1,segment:0};
function currentDepositFee(kind){
 const version=(hub().depositFees||[]).filter(x=>x.kind===kind&&x.start<=dayNo()).sort((a,b)=>b.start-a.start||b.id-a.id)[0];
 return {...depositDefaults,...(version||hub().settings['deposit'+kind])};
}
workflows.tariff=()=>form('Producto de captación',{kind:choice('Producto',allDeposits)},({kind})=>()=>{
 const p=currentDepositFee(kind);
 form('Nuevas aperturas · '+allDeposits[kind],{
 start:integerField('Reemplazar desde día de partida',dayNo(),dayNo(),999999),
 segment:choice('Segmento objetivo',['Todos',...catalogues.segments],p.segment),open:amountField('Mínimo de apertura',p.open),average:amountField('Promedio requerido',p.average),
 tier:amountField('Umbral de saldo escalonado',p.tier),bonus:amountField('Tasa adicional en puntos',p.bonus,0,20),
 inactive:amountField('Inactividad mensual',p.inactive),insufficient:amountField('Saldo insuficiente',p.insufficient),
 acquisition:amountField('Adquisición por alta',p.acquisition),operation:amountField('Operación mensual',p.operation),
 service:amountField('Atención',p.service),technology:amountField('Tecnología',p.technology),card:amountField('Tarjeta',p.card),
 budget:amountField('Presupuesto comercial',p.budget),margin:amountField('Margen objetivo %',p.margin,0,100),frequency:integerField('Capitalizar cada N meses',p.frequency,1,12)
 },q=>{(hub().depositFees??=[]).push({...q,t:s.t,kind,id:idNext()})},empty('El plazo fijo liquida al vencimiento. Incrementa respeta su techo incluso con bonificaciones.'));
});
function retailClose(a){
 const p=a.conditions,f=a.tariff||depositDefaults,customer=holder(a.client);
 const avg=a.balanceDays?a.balanceSum/a.balanceDays:a.balance;
 a.lastAverage=avg;
 if(a.recurring){
  const gross=round2(a.recurring*(a.p.category===7?s.fx:1)),net=round2(gross*(a.payroll||a.p.category===7?.15:1));
  transactionLine(a,net,a.payroll?'Planilla neta':'Aporte mensual');s.cash+=net;
 }
 const active=(a.moves||[]).some(x=>x.day>dayNo()-monthDays()&&!/Intereses|Mantenimiento/.test(x.label));
 const charge=Math.min(Math.max(0,spendable(a)),p.fee+(!active?f.inactive:0)+(a.low<p.minimum||avg<f.average?f.insufficient:0));
 if(charge){transactionLine(a,-charge,'Mantenimiento');s.extra+=charge}
 const monthly=f.service+f.operation+f.technology+f.card;
 cost(monthly);customer.profit+=charge-monthly;
 a.profit=(a.profit||0)+charge-monthly;
 a.withdrawals=0;a.age++;
 if(termOf(a))return;
 const rate=Math.min(a.p.peg?a.p.top:p.max,a.current+(f.tier&&avg>=f.tier?f.bonus:0));
 const interest=a.low>=p.minimum&&avg>=f.average?round2(avg*rate*(a.balanceDays||monthDays())/(p.base?36500:36000)):0;
 a.unpaid=round2((a.unpaid||0)+interest);s.expense+=interest;a.profit-=interest;customer.profit-=interest;
 if(a.age%f.frequency===0&&a.unpaid){
  const tax=round2(a.unpaid*p.tax/100);hub().tax+=tax;
  transactionLine(a,a.unpaid-tax,'Intereses netos');a.last=a.unpaid;a.unpaid=0;
 }
 if(a.p.category===9)a.current=Math.min(a.p.top,a.low>=a.prior&&a.low>=p.minimum?round2(a.current+a.p.step):p.rate);
 a.prior=a.low;a.low=a.balance;a.balanceSum=a.balanceDays=0;
}
workflows.chargeTax=()=>confirmValley('Liquidar retenciones fiscales',()=>{pay(hub().tax);hub().tax=0},'Se pagará '+L(hub().tax)+' del pasivo fiscal.');
workflows.editPerson=id=>{
 const x=holder(id);
 form('Datos de relación',{
 group:inputText('Grupo económico',x.group||x.name),education:inputText('Educación o actividad',x.education||'Profesional'),civil:inputText('Estado civil o tipo social',x.civil||'Individual'),
 gender:inputText('Género o naturaleza jurídica',x.gender||'Sin especificar'),taxNumber:inputText('Identificación simulada',x.taxNumber||'VAL-'+id),authorized:inputText('Firmantes',x.authorized||x.name),
 owners:inputText('Accionistas o beneficiarios',x.owners||x.owner),income:amountField('Ingreso o ventas mensuales',x.income,1),expenses:amountField('Gastos',x.expenses),
 receivables:amountField('Cuentas por cobrar',x.receivables||0),payables:amountField('Cuentas por pagar',x.payables||0),inventory:amountField('Inventario',x.inventory||0),
 seasonal:amountField('Variación estacional %',x.seasonal||0,0,90),saving:amountField('Propensión al ahorro %',x.saving??4,0,100),
 auto:choice('Comportamiento autónomo',yesNo,x.auto||0)},p=>editIdentity(x,p));
};
function clientBehavior(x){
 const ex=x.income-x.expenses-x.externalDue;
 if(x.satisfaction<45&&randomValley()<.2){x.complaints++;hub().claims.push({id:idNext(),day:dayNo(),name:x.name,kind:2,details:'Coste y tiempo de atención',closed:false})}
 if(x.loyalty<30&&x.bank!==0)x.bank=0;
 if(ex<0||randomValley()<.03){
  if(!hub().queue.some(q=>q.client===x.id&&['Autorizada','Pendiente'].includes(q.state))){
   try{submitLoan(x.id,{kind:x.segment>=10?43:0,amount:round2(Math.max(1000,x.income*.4)),term:24,method:0,grace:0,pledge:0,upfront:0,rate:s.lr[0],ref:4,delta:0,mode:0,min:0,max:100,delay:1,speed:100,limit:1,every:1,manual:0,currency:0,deferred:1})}
   catch(e){record('Solicitud de '+x.name+' · '+e.message,0,'Clientes')}
  }
 }
}
