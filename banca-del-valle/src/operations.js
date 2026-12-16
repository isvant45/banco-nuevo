function teller(p){
 if(p.action!==2)assertCoreLimit(p.amount);
 const h=hub(),slot=['vault','atm','till'][p.where];
 ensure(!h.pendingCount||p.where!==2&&p.action<2,'Revisá el arqueo pendiente.');
 if(p.action===0){pay(p.amount);h[slot]+=p.amount}
 if(p.action===1){ensure(h[slot]>=p.amount,'Efectivo insuficiente.');s.cash+=p.amount;h[slot]-=p.amount}
 if(p.action===2){ensure(!h.open,'Caja abierta.');h.open=true}
 if(p.action===3){ensure(h.open,'Abrí la caja antes del arqueo.');h.open=false;if(cents(p.amount)!==cents(h.till))h.pendingCount={amount:p.amount,before:h.till,maker:s.ceo,id:idNext(),branch:s.branches[0]}}
}
workflows.cashbox=()=>form('Traslado y arqueo',{action:choice('Acción',['Abastecer','Regresar a tesorería','Abrir ventanilla','Cerrar y arquear ventanilla']),where:choice('Destino del traslado',['Bóveda','Cajeros','Ventanilla']),amount:amountField('Importe o efectivo contado HNL',10000)},teller);
function paymentWindow(kind,to,delay){
 const start=dayNo()+delay,hour=delay?0:s.desk.hour;
 if(to)return {due:start,window:0,rail:'Interna'};
 const realtime=kind===25,slots=realtime?[Math.max(8,hour)]:[10,14,17];
 const day=workingDay(start),window=slots.find(t=>t>=hour&&t<=(realtime?16:17));
 const same=day===start&&window!==undefined;
 return {due:same?day:workingDay(start+(day===start?1:0)),window:same?window:realtime?8:10,rail:realtime?'Bruta':'Compensación'};
}
function queueTransfer(p){
 assertCoreLimit(p.amount);
 checkWriter();
 const h=hub(),a=bankAccount(p.from),b=p.to?bankAccount(p.to):null;
 const reference=p.reference.trim().toUpperCase();
 ensure(reference&&!s.desk.operations.some(x=>x.reference?.toUpperCase()===reference)&&!h.orders.some(x=>x.reference.toUpperCase()===reference),'Referencia duplicada.');
 ensure(a!==b&&p.amount>0&&p.amount<=spendable(a),'Saldo no disponible o mismo destino.');
 ensure(!b||(!b.blocked&&!termOf(b)),'Destino restringido.');
 ensure(p.to||p.kind!==7,'Elegí una cuenta de destino interna.');
 ensure(p.to||p.kind!==24||p.amount<=(h.settings.achLimit??1e6),'Excede el límite ACH simulado.');
 const o={...p,quote:orderQuote(p.amount,!p.requote),fxQuote:s.fx,reference,...paymentWindow(p.kind,p.to,p.delay),currency:'HNL',bank:p.to?s.name:bankList[p.receiver??0],
  maker:s.ceo,id:idNext(),day:dayNo(),state:'Pendiente',held:0,steps:['Creada','Validada','Reserva','Pendiente']};
 a.reserved=round2((a.reserved||0)+p.amount);h.orders.unshift(o);return o;
}
function changeOrder(o,status){o.state=status;o.steps.push(status)}
function authorize(o,actor='Control de pagos'){
 quoteOrder(o);
 ensure(o.state==='Pendiente'&&actor!==o.maker,'Orden procesada o sin segunda firma.');
 const a=bankAccount(o.from);ensure(!a.blocked&&a.reserved>=o.amount,'Cuenta bloqueada o reserva incompleta.');
 post('Antes de autorizar');
 a.reserved=round2(a.reserved-o.amount);transactionLine(a,-o.amount,'Orden #'+o.id);
 if(o.quote)o.quote.until=null;
 o.approver=actor;o.held=o.amount;changeOrder(o,'Autorizada');changeOrder(o,'En procesamiento');
 voucher('Orden a tránsito',o.reference,{['D'+a.id]:o.amount,settling:-o.amount},{actor});
}
function finishOrder(o,receipt='',reject=false){
 if(!reject)quoteOrder(o);
 ensure(o.state==='En procesamiento'&&o.held===o.amount,'Orden no liquidable.');
 const a=bankAccount(o.from),b=o.to&&s.retail.accounts.find(a=>a.id===o.to);
 if(!o.to){
  ensure(dayNo()>o.due||dayNo()===o.due&&s.desk.hour>=(o.window||0),'Aún no llegó la ventana de liquidación.');
  receipt=receipt.trim().toUpperCase();ensure(receipt&&!hub().orders.some(x=>x.receipt===receipt||x.refund?.receipt===receipt),'Falta confirmación externa o está repetida.');
  ensure(reject||s.cash>=o.amount,'Sin caja. Continúa en tránsito.');
 }else ensure(dayNo()>=o.due,'Orden programada para otra fecha.');
 post('Previo a compensación');
 const failed=reject||o.kind===5||o.to&&(!b||b.blocked||termOf(b)||b.balance+o.amount>(b.conditions?.top??Infinity));
 const target=failed?a:b;
 if(target)transactionLine(target,o.amount,(failed?'Devolución':'Abono')+' #'+o.id);else pay(o.amount,o.fxQuote??s.fx);
 o.held=0;o.receipt=receipt;o.settled=dayNo();
 if(!failed){if(!o.to)changeOrder(o,'Enviada');changeOrder(o,'Aceptada');if(o.rail!=='Bruta')changeOrder(o,'Compensada')}
 changeOrder(o,failed?'Devuelta':'Liquidada');
 voucher(o.state,o.reference,{settling:o.amount,[target?'D'+target.id:'cash']:-o.amount},{actor:o.to?'Compensación interna':'Red simulada'});
}
function reverseOrder(o){
 const a=bankAccount(o.from);
 if(o.state==='Pendiente'){a.reserved=round2(a.reserved-o.amount);changeOrder(o,'Cancelada');return}
 if(o.state==='En procesamiento'){
  post('Previo a cancelación');transactionLine(a,o.amount,'Anulación');o.held=0;changeOrder(o,'Cancelada');
  voucher('Cancelación',o.reference,{settling:o.amount,['D'+a.id]:-o.amount});return;
 }
 ensure(o.state==='Liquidada','No se puede revertir.');
 if(!o.to){
  o.refund={id:idNext(),reference:'DEV-'+o.id,requested:dayNo(),original:o.id,amount:o.amount};
  changeOrder(o,'Devolución solicitada');return;
 }
 const b=bankAccount(o.to);ensure(spendable(b)>=o.amount,'El receptor no dispone del importe.');
 post('Previo a reversión');transactionLine(b,-o.amount,'Reversión');transactionLine(a,o.amount,'Reversión');changeOrder(o,'Revertida');
 voucher('Reversión interna',o.reference,{['D'+b.id]:o.amount,['D'+a.id]:-o.amount});
}
function confirmRefund(o,receipt){
 receipt=receipt.trim().toUpperCase();
 ensure(o.state==='Devolución solicitada'&&o.refund?.original===o.id&&receipt.trim()&&!hub().orders.some(x=>x.receipt===receipt||x.refund?.receipt===receipt),'Devolución sin confirmar o duplicada.');
 const a=bankAccount(o.from);post('Previo a confirmación');
 o.refund.receipt=receipt;o.refund.day=dayNo();s.cash+=o.amount;
 transactionLine(a,o.amount,'Devolución '+o.refund.reference);changeOrder(o,'Revertida');
 voucher('Devolución externa confirmada',o.refund.reference,{cash:o.amount,['D'+a.id]:-o.amount},{actor:'Red simulada'});
}
workflows.networkAck=id=>{
 const o=byId(hub().orders,id),refund=o.state==='Devolución solicitada';
 form(refund?'Confirmar reintegro de otra entidad':'Respuesta de red simulada',{receipt:inputText('Folio externo único'),...refund?{}:{reject:choice('Resultado',['Confirmar liquidación','Rechazar'])}},p=>{
  if(refund)confirmRefund(o,p.receipt);else finishOrder(o,p.receipt,p.reject);
 },line('Orden '+esc(o.reference),L(o.amount))+line('Fecha y hora mínimas',when(o.due)+' · '+(o.window||0)+' h'));
};
function orderControls(o){
 const cmd=(t,c)=>command(t,c,o.id);
 return (o.state==='Pendiente'?(o.quote?.until!=null&&o.quote.until<dayNo()?cmd('Recotizar','requote'):cmd('Autorizar','authorize')):'')+
 (['Liquidada','Pendiente','En procesamiento'].includes(o.state)?cmd(!o.to&&o.state==='Liquidada'?'Solicitar devolución':'Revertir','reverse'):'')+
 (!o.to&&['En procesamiento','Devolución solicitada'].includes(o.state)?cmd('Respuesta de red','networkAck'):'');
}
workflows.payroll=()=>form('Planilla individual',{a:choice('Origen',acctNames()),batch:inputText('Referencia del lote'),items:inputText('Pares cuenta=importe separados por coma. Ej. 2=350,3=250')},payrollBatch);
function payrollBatch(p){
 const from=s.retail.accounts[p.a].id;
 let total=0;const pending=[],seen=new Set();
 for(const item of p.items.split(',')){
  const match=item.trim().match(/^(\d+)=(\d+(?:\.\d{1,2})?)$/);
  ensure(match,'Usá cuenta=importe por destinatario.');
  const to=Number(match[1]);ensure(to>0,'El lote exige un destino interno.');const reference=p.batch.toUpperCase()+'-'+to,amount=Number(match[2]);
  ensure(!seen.has(to),'Destino repetido en la instrucción.');seen.add(to);
  total=round2(total+amount);assertCoreLimit(total);
  const prev=hub().orders.find(x=>x.reference===reference);
  if(prev){ensure(prev.amount===amount&&prev.from===from&&prev.to===to,'Referencia incompatible.');continue}
  pending.push({from,to,reference,amount,kind:12,delay:0});
 }
 const key=p.batch.trim().toUpperCase(),instruction=JSON.stringify([from,p.items]);
 const batches=hub().batches??=[];
 const batch=batches.find(b=>b.key===key);
 ensure(!batch||batch.instruction===instruction,'El identificador de lote ya tiene otros datos.');
 if(!batch)batches.push({key,instruction,total,day:dayNo(),spot:s.fx});
 for(const order of pending)queueTransfer(order);
}
workflows.payOrder=()=>{
 ensure(s.retail.accounts.length,'Primero abrí una cuenta.');
 form('Orden de liquidación',{kind:choice('Canal',catalogues.orders,24),receiver:choice('Banco receptor externo',bankList),a:choice('Cuenta de origen',acctNames()),b:choice('Destino',['Otra entidad',...acctNames(),'Todas las demás cuentas']),amount:amountField('HNL por receptor',100,.01),delay:integerField('Programar en días',1,0,3650),reference:inputText('Referencia única','OP-'+(hub().serial+1)),requote:choice('Cambio HNL por USD',['Fijado al registrar','Válido hoy hasta autorizar']),auto:choice('Autorizar ahora',yesNo,1)},p=>{
 const a=s.retail.accounts[p.a],receivers=p.b===s.retail.accounts.length+1?s.retail.accounts.filter(x=>x!==a):[s.retail.accounts[p.b-1]];
 ensure(receivers.length,'Agregá otros destinatarios.');
 assertCoreLimit(round2(p.amount*receivers.length));
 for(const b of receivers){
  const o=queueTransfer({...p,reference:p.reference+(receivers.length>1?'-'+b.id:''),from:a.id,to:b?.id||0});
  if(p.auto){authorize(o);if(o.to&&dayNo()>=o.due)finishOrder(o)}
 }
 },empty('Se reserva el saldo hasta autorizar. Elegí todas las demás cuentas para un lote de pagos iguales. Los depósitos de terceros se reciben en Depósitos.'),'Confirmar',p=>{
 const a=s.retail.accounts[p.a],batch=p.b===s.retail.accounts.length+1;
 const same=!batch&&s.retail.accounts[p.b-1]===a;
 const count=batch?s.retail.accounts.length-1:1,available=spendable(a);
 let max=count>0?Math.floor(Math.min(cents(available),coreMaxCents())/count)/100:0;
 const total=round2(p.amount*Math.max(count,0));
 const facts='Disponible hoy: '+L(available)+' · '+count+' destino(s) · Total: '+L(total);
 if(same||!count)return {error:'Elegí un destino distinto a tu cuenta. '+facts};
 const targets=batch?s.retail.accounts.filter(x=>x!==a):s.retail.accounts.slice(p.b-1,p.b);
 if(p.b&&targets.some(x=>x.blocked||termOf(x)))return {error:'Hay un destino restringido. '+facts};
 if(!p.b&&p.kind===7)return {error:'Elegí una cuenta interna.'};
 if(!p.b&&p.kind===24){
  max=Math.min(max,hub().settings.achLimit??1e6);
  if(p.amount>(hub().settings.achLimit??1e6))return {error:'Excede el límite ACH simulado. '+facts,max};
 }
 if(p.amount>max)return {error:(total>coreMaxHNL()?'El lote supera el máximo de US$200 millones. ':'El saldo disponible no cubre la orden. ')+facts,max};
 return {text:facts+' · Disponible tras reservar: '+L(available-total)+' · Máximo por destino '+L(max)+' · '+(!p.b&&p.kind===24&&max===(hub().settings.achLimit??1e6)?'límite ACH':cents(available)<=coreMaxCents()?'saldo disponible':'techo general'),max};
 });
};
workflows.authorize=id=>confirmValley('Autorizar pago',()=>authorize(byId(hub().orders,id)));
workflows.reverse=id=>confirmValley('Cancelar o revertir',()=>reverseOrder(byId(hub().orders,id)));
function ordersPage(){
 const h=hub();
 return panel('Caja y compensación',line('Bóveda / cajeros',L(h.vault)+' / '+L(h.atm))+line(h.open?'Ventanilla abierta':'Ventanilla cerrada',L(h.till))+
 (h.pendingCount?command('Autorizar arqueo','verifyTeller'):'')+command('Mover efectivo','cashbox')+command('Nueva orden','payOrder',0,'primary')+command('Planilla individual','payroll')+empty('Supuesto de simulación en HNL · UTC−6. ACH por ventanas de 10, 14 y 17 h. BCH-TR bruto de 8 a 16 h. Las órdenes externas esperan confirmación. Para abono interno elegí una cuenta local.')+link('Cuentas',30)+
 rowsOf('Referencia|Canal|Origen|Destino|Fecha|Importe|Recorrido|Acción',h.orders,o=>[esc(o.reference),catalogues.orders[o.kind],o.from,o.to||esc(o.bank||'Externo'),when(o.due)+' · '+(o.window||0)+' h',L(o.amount),esc([...o.steps,o.receipt,o.refund?.receipt].filter(Boolean).join(' → ')),orderControls(o)]))+settlementCycles();
}
workflows.merchant=()=>{
 ensure(s.retail.accounts.length,'Abrí la cuenta del comercio.');
 form('Afiliación comercial',{name:inputText('Comercio'),account:choice('Cuenta',acctNames()),sector:choice('Sector',catalogues.sectors),type:choice('Terminal',catalogues.pos),
 volume:amountField('Ventas diarias HNL',3000,1),ticket:amountField('Compra media',200,1),fee:amountField('Comisión %',2,0,10),rent:amountField('Renta mensual',400),minimum:amountField('Facturación mínima',10000),inactive:amountField('Inactividad mensual',50),
 installation:amountField('Instalación',1500),maintenance:amountField('Mantenimiento y conexión',100),processing:amountField('Coste unitario',.3),delay:integerField('Liquidación en días',1,0,30),reserve:amountField('Reserva %',1,0,30)},p=>{
 const a=s.retail.accounts[p.account];ensure(!termOf(a)&&!a.blocked,'Cuenta restringida.');spend(p.installation);
 hub().merchants.push({...p,account:a.id,active:true,id:idNext(),profit:-p.installation,month:0,sales:0,count:0,pending:[],returns:0});
 });
};
function merchantDay(m,today){
 if(!m.active&&!m.pending.length)return;
 const a=bankAccount(m.account);
 if(m.active&&!a.blocked){
  const count=Math.floor(m.volume/m.ticket*(1+.2*Math.sin(today/30)+rand(-.2,.2)));
  const gross=round2(count*m.ticket),returns=round2(gross*(randomValley()<.025?.08:0)),sales=gross-returns;
  const fee=round2(sales*m.fee/100),proc=round2(count*m.processing),reserve=round2((sales-fee)*m.reserve/100);
  m.sales+=sales;m.month+=sales;m.count+=count;m.returns+=returns;m.profit+=fee-proc;
  recognizeSale(m,today,sales,fee,reserve,proc);
 }
 releaseSales(m,today);
}
function merchantClose(m){
 if(!m.active)return;
 const a=bankAccount(m.account),rent=m.rent+(m.month<m.minimum?m.inactive:0);
 if(spendable(a)>=rent){transactionLine(a,-rent,'Alquiler POS');s.extra+=rent;m.profit+=rent}else m.active=false;
 cost(m.maintenance);m.profit-=m.maintenance;
 if(m.month<m.minimum&&randomValley()<.3)m.active=false;
 m.month=0;
}
workflows.dropMerchant=id=>confirmValley('Retirar terminal',()=>byId(hub().merchants,id).active=false);
workflows.issueDebit=()=>{
 ensure(s.retail.accounts.length,'Abrí una cuenta primero.');
 form('Tarjeta de débito',{category:choice('Tipo',catalogues.debit),account:choice('Cuenta',acctNames()),daily:amountField('Límite diario',5000,1),cost:amountField('Emisión',80)},p=>{
 const a=s.retail.accounts[p.account];ensure(!termOf(a),'No se vincula débito a plazo fijo.');spend(p.cost);
 hub().plastic.push({...p,account:a.id,id:idNext(),until:dayNo()+1080,used:0,blocked:false,cancelled:false});
 });
};
workflows.debit=id=>form('Operar tarjeta de débito',{action:choice('Operación',['Compra','Bloqueo o desbloqueo','Cancelar','Renovar']),v:amountField('Importe',100,.01)},p=>{
 const x=byId(hub().plastic,id),a=bankAccount(x.account);ensure(!x.cancelled,'Tarjeta cancelada.');
 if(p.action===1)x.blocked=!x.blocked;
 else if(p.action===2)x.cancelled=true;
 else if(p.action===3){spend(x.cost);x.until=dayNo()+1080}
 else{if(x.last!==dayNo())x.used=0;ensure(!x.blocked&&dayNo()<x.until&&p.v<=spendable(a)&&x.used+p.v<=x.daily,'Saldo, límite, vigencia o bloqueo.');pay(p.v);transactionLine(a,-p.v,'Débito #'+id);x.used+=p.v;x.last=dayNo()}
});
workflows.cardTemplate=()=>form('Nueva categoría de crédito',{i:choice('Categoría',catalogues.cards),max:amountField('Límite HNL',50000,2700),cashback:amountField('Reintegro %',0,0,10),cut:integerField('Día de corte',20,1,28),minPay:amountField('Pago mínimo %',5,1,100),processing:amountField('Coste por transacción',1)},p=>{
 const plan=basePlan(p.i%4);ensure(p.max>=plan.min,'Revisá el límite inicial de esta categoría.');
 const tier=catalogues.cards[p.i];s.plastic.plans.push({...plan,...p,tier,name:'Valle '+tier});cardLeads(s.plastic.plans.length-1);
});
function checkCardOperation(x,op,v){
 if([0,10,13].includes(op))return;
 assertCoreLimit(v);
 const {error}=inspectCredit(x,op,v);ensure(!error,error);
}
function creditAction(x,op,v,category=0){
 checkCardOperation(x,op,v);
 const p=x.contract||s.plastic.plans[x.plan];x.authorized??=0;
 if(op===0)x.blocked=!x.blocked;
 if(op===1){ensure(!x.blocked&&v<=cardCapacity(x),'Sin cupo disponible.');x.authorized=round2(x.authorized+v);x.authorizedUntil=dayNo()+7}
 if(op===2){
  ensure((!x.authorizedUntil||dayNo()<x.authorizedUntil)&&!x.blocked&&v<=x.authorized,'Revisá autorización.');pay(v);x.authorized=round2(x.authorized-v);
  x.balance=round2(x.balance+v);x.spent=round2(x.spent+v);trackPurchase(x,v);spend(rewardPurchase(x,p,v,category)+(p.processing||0));
 }
 if(op===3){ensure(v<=x.authorized,'Excede lo autorizado.');x.authorized=round2(x.authorized-v)}
 if(op===4||op===5){
  ensure(v<=x.balance,'Importe mayor al saldo.');
  if(op===5){ensure(v<=x.spent,'Reembolso fuera del ciclo.');x.spent=round2(x.spent-v);trackPurchase(x,-v);undoReward(x,p,v)}
  x.balance=round2(x.balance-v);s.cash+=v;appliedCardPayment(x,v);
 }
 if(op===6){if(x.client&&v>x.limit){const c=holder(x.client);checkPerson(c);ensure(v<=3*(c.income-c.expenses-c.externalDue)&&!x.overdue,'Capacidad insuficiente')}ensure(v>=round2(x.balance+x.authorized)&&v<=p.max,'Límite fuera del rango.');x.limit=v}
 cardRecord(x,['Bloqueo actualizado','Autorización','Liquidación','Reversión','Pago','Devolución','Nuevo límite'][op]+' · '+L(v));
}
workflows.operateCredit=id=>{const x=byId(s.plastic.accounts,id);return form('Operar tarjeta · '+x.name,{op:choice('Acción',['Bloquear o desbloquear','Autorizar compra','Liquidar compra','Revertir autorización','Registrar pago','Devolución o contracargo','Modificar límite','Adelanto de efectivo','Cuotas sin interés','Extrafinanciamiento','Reponer tarjeta','Abrir reclamo','Reconocer fraude','Emitir adicional']),v:amountField('Monto HNL',100,.01),category:choice('Rubro',['General','Supermercado','Transporte']),term:integerField('Cuotas',6,1,60)},p=>cardFinance(x,p),cupMeter(x),'Confirmar operación',p=>inspectCredit(x,p.op,p.v));};
function merchantPage(){
 return panel('Adquirencia',command('Afiliar comercio','merchant',0,'primary')+
 rowsOf('Comercio|Terminal|Ventas|Operaciones|Ticket|Devoluciones|Neto|Estado',hub().merchants,m=>[esc(m.name),catalogues.pos[m.type],L(m.sales),m.count,L(m.sales/Math.max(1,m.count)),L(m.returns),L(m.profit),m.active?command('Retirar','dropMerchant',m.id):'Baja']))+
 merchantLedger()+panel('Débito',command('Emitir débito','issueDebit')+rowsOf('N.º|Producto|Cuenta|Estado|Acción',hub().plastic,x=>[x.id,catalogues.debit[x.category],x.account,x.cancelled?'Cancelada':x.blocked?'Bloqueada':when(x.until),x.cancelled?'':command('Operar','debit',x.id)]))+
 panel('Autorizaciones de crédito',command('Nueva categoría','cardTemplate')+command('Emitir a cliente','assignCredit')+s.plastic.plans.map((p,i)=>command('Condiciones · '+esc(p.tier),'program',i)).join('')+link('Emisión y membresías',18)+rowsOf('Titular|Límite|Disponible|Autorizado|Saldo|Mínimo|Vence|Estado|Acción',s.plastic.accounts,x=>[esc(x.name),L(x.limit),L(cardCapacity(x)),L(x.authorized||0),L(x.balance),L(x.statement?.min||0),x.statement?when(x.statement.due):'—',x.overdue?'Mora':x.blocked?'Bloqueada':'Activa',command('Operar','operateCredit',x.id)]));
}
workflows.assignCredit=()=>{
 ensure(hub().people.length,'Registrá primero un titular.');
 form('Crédito por titular',{person:choice('Titular',customerNames()),plan:choice('Categoría',s.plastic.plans.map(p=>p.name)),score:integerField('Puntaje simulado de tarjeta · escala 300 a 850',750,300,850),limit:amountField('Límite HNL',20000,100),automatic:choice('Consumos y pagos simulados',yesNo)},p=>{
 const c=hub().people[p.person],bank=s.plastic,plan=bank.plans[p.plan];
 ensure(plan.mode!==2,'Emisión pausada.');
 const lead={name:c.name,clienteId:c.id,client:c.id,id:++bank.seq,t:s.t,plan:p.plan,gross:c.income,score:p.score,manual:!p.automatic};
 bank.queue.push(lead);issueCard(lead,p.limit);spend(plan.issueCost||0);
 });
};
workflows.program=id=>{
 const p=s.plastic.plans[id];
 form('Condiciones de la tarjeta',{cut:integerField('Corte mensual',p.cut??20,1,28),grace:integerField('Gracia después del corte en días',p.grace??15,0,60),
 minPay:amountField('Pago mínimo %',p.minPay??5,0,100),late:amountField('Mora anual %',p.late??12,0,100),advance:amountField('Comisión por adelanto %',p.advance??3,0,100),
 cashback:amountField('Reintegro %',p.cashback??0,0,100),processing:amountField('Procesamiento por compra',p.processing??0),issueCost:amountField('Coste de emisión',p.issueCost??0),
 replace:amountField('Reposición',p.replace??50),auto:choice('Revisión semestral del límite',yesNo,p.auto??0)},x=>Object.assign(p,x),
 empty('Los cambios de corte se aplican a estados futuros. La membresía y los puntos se editan en Tarjetas por categoría.'));
};
function creditStatements(today){
 for(const x of s.plastic.accounts){
  if(x.authorized&&x.authorizedUntil<=today){x.authorized=0;cardRecord(x,'Autorización vencida')}
  if(!x.manual)continue;
  const p=x.contract||s.plastic.plans[x.plan];
  if(x.until&&today>=x.until)x.blocked=true;
  if(s.dios&&x.statement?.due<=today&&x.statement.min>0)payGuaranteedCard(x);
  if(x.statement?.due<=today&&x.statement.min>0&&!x.statement.overdue){
   x.overdue=true;x.statement.overdue=true;x.blocked=true;
   cardRecord(x,'Mora · mínimo vencido '+L(x.statement.min));
  }
  if(today-serialDay(s.t,1)+1!==Math.min(monthDays(),p.cut??20)||x.cutDay===today)continue;
  x.cutDay=today;
  const parts=totalOf(x.splits||[],a=>Math.min(a.remaining,a.payment));
  x.statement={due:workingDay(today+(p.grace??15)),start:x.balance,min:round2(Math.min(x.balance,Math.max(parts,x.balance*(p.minPay??5)/100)))};
  (x.cuts??=[]).unshift({...x.statement,day:today});archiveOverflow(x.cuts,120,'cortes'+x.id);
  cardRecord(x,'Corte · vence '+when(x.statement.due)+' · mínimo '+L(x.statement.min));
 }
}
function appliedCardPayment(x,v){
 if(x.statement)x.statement.min=round2(Math.max(0,x.statement.min-v));
 if(x.overdue&&!x.statement?.min){x.overdue=false;x.blocked=false}
 for(const a of x.splits||[]){
  const paid=Math.min(v,a.remaining);a.remaining=round2(a.remaining-paid);v=round2(v-paid);
 }
 if(x.splits)x.splits=x.splits.filter(a=>a.remaining>0);
}
function cardFinance(x,p){
 const plan=s.plastic.plans[x.plan];
 if(p.op<=6)return creditAction(x,p.op,p.v,p.category);
 checkCardOperation(x,p.op,p.v);
 if(p.op===7||p.op===8||p.op===9){
  ensure(!x.blocked&&p.v<=cardCapacity(x),'Cupo insuficiente.');
  pay(p.v);x.balance=round2(x.balance+p.v);
  if(p.op===7)collect(round2(p.v*(plan.advance??3)/100));
  else{
   x.splits??=[];x.splits.push({remaining:p.v,payment:round2(p.v/p.term),interestFree:p.op===8});
   x.spent=round2(x.spent+p.v);trackPurchase(x,p.v);cardPoints(x,plan,p.v);
  }
 }else if(p.op===10){
  spend(plan.replace??50);x.until=dayNo()+1080;x.blocked=!!x.overdue;
 }else if(p.op===11){
  ensure(x.balance>=p.v,'Importe superior al saldo.');
  hub().claims.push({id:idNext(),name:x.name,kind:2,day:dayNo(),details:'Disputa de tarjeta '+L(p.v),closed:false});
 }else if(p.op===12){
  ensure(p.v<=x.balance,'Fraude mayor que el saldo.');x.balance=round2(x.balance-p.v);s.expense+=p.v;appliedCardPayment(x,p.v);x.blocked=true;
 }else{x.additional=(x.additional||0)+1;spend(plan.issueCost||0)}
 cardRecord(x,['Adelanto','Cuotas sin interés','Financiamiento','Reposición','Reclamo','Fraude asumido','Adicional'][p.op-7]+' · '+L(p.v));
}
