function teller(p){
 const h=hub(),slot=['vault','atm','till'][p.where];
 if(p.action===0){pay(p.amount);h[slot]+=p.amount}
 if(p.action===1){ensure(h[slot]>=p.amount,'Efectivo insuficiente.');s.cash+=p.amount;h[slot]-=p.amount}
 if(p.action===2){ensure(!h.open,'Caja abierta.');h.open=true}
 if(p.action===3){ensure(h.open,'Abrí la caja antes del arqueo.');const v=p.amount-h.till;h.till=p.amount;h.open=false;if(v<0)s.expense-=v;else s.extra+=v}
}
workflows.cashbox=()=>form('Traslado y arqueo',{action:choice('Acción',['Abastecer','Regresar a tesorería','Abrir ventanilla','Cerrar y arquear ventanilla']),where:choice('Destino del traslado',['Bóveda','Cajeros','Ventanilla']),amount:amountField('Importe o efectivo contado HNL',10000)},teller);
function queueTransfer(p){
 const h=hub(),a=bankAccount(p.from),b=p.to?bankAccount(p.to):null;
 ensure(!h.orders.some(x=>x.reference===p.reference),'Referencia duplicada.');
 ensure(a!==b&&p.amount>0&&p.amount<=spendable(a),'Saldo no disponible o mismo destino.');
 ensure(!b||(!b.blocked&&!termOf(b)),'Destino restringido.');
 const o={...p,id:idNext(),day:dayNo(),due:workingDay(dayNo()+p.delay),state:'Pendiente',held:0,steps:['Creada','Pendiente']};
 a.reserved=round2((a.reserved||0)+p.amount);h.orders.unshift(o);return o;
}
function changeOrder(o,status){o.state=status;o.steps.push(status)}
function authorize(o){
 ensure(o.state==='Pendiente','La orden ya cambió de estado.');
 const a=bankAccount(o.from);ensure(!a.blocked,'Cuenta bloqueada.');
 a.reserved=round2(a.reserved-o.amount);transactionLine(a,-o.amount,'Orden #'+o.id);
 o.held=o.amount;changeOrder(o,'Autorizada');changeOrder(o,'En procesamiento');
}
function finishOrder(o){
 const b=o.to&&s.retail.accounts.find(a=>a.id===o.to);
 ensure(o.state==='En procesamiento','Orden no liquidable.');
 if(o.kind===5||o.to&&(!b||b.blocked||termOf(b)||b.balance+o.amount>(b.conditions?.top??Infinity))){
  transactionLine(bankAccount(o.from),o.amount,'Devolución');changeOrder(o,'Devuelta');
 }else{
  if(!b&&s.cash<o.amount)return;
  changeOrder(o,'Compensada');
  if(b)transactionLine(b,o.amount,'Abono #'+o.id);else pay(o.amount);
  changeOrder(o,'Liquidada');
 }
 o.held=0;
}
function reverseOrder(o){
 const a=bankAccount(o.from);
 if(o.state==='Pendiente'){a.reserved=round2(a.reserved-o.amount);changeOrder(o,'Cancelada');return}
 if(o.state==='En procesamiento'){transactionLine(a,o.amount,'Anulación');o.held=0;changeOrder(o,'Cancelada');return}
 ensure(o.state==='Liquidada','No se puede revertir.');
 if(o.to){const b=bankAccount(o.to);ensure(spendable(b)>=o.amount,'El receptor no dispone del importe.');transactionLine(b,-o.amount,'Reversión')}
 else s.cash+=o.amount;
 transactionLine(a,o.amount,'Reversión');changeOrder(o,'Revertida');
}
workflows.payOrder=()=>{
 ensure(s.retail.accounts.length,'Primero abrí una cuenta.');
 form('Orden de liquidación',{kind:choice('Canal',catalogues.orders,24),a:choice('Cuenta de origen',acctNames()),b:choice('Destino',['Otra entidad',...acctNames(),'Todas las demás cuentas']),amount:amountField('HNL por receptor',100,.01),delay:integerField('Programar en días',1,0,3650),reference:inputText('Referencia única','OP-'+(hub().serial+1)),auto:choice('Autorizar ahora',yesNo,1)},p=>{
 const a=s.retail.accounts[p.a],receivers=p.b===s.retail.accounts.length+1?s.retail.accounts.filter(x=>x!==a):[s.retail.accounts[p.b-1]];
 ensure(receivers.length,'Agregá otros destinatarios.');
 for(const b of receivers){
  const o=queueTransfer({...p,reference:p.reference+(receivers.length>1?'-'+b.id:''),from:a.id,to:b?.id||0});
  if(p.auto){authorize(o);if(dayNo()>=o.due)finishOrder(o)}
 }
 },empty('Se reserva el saldo hasta autorizar. Elegí todas las demás cuentas para un lote de pagos iguales. Los depósitos de terceros se reciben en Depósitos.'));
};
workflows.authorize=id=>confirmValley('Autorizar pago',()=>authorize(byId(hub().orders,id)));
workflows.reverse=id=>confirmValley('Cancelar o revertir',()=>reverseOrder(byId(hub().orders,id)));
function ordersPage(){
 const h=hub();
 return panel('Caja y compensación',line('Bóveda / cajeros',L(h.vault)+' / '+L(h.atm))+line(h.open?'Ventanilla abierta':'Ventanilla cerrada',L(h.till))+
 command('Mover efectivo','cashbox')+command('Nueva orden','payOrder',0,'primary')+link('Cuentas',30)+
 rowsOf('Referencia|Canal|Origen|Destino|Fecha|Importe|Recorrido|Acción',h.orders,o=>[esc(o.reference),catalogues.orders[o.kind],o.from,o.to||'Externo',when(o.due),L(o.amount),esc(o.steps.join(' → ')),(o.state==='Pendiente'?command('Autorizar','authorize',o.id):'')+(['Liquidada','Pendiente','En procesamiento'].includes(o.state)?command('Revertir','reverse',o.id):'')]));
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
  m.pending.push({due:today+m.delay,v:round2(sales-fee-reserve)});if(reserve)m.pending.push({due:today+30,v:reserve});
  collect(fee);cost(proc);
 }
 for(const p of m.pending)if(p.due<=today){transactionLine(a,p.v,'Liquidación POS '+m.id);s.cash+=p.v}
 m.pending=m.pending.filter(p=>p.due>today);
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
function creditAction(x,op,v){
 const p=s.plastic.plans[x.plan];x.authorized??=0;
 if(op===0)x.blocked=!x.blocked;
 if(op===1){ensure(!x.blocked&&x.balance+x.authorized+v<=x.limit,'Sin cupo disponible.');x.authorized+=v}
 if(op===2){
  ensure(!x.blocked&&v<=x.authorized,'Revisá autorización.');pay(v);x.authorized=round2(x.authorized-v);
  x.balance=round2(x.balance+v);x.spent=round2(x.spent+v);cardPoints(x,p,v);spend(round2(v*(p.cashback||0)/100)+(p.processing||0));
 }
 if(op===3){ensure(v<=x.authorized,'Excede lo autorizado.');x.authorized=round2(x.authorized-v)}
 if(op===4||op===5){
  ensure(v<=x.balance,'Importe mayor al saldo.');
  if(op===5){ensure(v<=x.spent,'Reembolso fuera del ciclo.');x.spent=round2(x.spent-v);const reversed=Math.min(x.points,Math.floor(v/s.fx/p.usd));x.points-=reversed;x.annual=Math.max(0,x.annual-reversed)}
  x.balance=round2(x.balance-v);s.cash+=v;appliedCardPayment(x,v);
 }
 if(op===6){ensure(v>=x.balance+x.authorized&&v<=p.max,'Límite fuera del rango.');x.limit=v}
 cardRecord(x,['Bloqueo actualizado','Autorización','Liquidación','Reversión','Pago','Devolución','Nuevo límite'][op]+' · '+L(v));
}
workflows.operateCredit=id=>form('Autorización de tarjeta',{op:choice('Acción',['Bloquear o desbloquear','Autorizar compra','Liquidar compra','Revertir autorización','Registrar pago','Devolución o contracargo','Modificar límite','Adelanto de efectivo','Cuotas sin interés','Extrafinanciamiento','Reponer tarjeta','Abrir reclamo','Reconocer fraude','Emitir adicional']),v:amountField('Monto HNL',100,.01),term:integerField('Cuotas',6,1,60)},p=>cardFinance(byId(s.plastic.accounts,id),p));
function merchantPage(){
 return panel('Adquirencia',command('Afiliar comercio','merchant',0,'primary')+
 rowsOf('Comercio|Terminal|Ventas|Operaciones|Ticket|Devoluciones|Neto|Estado',hub().merchants,m=>[esc(m.name),catalogues.pos[m.type],L(m.sales),m.count,L(m.sales/Math.max(1,m.count)),L(m.returns),L(m.profit),m.active?command('Retirar','dropMerchant',m.id):'Baja']))+
 panel('Débito',command('Emitir débito','issueDebit')+rowsOf('N.º|Producto|Cuenta|Estado|Acción',hub().plastic,x=>[x.id,catalogues.debit[x.category],x.account,x.cancelled?'Cancelada':x.blocked?'Bloqueada':when(x.until),x.cancelled?'':command('Operar','debit',x.id)]))+
 panel('Autorizaciones de crédito',command('Nueva categoría','cardTemplate')+command('Emitir a cliente','assignCredit')+s.plastic.plans.map((p,i)=>command('Condiciones · '+esc(p.tier),'program',i)).join('')+link('Emisión y membresías',18)+rowsOf('Titular|Límite|Autorizado|Saldo|Mínimo|Vence|Estado|Acción',s.plastic.accounts,x=>[esc(x.name),L(x.limit),L(x.authorized||0),L(x.balance),L(x.statement?.min||0),x.statement?when(x.statement.due):'—',x.overdue?'Mora':x.blocked?'Bloqueada':'Activa',command('Operar','operateCredit',x.id)]));
}
workflows.assignCredit=()=>{
 ensure(hub().people.length,'Registrá primero un titular.');
 form('Crédito por titular',{person:choice('Titular',customerNames()),plan:choice('Categoría',s.plastic.plans.map(p=>p.name)),limit:amountField('Límite HNL',20000,100),automatic:choice('Consumos y pagos simulados',yesNo)},p=>{
 const c=hub().people[p.person],bank=s.plastic,plan=bank.plans[p.plan];
 ensure(plan.mode!==2,'Emisión pausada.');
 const lead={name:c.name,client:c.id,id:++bank.seq,t:s.t,plan:p.plan,gross:c.income,score:Math.round(300+5.5*rating(c).score),manual:!p.automatic};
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
  if(!x.manual)continue;
  const p=s.plastic.plans[x.plan];
  if(x.until&&today>=x.until)x.blocked=true;
  if(x.statement?.due<=today&&x.statement.min>0&&!x.statement.overdue){
   x.overdue=true;x.statement.overdue=true;x.blocked=true;
   cardRecord(x,'Mora · mínimo vencido '+L(x.statement.min));
  }
  if(today-serialDay(s.t,1)+1!==Math.min(monthDays(),p.cut??20)||x.cutDay===today)continue;
  x.cutDay=today;
  const parts=totalOf(x.splits||[],a=>Math.min(a.remaining,a.payment));
  x.statement={due:workingDay(today+(p.grace??15)),start:x.balance,min:round2(Math.min(x.balance,Math.max(parts,x.balance*(p.minPay??5)/100)))};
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
 if(p.op<=6)return creditAction(x,p.op,p.v);
 if(p.op===7||p.op===8||p.op===9){
  ensure(!x.blocked&&p.v<=x.limit-x.balance-(x.authorized||0),'Cupo insuficiente.');
  pay(p.v);x.balance=round2(x.balance+p.v);
  if(p.op===7)collect(round2(p.v*(plan.advance??3)/100));
  else{
   x.splits??=[];x.splits.push({remaining:p.v,payment:round2(p.v/p.term),interestFree:p.op===8});
   x.spent=round2(x.spent+p.v);cardPoints(x,plan,p.v);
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
