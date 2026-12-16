// Opción de simulación por partida. La aprobación no modifica la caja.
function diosButton(){
 return s.ended?'':command(s.dios?'Dios · activo':'Dios','dios',0,s.dios?'primary':'');
}
workflows.dios=()=>confirmValley(s.dios?'Desactivar modo Dios':'Activar modo Dios',()=>{
 s.dios=!s.dios;
 if(s.dios){
  for(const a of s.plastic.accounts)if(a.overdue||a.statement?.overdue)payGuaranteedCard(a);
  for(const x of [...s.loans])if(x.managed&&x.arrears)catchUpLoan(x);
  reviewCards();guaranteedApplications();
 }
 log('Modo Dios '+(s.dios?'activado':'desactivado'));
},s.dios?'Se reanudan la evaluación y el riesgo normales. Se conservan las operaciones realizadas.':
 'Se aplica a toda esta partida. Aprueba solicitudes pendientes y nuevas. Las tarjetas activas consumen el 70 % del cupo al mes y pagan todo. Los préstamos pagan cada cuota completa. Se mantienen los requisitos educativos, límites, fondos y bloqueos de seguridad.');
function catchUpLoan(x){
 // Cobrar vencimientos anteriores con las condiciones del contrato, sin borrar el historial.
 const missed=Math.min(x.arrears,x.term);
 release(x);
 for(let i=0;i<missed&&x.amount>0;i++){
  const v=installment(x),fees=(v.fee||0)+(v.tax||0)+(v.insurance||0);
  x.amount=round2(x.amount+(v.accrued||0)-v.principal);
  s.cash+=v.principal+v.interest+fees;
  s.extra+=v.interest+(v.accrued||0)+(v.fee||0);
  hub().tax+=v.tax||0;
  if(v.insurance)hub().loanPremium=(hub().loanPremium||0)+v.insurance;
  x.term--;if(x.grace)x.grace--;
  x.paid?.push({...v,amount:x.amount,t:s.t,regularized:true});
  vintageMove(x.folio,'interest',v.interest);
 }
 delete x.missed;x.lateCost=0;
 if(!x.amount)s.loans.splice(s.loans.indexOf(x),1);
 log('Dios · cuotas vencidas cobradas · CR-'+x.folio);
 post('Regularización CR-'+x.folio);
}
function checkGuaranteedFunds(amount,deposit=false,fee=0){
 const after=s.cash-fee-(deposit?0:amount);
 const balances=totalDeposits()+(deposit?amount:0);
 ensure(after>=balances*simReg().reserve/100&&100*(after+.85*bonds())>=simReg().liquidity*liquidityBase(balances),'Falta liquidez libre tras reservar el mínimo regulatorio');
}
function guaranteedApplications(){
 for(const x of [...s.pending])autoReview(x);
 post('Créditos · Dios');
 for(const q of hub().queue)if(q.state==='Pendiente'||q.state==='Autorizada'&&q.expiry>=dayNo())guaranteedCredit(q);
}
function guaranteedCredit(q){
 if(q.state==='Pendiente')sanction(q);
 q.approver='Dios';
 try{
  checkDisbursement(q);
  checkGuaranteedFunds(q.amount,!!q.destination,q.offer?.processing||0);
 }catch(err){
  q.reason='Aprobada · desembolso pendiente · '+err.message;return;
 }
 decideLoan(q,true);
}
function payGuaranteedCard(a){
 const amount=a.balance;
 a.balance=0;s.cash+=amount;
 appliedCardPayment(a,amount);
 if(a.statement){a.statement.overdue=false;a.statement.min=0}
 if(amount){
  a.earlyPayment=(a.earlyMonth===s.t?a.earlyPayment:0)+amount;a.earlyMonth=s.t;
  post('Pago total de tarjeta #'+a.id);
 }
}
function trackPurchase(a,v){
 a.monthSpend=round2(Math.max(0,(a.spendMonth===s.t?a.monthSpend:0)+v));a.spendMonth=s.t;
}
function guaranteedSpend(a){
 const used=a.spendMonth===s.t?a.monthSpend:0;
 return a.blocked?0:round2(Math.max(0,Math.min(a.limit-(a.authorized||0),round2(a.limit*.7)-used)));
}
function guaranteedStatus(){
 if(!s.dios)return '';
 const pending=s.pending.filter(x=>x.waiting).map(x=>[x.name,x.waiting]);
 for(const q of hub().queue)if(q.state==='Autorizada'&&q.approver==='Dios')pending.push(['#'+q.id,q.reason]);
 return panel('Dios · pagos garantizados',empty('Aprobación automática · cuotas completas · consumo mensual objetivo del 70 % y pago total. Las compras manuales cuentan para la meta.')+
 (pending.length?'<details><summary>Desembolsos pendientes · '+pending.length+'</summary>'+rowsOf('Crédito aprobado|Motivo',pending,x=>x.map(esc))+'</details>':'')+
 (s.plastic.accounts.length?'<details><summary>Último cierre de tarjetas</summary>'+rowsOf('Tarjeta|Cupo|Consumo del mes|Pago total|Saldo actual',s.plastic.accounts,a=>[masked(a.id),L(a.limit),L(a.lastSpend),a.lastFullPayment===undefined?'—':L(a.lastFullPayment),L(a.balance)])+'</details>':''));
}
