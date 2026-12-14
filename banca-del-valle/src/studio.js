function mandateTable(){
 return empty('Las reglas en borrador no deciden. Pausar congela las autorizaciones de la versión. Los pagos ya enviados siguen su liquidación.')+
 rowsOf('Producto y segmento|Modo y estado|Autoriza → escala|Disparador|Por caso / día|Versión|Próxima ejecución|Gestión',hub().policies.slice().reverse(),p=>[
 catalogues.loans[p.kind]+' · '+(catalogues.segments[p.segment-1]||'Todos')+' · '+(hub().money[p.currency]?.code||'Sin dato'),
 (policyModes[p.mode]||'Heredada')+' · '+(p.review?'⚠ Revisar':p.draft?'✎ Borrador':!p.active?'Ⅱ Pausada':activePolicy(p)?'✓ Activa':p.start>dayNo()?'◷ Futura':'Vencida'),
 catalogues.levels[p.level]+' → '+(officials[p.escalate-1]||'Dirección'),triggers[p.trigger]||'Revisar',
 L(p.max)+' / '+(p.daily===undefined?'—':L(p.daily)+' · libre '+L(Math.max(0,p.daily-policyUsage(p)/100))),'#'+p.id+' · v'+(p.version||1),nextPolicy(p),
 command('Ver','readPolicy',p.id)+command('Duplicar','copyPolicy',p.id)+command('Editar como nueva versión','delegate',p.id)+
 (p.active?command('Pausar','policyOff',p.id):'')+command('Probar','testPolicy',p.id)]);
}
function nextPolicy(p){
 if(!p.active||p.end<dayNo()||hub().paused)return '—';
 const n=Math.max(p.start,dayNo());
 if(p.trigger===1)return when(workingDay(n+(n===dayNo()&&s.desk.hour>p.hour?1:0)))+' · '+p.hour+' h';
 return [when(n)+' · al recibir','',when(Math.max(n,serialDay(s.t,monthDays())))+' · cierre','A pedido'][p.trigger];
}
function caseButtons(q){
 let action='';
 if(q.state==='Pendiente')action=command('Resolver','resolveLoan',q.id);
 if(q.state==='Autorizada'){
  try{ensure(dayNo()<=q.expiry,'Autorización vencida');checkDisbursement(q);action=command('Desembolsar','disburse',q.id)}
  catch(e){action=esc(e.message)}
 }
 return '<strong>'+esc(q.state)+'</strong> '+action+command('Evidencia','evidence',q.id)+'<br>'+esc(q.reason||'Sin evidencia histórica');
}
workflows.creditJournal=id=>journalModal('CR-'+byId(hub().queue,id).folio);
workflows.evidence=id=>{
 const q=byId(hub().queue,id),m=q.metrics;
 modal('Expediente #'+id,(m?line('Puntaje ponderado /100',num(m.score,4))+line('(Cuotas + cuota nueva) / ingresos',pct(m.dti))+
 line('Garantía / principal',pct(m.coverage))+line('Cartera + solicitud',L(m.exposure))+line('PD anual · 0,8 % × factor × exp((88 − puntaje)/15)',pct(m.pd))+
 line('RAROC · (margen − pérdida esperada) / capital de riesgo',pct(m.raroc)):empty('Historial anterior sin indicadores'))+
 rowsOf('Fecha|Actor|Política|Resultado|Diario al decidir',q.events||[],e=>[when(e.day),esc(e.actor),e.policy||'—',esc(e.text),e.seq])+
 (q.folio?line('Referencia de liquidación','CR-'+q.folio)+command('Ver asiento','creditJournal',id):''));
};
function testMandate(p,previous){
 validateMandate(p,previous);
 return inPreview(()=>{
  const x=publishMandate(p,previous);
  const cases=hub().queue.filter(q=>q.state==='Pendiente').reverse();
  return cases.map(q=>{
   const c=holder(q.client),r=rating(c,q.kind,q.amount,q.pledge,q.rate,q.term);
   const result=assess(c,q,r,[x]);
   if(result.why)return '#'+q.id+' · '+result.why;
   evaluateDeskCredit(q,r,3);
   return '#'+q.id+' · '+(q.reason||'Sin decisión');
  }).join('\n')||'Sin expedientes pendientes. Validación de intervalos correcta.';
 });
}
workflows.readPolicy=id=>policyEditor(id,'read');
workflows.copyPolicy=id=>policyEditor(id,'copy');
workflows.testPolicy=id=>policyEditor(id,'test');
workflows.delegate=id=>policyEditor(id,'edit');
function policyEditor(id,operation){
 const base={...policyBase(),level:1,action:0,...(id?byId(hub().policies,id):{})};
 const previous=operation==='copy'?0:id;
 const schema={
kind:choice('Producto',catalogues.loans,base.kind),segment:choice('Segmento',['Todos',...catalogues.segments],base.segment),
 level:choice('Responsable',catalogues.levels,base.level),action:choice('Decisión',catalogues.actions,base.action),
 min:amountField('Desde HNL',base.min??1000),max:amountField('Hasta HNL',base.max??100000),low:amountField('Puntaje desde',base.low??85,0,100,.001),high:amountField('Hasta',base.high??100,0,100,.001),
 term:integerField('Meses máximos',base.term??60),dti:amountField('Endeudamiento máximo %',base.dti??45,0,100),ltv:amountField('Garantía mínima %',base.ltv??0),
 exposure:amountField('Exposición máxima',base.exposure??1e6),risk:amountField('PD máxima %',base.risk??20,0,100),returnMin:amountField('RAROC mínimo %',base.returnMin??0,-100,1000) ,mode:choice('Modo',policyModes,base.mode),currency:choice('Moneda del contrato · montos en HNL',currencyList(),base.currency),
 escalate:choice('Escalar a',catalogues.levels,base.escalate),trigger:choice('Disparador',triggers,base.trigger),
 hour:integerField('Hora simulada · UTC−6',base.hour,0,23),start:integerField('Desde día de partida',base.start,1,999999),
 end:integerField('Hasta día de partida',base.end,1,999999),daily:amountField('Acumulado diario HNL',base.daily),
 documents:choice('Documentos previos obligatorios',yesNo,base.documents),priority:integerField('Prioridad',base.priority),wait:integerField('Espera mínima en días',base.wait,0,365)};
 form('Facultades de crédito',schema,()=>{});
 const box=$('box'),area=document.createElement('div');area.className='policyBody';
 const main=document.createElement('div');area.append(main);
 for(const [title,keys] of [['Alcance','kind segment currency mode'],['Quién decide','level action escalate documents'],['Cuándo se evalúa','trigger hour start end priority wait'],['Límites y riesgo','min max daily term low high dti ltv exposure risk returnMin']]){
  const group=document.createElement('fieldset');group.innerHTML='<legend>'+title+'</legend>';
  for(const k of keys.split(' '))group.append($('op_'+k).closest('label'));
  main.append(group);
 }
 area.insertAdjacentHTML('beforeend','<section class="policySide"><h3>Vista previa</h3><output id="policyPreview"></output><p>Cola de crédito · Operaciones desembolsa. Puntaje de 0 a 100. Cobertura = garantía / principal. PD y RAROC en porcentaje.</p><output id="trialResult" role="status">Sin simulación</output></section>');
 box.querySelector('.duo').replaceWith(area);
 box.querySelector('[onclick="submitValley()"]').remove();
 const foot=document.createElement('footer');foot.className='policyFoot';
 foot.append($('error'));box.append(foot);
 const refresh=()=>{
  $('trialResult').textContent='Sin simulación';
  try{
   const p=readValley(schema);
   $('policyPreview').textContent=policyModes[p.mode]+' · '+catalogues.loans[p.kind]+'\n'+triggers[p.trigger]+' · '+when(p.start)+'\n'+catalogues.levels[p.level]+' → '+catalogues.levels[p.escalate]+'\n'+L(p.max)+' por caso · '+L(p.daily)+' al día';
   $('error').textContent='';
  }catch(e){$('error').textContent=e.message}
 };
 area.oninput=refresh;refresh();
 function button(label,fn,primary=false){
  const b=document.createElement('button');b.textContent=label;b.className=primary?'primary':'';
  b.onclick=()=>{try{fn()}catch(e){$('error').textContent=e.message}};foot.append(b);return b;
 }
 button('Cancelar',()=>box.close());
 const trial=button('Probar',()=>{$('trialResult').textContent=testMandate(readValley(schema),previous);$('trialResult').scrollIntoView({block:'nearest'})});
 if(operation==='read'||operation==='test')area.querySelectorAll('select,input').forEach(el=>el.disabled=true);
 else for(const draft of [true,false])button(draft?'Guardar borrador':'Activar',()=>{
  const data=readValley(schema);
  atomic(draft?'Guardar borrador':'Activar facultad',()=>{publishMandate(data,previous,draft)});
  box.close();render();
 },!draft);
 if(operation==='test')trial.click();
 box.scrollTop=0;
}
function quickPreview(){
 const out=$('quickView');
 function show(){
  try{
   const amount=value('principal'),n=value('tenor')-value('grace'),fee=amount*value('quickFee')/1200+value('quickInsurance');
   ensure(n>0,'La gracia supera el plazo.');
   const account=s.retail.accounts[value('quickDestination')-1];
   const c=account?.client?holder(account.client):null;
   const available=c?rating(c).free:value('quickIncome')-value('quickExpenses');
   const route=$('borrower').value.trim()?inPreview(()=>{
    deskLoan();const q=hub().queue[0];
    return q.reason||'Pendiente de evaluación';
   }):'Completá el titular para simular la decisión';
   out.textContent='Disponible declarado '+L(available)+' · Cuota inicial sin gracia '+L(payment(amount,value('annual'),n))+' · Cargos iniciales '+L(fee)+' · Ruta prevista · '+route;
  }catch(e){out.textContent=e.message}
 }
 out.closest('.card').addEventListener('input',show);show();
}
function deskPanels(){
 const h=hub(),d=h.coreDesk||defaultDesk();
 const counts=[h.queue.filter(q=>q.state==='Pendiente').length,Number(!!h.unsettled),h.orders.filter(o=>o.state==='En procesamiento').length,Number(d.proposalMonth!==s.t),h.claims.filter(c=>!c.closed).length];
 return panel('Agenda local · UTC−6',command(h.paused?'Reanudar automatizaciones':'Pausar automatizaciones','pauseDesk')+
 empty('El reloj solo corre con la partida abierta. Una pausa conserva los casos y las reservas. Se completan las liquidaciones internas firmes. Los roles son simulados.'))+
 group(coreRoles.map((role,i)=>{
  const active=!h.paused&&(d.enabled.includes(i)||!i&&h.policies.some(x=>activePolicy(x)&&[1,2].includes(x.trigger)));
  return card(role,pill(h.paused?'Ⅱ Pausada':active?'◷ Programada':'✋ Manual')+empty(coreMandates[i])+
   line('Pendientes',counts[i])+line('Última corrida',d.last?.[i]?when(d.last[i]):'Sin registros')+
   line('Próxima',!active?'A pedido':i===2?'Al avanzar un día':i===1?'Al reanudar / cierre':i?'Cierre '+when(serialDay(s.t,monthDays())):'Según disparador de cada política')+
   line('Presupuesto restante',i===1?L(Math.max(0,d.budget-(d.spendDay===dayNo()?d.used:0))):i===0?'Por facultad':'Sin gasto autorizado')+
   '<div class="row">'+command('Probar sin cambios','dryDesk',i)+command('Ejecutar ahora','coreRun',i)+command('Historial','deskHistory',i)+'</div>');
 }));
}
workflows.pauseDesk=()=>confirmValley('Cambiar pausa',()=>{hub().paused=!hub().paused});
workflows.deskHistory=i=>modal(coreRoles[i],rowsOf('Fecha|Resultado|Detalle|Referencia',(hub().coreDesk?.log||[]).filter(e=>e.role===i),e=>[when(e.day),esc(e.result),esc(e.detail),esc(String(e.ref))]));
function dryDesk(i){
 return inPreview(()=>{
  const cash=s.cash,head=coreDesk().log[0];
  runCoreRole(i);
  const log=coreDesk().log;
  return {cash:round2(s.cash-cash),cases:log.slice(0,head&&log.includes(head)?log.indexOf(head):log.length)};
 });
}
workflows.dryDesk=i=>{
 const r=dryDesk(i);modal('Prueba · '+coreRoles[i],line('Cambio de caja previsto',L(r.cash))+rowsOf('Resultado|Motivo',r.cases,x=>[esc(x.result),esc(x.detail)]));
};
function ruleDescription(p){
 const term=(i,op,v,top)=>measures[i]+' '+comparators[op].toLowerCase()+' '+num(v,2)+(op===5?' y '+num(top,2):'');
 return 'Al cierre, si '+term(p.a,p.op,p.v,p.top)+(p.logic?(p.logic===1?' y ':' o ')+term(p.b,p.op2,p.v2,p.top2):'')+
 ', '+(p.approval?'se propone a Dirección':'se ejecuta')+' '+autoOptions[p.then]+' hasta '+L(p.budget)+'. En otro caso, '+autoOptions[p.other]+'.';
}
function configureForm(title,schema){
 const box=$('box');
 if(!box.querySelector)return;
 const show=(k,on)=>{if(schema[k])$('op_'+k).closest('label').hidden=!on};
 const heading=(k,name)=>{const label=$('op_'+k).closest('label');label.insertAdjacentHTML('beforebegin','<h3 style="grid-column:1/-1">'+name+'</h3>')};
 if(schema.groupLimit&&schema.processing){
  heading('start','Vigencia · solo nuevas solicitudes');
  heading('minimum','Condiciones del producto');
  heading('scoreMin','Política de riesgo');
  heading('legal','Cargos externos y aportación');
  heading('groupLimit','Concentración');
 }
 const conditional=!!schema.logic&&!!schema.op2,rate=!!schema.delta&&!!schema.every;
 if(!conditional&&!rate)return;
 const out=document.createElement('output');out.className='agenda';out.style.display='block';out.setAttribute('aria-live','polite');
 $('error').before(out);
 if(rate){
  if(schema.kind&&schema.renew){
   const suggested=hub().marketingRates?.at(-1)?.rate;
   if(suggested!==undefined){
    const original=$('op_rate').value;
    $('op_kind').addEventListener('change',()=>{$('op_rate').value=value('op_kind')>=26?suggested:original;refresh()});
   }
  }
  const label=$('op_mode').closest('label');
  label.insertAdjacentHTML('beforebegin',select('Política de tasa','rateClass',['Fija','Vinculada con revisión','Vinculada automática'],value('op_mode')?(value('op_manual')?1:2):0));
  $('rateClass').onchange=()=>{const cls=value('rateClass');$('op_mode').value=cls?2:0;$('op_manual').value=cls===1?1:0;refresh()};
  $('op_mode').options[0].disabled=true;show('manual',false);
 }
 function refresh(){
  try{
   if(conditional){
    const two=!!value('op_logic');
    show('top',value('op_op')===5);
    for(const k of ['b','op2','v2'])show(k,two);
    show('top2',two&&value('op_op2')===5);
    out.textContent=ruleDescription(readValley(schema));
   }else{
    const linked=!!value('rateClass');
    for(const k of ['mode','ref','delta','min','max','every','speed','limit','delay'])show(k,linked);
    const p=readValley(schema);
    const r=refRate(p.ref);
    out.textContent=linked?(Number.isFinite(r)?rateRefs[p.ref]+' '+pct(r)+' · '+when(dayNo())+' · próxima revisión '+date(s.t+p.delay)+' · tasa prevista '+pct(quoteRate({...p,active:p.target>0||!!schema.pledge})):'Referencia sin dato válido'):'Tasa fija '+pct(p.rate);
    out.textContent+=' · contratos firmados modificados: 0';
   }
  }catch(e){out.textContent=e.message}
 }
 box.querySelector('.duo').addEventListener('input',refresh);refresh();
 if(conditional){
  const test=document.createElement('button');test.textContent='Probar';
  test.onclick=()=>{try{const p=readValley(schema);out.textContent=ruleDescription(p)+' Resultado previsto · '+autoOptions[ruleAction(p)]}catch(e){out.textContent=e.message}};
  $('error').before(test);box.querySelector('[onclick="submitValley()"]').textContent='Activar';
 }
}
function detailError(node,label){
 const field=node.closest('label');node.setAttribute('aria-invalid','true');
 if(!field.querySelector('.fieldError')){
  const msg=document.createElement('small');msg.textContent='Revisá '+label;msg.className='fieldError';field.append(msg);
  node.addEventListener('input',()=>{msg.remove();node.removeAttribute('aria-invalid')},{once:true});
 }
}
