const CORE_USD_LIMIT=200000000;
const coreMaxCents=(spot=s.fx)=>CORE_USD_LIMIT*cents(spot);
const coreMaxHNL=()=>coreMaxCents()/100;
function assertCoreLimit(amount,spot=s.fx){
 const v=cents(amount),max=coreMaxCents(spot);
 ensure(Number.isFinite(amount)&&Number.isSafeInteger(v)&&Number.isSafeInteger(max)&&max>0&&amount>=0&&v<=max,
 'Máximo por operación: US$200,000,000 · '+L(max/100)+' al tipo de cambio simulado.');
}
const coreRoles=['Crédito y Riesgos','Finanzas · CFO','Operaciones · COO','Mercadeo · CMO','Asesoría al cliente'];
const coreMandates=[
 'Evalúa expedientes contra facultades activas; aprueba, rechaza o escala con motivo.',
 'Paga obligaciones vencidas solo con caja excedente del encaje y dentro del tope.',
 'Liquida órdenes internas vencidas y revisa el encaje de las externas. La red debe confirmar el pago.',
 'Compara tu tasa contra el mercado y emite propuestas. No cambia contratos.',
 'Toma reclamos abiertos, asigna prioridad y fija una fecha de atención.'
];
const defaultDesk=()=>({enabled:[],budget:50000,batch:8,log:[]});
function coreDesk(){return hub().coreDesk??=defaultDesk()}
function coreRoleRecord(role,result,detail,ref='—',day=dayNo()){
 const list=coreDesk().log;
 list.unshift({role,result,detail,ref,day});
 if(list.length>250)list.pop();
}
function clientCreditRule(c,p,r){
 return hub().policies.find(x=>x.active&&x.kind===p.kind&&(!x.segment||x.segment===c.segment+1)&&
  x.min<=p.amount&&p.amount<=x.max&&r.score>=x.low&&r.score<=x.high&&p.term<=x.term&&
  100*(r.due+payment(p.amount,p.rate,p.term-p.grace))/(c.income+c.other)<=x.dti&&
  p.pledge*100>=x.ltv*p.amount&&r.ead+p.amount<=x.exposure&&r.pd*100<=x.risk&&r.raroc*100>=x.returnMin);
}
function evaluateDeskCredit(q,risk){
 if(q.state!=='Pendiente')return false;
 const c=holder(q.client),r=risk||rating(c,q.kind,q.amount,q.pledge,q.rate,q.term);
 const match=clientCreditRule(c,q,r);
 delete q.proposal;
 if(match?.action===4)q.proposal={amount:round2(q.amount*.8)};
 if(match?.action===5)q.proposal={term:Math.min(360,q.term+12)};
 if(match?.action===6)q.proposal={rate:Math.min(45,q.rate+1)};
 const actor=match?catalogues.levels[match.level]:'Dirección';
 let result='Escalado',detail='No hay facultad vigente que cubra monto, puntaje y riesgo.';
 if(match&&match.action<2&&match.level<8){
  let eligible=true;
  try{
   checkPerson(c);assertCoreLimit(q.amount);
   if(match.action===0){
    checkTerms(q,c,r,q.offer||loanOfferDefaults);
    if(!q.deferred)checkDisbursement({...q,score:r.score});
   }
  }catch(e){eligible=false;detail=e.message}
  if(eligible){
   q.score=r.score;q.level=match.level;q.action=match.action;q.rule=match.id;
   if(match.action===1){q.state='Rechazada';detail='Rechazo conforme a política #'+match.id}
   else{
    decideLoan(q,true);
    detail='Política #'+match.id+' · '+L(q.amount)+(q.deferred?' · pendiente de desembolso':' · desembolsado');
   }
   result=q.state;
  }
 }else if(match){
  q.level=match.level;q.action=match.action;q.rule=match.id;
  detail='Política #'+match.id+' · '+catalogues.actions[match.action]+'. Requiere intervención.';
 }
 const signal=result+'|'+detail;
 if(q.coreReview!==signal){
  q.coreReview=signal;q.reason=detail;
  coreRoleRecord(0,result,actor+': '+detail,'Exp. '+q.id);
 }
 return result!=='Escalado';
}
function runCoreRole(role,today=dayNo()){
 const desk=coreDesk();
 if(role===0){
  const pending=[...hub().queue].reverse().filter(q=>q.state==='Pendiente');
  pending.sort((a,b)=>(a.reviewNo||0)-(b.reviewNo||0));
  for(const q of pending.slice(0,desk.batch)){q.reviewNo=desk.reviews=(desk.reviews||0)+1;evaluateDeskCredit(q)}
 }else if(role===1){
  const pending=hub().unsettled||0;
  if(!pending)return;
  const free=Math.max(0,Math.floor((s.cash-totalDeposits()*simReg().reserve/100)*100)/100);
  const used=desk.spendDay===today?desk.used:0;
  const amount=round2(Math.min(pending,free,coreMaxHNL(),Math.max(0,desk.budget-used)));
  if(amount>0){clearUnsettled(amount);desk.spendDay=today;desk.used=round2(used+amount);coreRoleRecord(1,'Pagado','Caja libre usada para cubrir deuda vencida.',amount,today)}
  else if(!desk.log.some(r=>r.role===1&&r.day===today&&r.result==='Escalado'))coreRoleRecord(1,'Escalado','Sin fondos libres o con presupuesto diario agotado.','Tesorería',today);
 }else if(role===2){
  const due=[...hub().orders].reverse().filter(o=>o.state==='En procesamiento'&&o.due<=today);
  for(const o of due.filter(o=>o.to||o.coreHold!==today).sort((a,b)=>Number(!a.to)-Number(!b.to)).slice(0,desk.batch)){
   if(!o.to){
    o.coreHold=today;
    const low=s.cash-o.amount<totalDeposits()*simReg().reserve/100;
    coreRoleRecord(2,'En espera',low?'La orden afectaría el encaje.':'Falta confirmación de la red simulada.',o.reference,today);
    continue;
   }
   finishOrder(o);
   if(o.state!=='En procesamiento')coreRoleRecord(2,o.state,'Liquidación de orden ya autorizada · '+L(o.amount),o.reference,today);
  }
 }else if(role===3&&desk.proposalMonth!==s.t){
  desk.proposalMonth=s.t;const gap=round2(s.dr[2]-reference('dr',2));
  const message=gap<-.15?'Tu plazo fijo está '+num(-gap,2)+' puntos por debajo de la referencia. Revisá si conviene captar más sin sacrificar margen.':
   gap>.15?'Tu plazo fijo está '+num(gap,2)+' puntos por encima de la referencia. Revisá el coste del fondeo y la renovación.':
   'Tu plazo fijo está cerca del mercado. No se recomienda cambiar la tasa.';
  coreRoleRecord(3,'Propuesta',message,'Mes '+s.t,today);
 }else if(role===4){
  for(const claim of [...hub().claims].filter(x=>!x.closed&&!x.coreAssigned).sort((a,b)=>a.day-b.day||a.id-b.id).slice(0,desk.batch)){
   const priority=claim.kind===2?'Alta':'Normal';
   claim.coreAssigned={owner:'Mesa de atención',priority,due:workingDay(today+(priority==='Alta'?1:3))};
   coreRoleRecord(4,'En atención',priority+' · '+claim.name+' · vence '+when(claim.coreAssigned.due),'Reclamo '+claim.id,today);
  }
 }
}
function corePeoplePanel(){
 const d=hub().coreDesk||{enabled:[],log:[]};
 return panel('Centro de trabajo · responsables',empty('Cada mesa tiene acciones propias. Los jefes no pueden saltarse límites ni aprobar fuera de sus facultades. Las propuestas no cambian tasas hasta que vos lo decidás.')+
 '<div class="row">'+command('Configurar autonomía','coreRules',0,'primary')+link('Facultades de crédito',33)+link('Tasas de mercado',31)+'</div>'+
 rowsOf('Mesa|Mandato|Ejecución|Acción',coreRoles,(name,i)=>[name,coreMandates[i],pill(d.enabled.includes(i)?'Programada':'Solo manual'),command('Ejecutar '+name,'coreRun',i)])+
 rowsOf('Fecha|Mesa|Estado|Motivo|Referencia',d.log.slice(0,20),r=>[when(r.day),coreRoles[r.role],esc(r.result),esc(r.detail),esc(String(typeof r.ref==='number'?L(r.ref):r.ref))]));
}
function coreHero(){
 return '<section class="coreHero"><div><small>BANCA DEL VALLE · DIRECCIÓN</small><h2>Centro de mando del banco</h2><p>Tomá decisiones, delegá tareas y seguí el dinero hasta el libro.</p></div><div class="row">'+link('Control de operaciones',20)+link('Transferencias',35)+link('Tarjetas y cupos',38)+link('Responsables',42)+'</div></section>';
}
function coreWorkspace(){
 const h=hub(),diff=(s.book.bal.error||0)/100;
 const aux=auxiliaries();
 const mismatch=Object.entries(aux).filter(([k,v])=>v!==(s.book.bal[k]||0)).length;
 const summary=card('Control de operaciones',empty('Simulación local. Exportá tu partida antes de importar otro respaldo.')+
 line('Libro y auxiliares',pill(!mismatch&&!diff?'Conciliados':'Requieren revisión',mismatch||diff?'danger':''))+
 line('Techo por operación','US$ 200,000,000 · '+L(coreMaxHNL()))+
 line('Diferencia histórica identificada',L(diff))+line('Auxiliares con diferencia',mismatch)+
 line('Órdenes reservadas',L(totalOf(h.orders,o=>o.state==='Pendiente'?o.amount:0)))+
 line('Transferencias en compensación',L(totalOf(h.orders,o=>o.held||0)))+
 line('Devoluciones externas solicitadas',h.orders.filter(o=>o.state==='Devolución solicitada').length)+
 line('POS por cobrar a la red (nuevas ventas)',L(ledgerExtension().networkDue))+
 line('POS por liquidar al comercio (nuevas ventas)',L(-ledgerExtension().tradeDue))+
 line('Obligaciones vencidas sin liquidar',L(h.unsettled||0))+
 (h.unsettled?command('Pagar obligación vencida','arrearsPayment')+link('Tesorería',6):'')+
 line('Reservas POS',L(-ledgerExtension().retained))+line('Primas de tarjeta por cobrar',L(ledgerExtension().premiumReceivable))+line('Primas pendientes de remisión',L(h.premiumDue||0))+
 '<div class="row">'+command('Liquidar primas','remit')+link('Caja y transferencias',35)+link('Comercios y POS',38)+
 btn('Exportar respaldo','downloadSave()')+btn('Importar partida', "$('upload').click()")+'</div>');
 return summary;
}
workflows.coreRules=()=>{
 const settings=hub().coreDesk??defaultDesk();
 return form('Facultades operativas',{
 ...Object.fromEntries(coreRoles.map((name,i)=>['r'+i,choice(name,yesNo,settings.enabled.includes(i)?1:0)])),
 budget:amountField('CFO · máximo diario HNL',settings.budget),batch:integerField('Máximo de casos por ejecución en cada mesa',settings.batch,1,100)
},p=>{const d=coreDesk();d.enabled=coreRoles.map((_,i)=>i).filter(i=>p['r'+i]);d.budget=p.budget;d.batch=p.batch},empty('Se respetan las políticas de crédito. Riesgos, Mercadeo y Asesoría se ejecutan al cierre. Finanzas revisa las obligaciones al reanudar y Operaciones revisa pagos cada día. Todo puede ejecutarse también desde el panel.'));
};
workflows.coreRun=id=>confirmValley('Ejecutar · '+coreRoles[id],()=>runCoreRole(id),coreMandates[id]);
const cardCapacity=x=>Math.max(0,(cents(x.limit)-cents(x.balance)-cents(x.authorized||0))/100);
function inspectCredit(x,op,v){
 const p=s.plastic.plans[x.plan],held=x.authorized||0,free=cardCapacity(x),used=round2(x.balance+held);
 let max=null,min=.01,error='',next=free;
 if([1,2,7,8,9].includes(op)&&x.blocked)error='Tarjeta bloqueada.';
 if(op===1){max=free;next=free-v}
 if(op===2){max=Math.max(0,Math.min(held,Math.floor((s.cash-(p.processing||0))/(1+(p.cashback||0)/100)*100)/100))}
 if(op===3){max=held;next=Math.max(0,x.limit-used+v)}
 if(op===4){max=x.balance;next=Math.max(0,x.limit-used+v)}
 if(op===5){max=Math.min(x.balance,x.spent);next=Math.max(0,x.limit-used+v)}
 if(op===6){min=Math.max(p.min,used);max=p.max;next=v-used;if(v<min)error='El nuevo cupo debe cubrir '+L(min)+' como mínimo.';}
 if([7,8,9].includes(op)){max=Math.max(0,Math.min(free,Math.floor(s.cash*100)/100));next=free-v}
 if(op===11)max=x.balance;
 if(op===2&&x.authorizedUntil&&dayNo()>=x.authorizedUntil)error='Autorización vencida.';
 if(op===12){max=x.balance;next=Math.max(0,x.limit-used+v)}
 if(max!==null&&!(v>0))error='Ingresá un importe positivo.';
 if(max!==null)max=Math.min(max,coreMaxHNL());
 if(max!==null&&v>max&&!error)error='El máximo para esta operación es '+L(max)+'.';
 return {max,error,text:'Disponible ahora: '+L(free)+' · Disponible después: '+L(Math.max(0,next))+
  (max===null?'':' · Máximo de la operación: '+L(max))};
}
function cupMeter(x){
 const held=x.authorized||0;
 return '<div class="coreMeter">'+line('Cupo disponible',L(cardCapacity(x)))+line('Usado / retenido / límite',L(x.balance)+' / '+L(held)+' / '+L(x.limit))+
 '<progress aria-label="Utilización del cupo" max="'+Math.max(1,x.limit)+'" value="'+Math.min(x.limit,round2(x.balance+held))+'"></progress>'+
 (x.blocked?empty('Tarjeta bloqueada: no se autorizan compras nuevas.'): '')+'</div>';
}
