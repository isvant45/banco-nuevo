let alcView={currency:0,entity:0,profile:0,delay:2,age:1,tab:0};
const gapText=p=>p.opening==null?'Sin datos':p.gap?'Día +'+p.gap+' · '+when(dayNo()+p.gap):'Sin faltante';
const alcTabs=['Comité ALCO','Caja y folios','Crédito y precios','Junta y carrera'];
function expertPage(){
 const e=expert();
 const welcome='<section class="coreHero"><div><small>DIRECCIÓN BANCARIA · SIMULACIÓN LOCAL</small><h2>'+esc(s.name)+'</h2><p>Sesión de liquidez · '+when(dayNo())+' · '+(e?['Manual','Asistido','Automático'][e.mode]:'Sin activar')+'</p></div><div class="row">'+
 (e?command('Mandato y pausas','mandateALCO'):command('Activar en esta partida','enableALCO',0,'primary'))+
 btn('Caso de L 8 millones','openCase()')+'</div></section>';
 if(!e)return welcome+panel('¿Podés pagar el día 5?',empty('Tenés L 8 millones de caja. Debés L 12 millones en cinco días y cobrás L 6 millones en diez. Compará alternativas y decidí qué autorizar.')+
 empty('El caso usa otra entidad y respalda la actual en la ranura 0. Podés exportar una copia completa desde Mi partida. El modo experto empieza a medir créditos desde que lo activás.')+
 btn('Caso con deuda a 12 meses','openCase(true)')+link('Ver la escalera',34));
 const status=(e.stop||e.error||hub().unsettled)?panel('Avance en pausa',empty(esc(e.error||e.stop||'Obligaciones vencidas'))+
 (e.stop?command('Continuar con el riesgo','ackALCO'):e.error?btn('Reintentar último día','retryALCO()'):link('Resolver vencidos',20))):'';
 return welcome+status+'<div class="row alcTabs">'+alcTabs.map((t,i)=>btn(t,'alcView.tab='+i+';render()',i===alcView.tab?'primary':'')).join('')+'</div>'+
 [meetingPage,forecastPage,cohortPage,mandatePage][alcView.tab]();
}
function openCase(late=false){
 pauseClock();
 if(!confirm('Se actualizará el respaldo 0 con la partida actual y se abrirá el caso independiente. ¿Continuar?'))return;
 try{checkWriter();backup();expertCase(late);alcView.tab=0;alcView.profile=0;alcView.delay=2;openPage(45)}catch(err){notify(err.message)}
}
function retryALCO(){walk(1);render()}
workflows.enableALCO=()=>confirmValley('Activar Modo Experto',()=>{startExpert()},'Se conserva el balance. Empieza en asistido con pausa ante faltantes a siete días y sin autorización de fondeo.');
workflows.ackALCO=()=>confirmValley('Aceptar la alerta',()=>{expert().ack=expert().stop;expert().stop=''},'Podés volver a avanzar. La aprobación no crea fondos.');
workflows.mandateALCO=()=>{
 const e=expert();
 form('Mandato de Dirección',{mode:choice('Gestión ALCO',['Manual','Asistido','Automático'],e.mode),pause:choice('Pausar antes de',['Nunca','Déficit a siete días','Déficit o comité semanal'],e.pause),hard:choice('Dificultad',['Normal','Difícil'],e.hard),limit:amountField('Firma CFO · máximo HNL cada 7 días',e.limit,0,coreMaxHNL())},p=>{
  Object.assign(e,p,{ack:'',stop:''});
 },empty('Manual presenta cifras. Asistido recomienda. Automático puede disponer una línea a tres meses, si aprobás un cupo mayor a cero y hay garantía. COO usa las facultades existentes. Difícil reduce el límite de fondeo un 20 % y amplía el choque de captación un 40 %.'));
};
workflows.chooseALCO=i=>{
 const o=optionsALCO(alcView.delay,alcView.profile)[i];
 confirmValley('Autorizar · '+o.title,()=>{ensure(authorizeALCO(o,'Dirección'),'Instrucción ya recibida')},o.ref+' · '+L(o.amount)+' · coste '+L(o.cost)+' · '+when(o.due));
};
workflows.fxALCO=()=>form('Compra programada de USD',{amount:amountField('USD',1000,.01,2e8),delay:integerField('Días de liquidación',1,1,30)},p=>{
 authorizeALCO(fxOffer(p.amount,p.delay),'Dirección');
},empty('Se liquida al contado hasta '+L(round2(s.fx*1.01))+' por USD más 0.2 % del límite. Vence sin ejecución si falta caja o se supera el precio.'));
function selectorALCO(k,label,options){
 return select(label,'alc_'+k,options,alcView[k]).replace('<select ','<select onchange="alcView.'+k+'=this.selectedIndex;render()" ');
}
function meetingPage(){
 const e=expert(),rows=compareALCO(alcView.profile,alcView.delay),p=rows[0].plan,m=marketingQuote();
 const due=hub().orders.filter(x=>x.state==='En procesamiento');
 const risk=totalOf(s.loans,x=>x.arrears?x.amount:0);
 return group([card('Caja libre · HNL',line('Hoy',L(p.opening))+line('Mínimo a 30 días',L(p.min30))+line('Primer déficit',gapText(p))+line('Vencidos sin pagar',L(totalOf(s.debts,x=>x.overdue?x.amount:0)))),
 card('Último avance',line('Días confirmados',lastAdvance)+line('Confirmado hasta',when(e.confirmed||e.start))+line('Cierre mensual',s.t+' · '+(reconciled()?'Conciliado':'Revisar')))])+
 panel('Expediente semanal · '+when(dayNo()),cashChart(p)+group([selectorALCO('profile','Entorno',climates.map(x=>x.name)),field('Días hasta liquidar venta','alc_delay',alcView.delay,1,30).replace('<input ','<input onchange="alcView.delay=clamp(Math.trunc(+this.value),1,30);render()" ')])+
 rowsOf('Alternativa|Primer déficit|Mínimo 90 d|Coste|Capital pro forma|Garantía libre|Deuda y cola|Firma',rows,({o,plan,capital,free,pending},i)=>[
 o?esc(o.title):'No actuar',gapText(plan),L(plan.min),L(o?.cost||0),L(capital),L(free),L(pending),o?command('Autorizar','chooseALCO',i-1):'—'])+
 empty('Capital tras costes de liquidación. La línea incluye tres meses de interés en coste, la tasa un mes adicional. No se anticipan altas de clientes ni desembolsos evitados. Las ventas descuentan '+climates[alcView.profile].cut+' %.')+
 rows.map(({o,plan})=>'<details><summary>'+esc(o?.title||'No actuar')+' · abrir cálculo</summary>'+flowTable(plan)+'</details>').join('')+
 (e.mode?empty('CFO · '+(p.gap?'Mayor mínimo de caja entre opciones disponibles · '+esc(rows.slice().sort((a,b)=>b.plan.min-a.plan.min)[0].o?.title||'No actuar'):'Conservar el colchón.')):'')+
 command('Programar compra USD','fxALCO')+command('Emitir pagaré USD','usdNote')+link('Escalera',34)+link('Facultades',42))+
 panel('Bandeja de decisiones',table(['Responsable','Límite','Importe','Consecuencia de esperar','Acción'],[
 ['CFO',p.gap?when(dayNo()+p.gap):when(dayNo()+7),L(Math.max(0,-p.min)),p.gap?'Pagos sin cubrir':'Revisar coste de reserva',command('Revisar cupo','mandateALCO')],
 ['COO',due.length?when(Math.min(...due.map(x=>x.due))):when(dayNo()+1),L(totalOf(due,x=>x.held)+(hub().unsettled||0)),'Órdenes en espera de liquidación',link('Revisar cola',35)],
 ['Riesgos',when(serialDay(s.t+1,1)),L(risk),ratio()<simReg().solvency?'Incumplimiento de solvencia':'Deterioro y provisión',link('Cobranza',37)],
 ['Mercadeo',when(serialDay(s.t+1,1)),L(m.flow),'Margen mensual estimado '+L(m.margin),link('Captaciones',4)]
 ]))+
 panel('Registro de instrucciones',rowsOf('Folio|Responsable|Operación|Fecha|Coste|Estado',e.orders.slice().reverse(),x=>[esc(x.ref),esc(x.actor),esc(x.title),when(x.due),L(x.cost),esc(x.status)])+
 rowsOf('Revisión|Alerta|Mínimo a 30 d|Alternativas',e.weeks,x=>[when(x.now),esc(x.reason),L(x.min),esc(x.actions.join(' · '))]))+
 panel('Curva · sensibilidad simplificada',rowsOf('Choque|Cambio en ingreso neto por intereses a 12 meses|Cambio en valor económico a 90 días',[-200,200].map(curveShock),x=>[x.bp+' pb',L(x.nii),L(x.eve)])+
 empty('Reprecio inmediato de créditos variables y 60 % de depósitos agregados. Valor presente de los flujos base HNL a 90 días con curva plana y año de 360 días. Se excluyen flujos posteriores.'))+
 panel('Escenarios',command('Escenario con semilla','seedALCO')+link('Activar corrida, sector o alza combinada',23)+btn('Caso con deuda a 12 meses','openCase(true)')+btn('Restaurar respaldo 0','slot(0)'));
}
function flowTable(p){
 return rowsOf('Fecha|Folio|Contrato o hipótesis|Entrada|Salida|Cierre diario',p.flows,x=>[when(dayNo()+x.d),esc(x.ref),esc(x.reason||'Contrato'),x.v>0?num(x.v/100,2):'—',x.v<0?num(-x.v/100,2):'—',num(p.days[x.d-1].cash,2)]);
}
function forecastPage(){
 if(!entities()[alcView.entity])alcView.entity=0;
 const plans=climates.map((_,i)=>liquidityPlan(alcView.currency,i,alcView.entity)),p=plans[alcView.profile];
 return panel('Calendario de liquidez',group([selectorALCO('entity','Entidad',entities().map(x=>esc(x.name||'Filial'))),selectorALCO('currency','Moneda',currencyList()),selectorALCO('profile','Detalle',climates.map(x=>x.name))],'trio')+
 empty(p.notes.map(esc).join(' '))+
 (p.opening==null?empty('Sin saldo verificable en esta moneda. No se consolidan fondos.'):
 rowsOf('Entorno|Inicio|Mínimo 30 d|Cierre 30 d|Mínimo 90 d|Primer déficit|Retiros / impago / renovación / uso',plans,(x,i)=>[climates[i].name,num(x.opening,2),num(x.min30,2),num(x.end30,2),num(x.min,2),gapText(x),['run','miss','renew','use'].map(k=>pct(climates[i][k]*100)).join(' / ')])+
 empty('Caja neta del encaje vigente o mínimo de moneda. Retiros en cinco días. Los cobros en mora se excluyen. Las líneas no dispuestas no son caja. Los saldos se presentan en unidades de la moneda seleccionada.')+
 rowsOf('Día o fin de semana|Fecha|Entradas|Salidas|Cierre|Mín. acumulado o semanal',p.days.slice(0,30).concat(p.weeks),x=>['+'+x.d,when(dayNo()+x.d),num(x.plus,2),num(x.minus,2),num(x.cash,2),num(x.min,2)])+flowTable(p)));
}
function cohortPage(){
 const e=expert(),m=marketingQuote(),g=e.groups.filter(x=>x.age===alcView.age);
 return panel('Cohortes de desembolso',field('Antigüedad en meses','ageGroup',alcView.age,1,99999).replace('<input ','<input onchange="alcView.age=+this.value;render()" ')+
 rowsOf('Mes|Producto|Segmento|Modelo|N|Saldo|30+|60+|90+|Castigo|Recuperación|Rendimiento|PD a edad|Incidencia',g,x=>[date(x.month),esc(x.product),esc(x.segment),'v'+x.version,x.n,L(x.balance),L(x.d30),L(x.d60),L(x.d90),L(x.loss),L(x.recovered),ratioText(x.interest,x.principal),pct(100*x.expected/x.n),ratioText(x.late,x.n)])+
 empty('Saldos en mora por días. Rendimiento acumulado cobrado sobre principal. Incidencia de 30+ o castigo frente al riesgo simulado. Créditos heredados sin versión excluidos. El score es interno.')+
 '<details><summary>Score y versión al desembolso</summary>'+rowsOf('Folio|Modelo|Política|Score|PD anual|Principal',Object.entries(e.cases),([id,x])=>['CR-'+esc(id),'v'+x.version,x.policyVersion?'v'+x.policyVersion:'Manual o general',num(x.score,2),pct(x.pd*100),L(x.principal)])+'</details>'+
 '<details><summary>Versiones congeladas</summary>'+rowsOf('Versión|Ponderación, escala y política',e.versions||[],(v,i)=>[i+1,'<code style="white-space:normal;overflow-wrap:anywhere">'+esc(v)+'</code>'])+'</details>'+link('Políticas de crédito',33))+
 panel('Mercadeo · captación con un mes de rezago',line('Competencia ponderada por depósitos',pct(rivalRate()))+line('Tasa propuesta',pct(m.rate))+line('Saldo adicional estimado',L(m.flow))+line('Coste mensual',L(m.cost))+line('Margen si se coloca a '+pct(s.lr[0]),L(m.margin))+
 empty('Sensibilidades por punto de tasa relativa de 0.4 %, 0.9 % y 1.6 %. También influyen comisión, confianza y servicio.')+link('Tasas',4)+link('Rivales',28));
}
function mandatePage(){
 const e=expert(),m=mandateScore(),c=expertCharter();
 return panel(c.kind+' · '+m.score+' / 100',line('Límite garantizado sobre capital',pct(c.limit*100*(e.hard?.8:1)))+rowsOf('Objetivo|Evidencia|Puntos',m.metrics,x=>[x[0],x[1],x[2]?20:0])+
 empty('Resultado de tres meses ajustado por exposición × PD anual / 4. Deterioro contable y castigos se miden por separado. Sin puntos por transacciones.')+
 empty(esc(s.career.last)) +empty(s.ended?'Mandato finalizado. Revisá las ofertas o restaurá un respaldo.':'Podés ajustar el fondeo, la captación o el servicio antes de la revisión.')+link('Ofertas y trayectoria',19))+
 panel('Puente trimestral estimado',rowsOf('Cierre|Meses|Base|Mercado|Dirección|Delegaciones|Arrastre|Residual|Real|Puntos|Junta',e.history,x=>[date(x.t-1),x.n,...['base','market','player','delegated','carry','residual','net'].map(k=>L(x[k])),x.score,esc(x.evidence)+' · confianza '+pct(x.trust)+' · faltas '+x.strikes])+
 e.history.slice(0,4).map(x=>'<details><summary>Evaluación · '+date(x.t-1)+'</summary>'+rowsOf('Objetivo|Evidencia|Puntos',x.metrics,a=>[esc(a[0]),esc(a[1]),a[2]?20:0])+'</details>').join('')+
 empty('Base estática del último resultado mensual. Mercado aproxima el cambio de coste a la tasa rival. Se separan costes de ALCO firmados, delegados y anteriores. El residual incluye interacciones y movimientos sin atribución. No implica causalidad.'));
}
workflows.usdNote=()=>form('Financiación en dólares',{qty:amountField('Principal USD',1000,.01,2e8),days:integerField('Plazo en días',30,1,90)},p=>issueUSD(p.qty,p.days),empty('Recibís USD y debés devolverlos con interés simple a '+pct(s.base+4)+' anual. No se convierte caja HNL de forma automática.'));
workflows.seedALCO=()=>form('Escenario con semilla',{scenario:choice('Condiciones',scenarios.map(x=>x.name),3),months:integerField('Meses',3,1,24),seed:integerField('Semilla del mercado',2027,1,4294967295)},p=>{
 Object.assign(s.desk,p,{marketSeed:p.seed});
},empty('Restaurá el mismo respaldo y usá la misma semilla para repetir la trayectoria. El sector 0 afecta a los créditos nuevos de ese sector.'));
function cashChart(plan){
 const values=[plan.opening,...plan.days.slice(0,30).map(x=>x.cash)];
 const min=Math.min(...values,0),max=Math.max(...values,0);
 const y=v=>12+88*(max-v)/(max-min||1);
 const points=values.map((v,d)=>[16+20*d,y(v)]);
 const index=values.indexOf(plan.min30),[x,cy]=points[index];
 const color=min<0?'#c14d34':'#298275';
 return '<figure style="margin:0 0 1rem"><figcaption>Caja diaria · 30 días · mínimo '+L(plan.min30)+' en '+when(dayNo()+index)+'</figcaption>'+
 '<svg role="img" aria-label="Proyección. La línea discontinua marca cero" style="display:block;width:100%;max-height:205px" viewBox="0 0 632 127">'+
 '<path d="M16 '+y(0)+'H616" stroke="currentColor" stroke-dasharray="4 4" opacity=".55"/>'+
 '<polyline fill="none" stroke="'+color+'" stroke-width="3" points="'+points.join(' ')+'"/>'+
 '<circle cx="'+x+'" cy="'+cy+'" r="5" fill="'+color+'"/>'+
 points.map(([a,b],i)=>'<circle cx="'+a+'" cy="'+b+'" r="8" fill="transparent"><title>'+when(dayNo()+i)+' · '+L(values[i])+'</title></circle>'+
 (i%5?'':'<text fill="currentColor" x="'+a+'" y="123" font-size="12" text-anchor="middle">'+(i?'+'+i:'Hoy')+'</text>')).join('')+'</svg></figure>';
}
