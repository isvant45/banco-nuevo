function foundationOptions(){
 return group([select('Calendario','calendarMode',['Civil','30/360']),field('Año de inicio','startYear',2027,1900,9800),
 select('Régimen','regime',['Simulación','Regulado · parámetros ficticios']),select('Clase de institución','institution',catalogues.models),
 select('Segmento objetivo','audience',catalogues.segments),select('Perfil de riesgo','appetite',['Conservador','Equilibrado','Expansivo'],1),
 field('Socios','partners',1,1,1000),field('Dividendos %','fraction',20,0,100),select('Dificultad','difficulty',['Aprendizaje','Profesional','Extrema'],1),
 '<label class="field">País<input id="nation" value="Honduras" maxlength="40"></label>','<label class="field">Razón social<input id="legal" maxlength="65"></label>',
 '<label class="field">Eslogan<input id="slogan" value="Dirección bancaria" maxlength="55"></label>',
 '<label class="field">Monograma<input id="logo" maxlength="3" value="V"></label>','<label class="field">Color<input type="color" id="tone" value="#124864"></label>']);
}
function configureFoundation(){
 const p=hub().profile;
 Object.assign(p,{civil:!value('calendarMode'),year:value('startYear'),mode:value('regime'),model:value('institution'),segment:value('audience'),risk:value('appetite'),difficulty:value('difficulty'),dynamic:true,
  country:$('nation').value,legal:$('legal').value||s.name,slogan:$('slogan').value,logo:$('logo').value,color:$('tone').value,city:s.branches[0]});
 const reg=simReg();reg.country=p.country;reg.minimum=[25,50,10,50,25,25,50,25,10,1,5,10,100][p.model]*1e6;
 ensure(!p.mode||capital()>=reg.minimum,'La licencia exige '+L(reg.minimum)+'.');
 s.payout=value('fraction');const count=value('partners');
 hub().owners=[{name:s.ceo,share:s.ownership}];
 if(s.ownership<100)for(let i=1;i<=count;i++)hub().owners.push({name:'Socio '+i,share:(100-s.ownership)/count});
}
function enterpriseGrowth(){
 const h=hub(),m=economy();
 return h.profile.dynamic?clamp((m.saving-90)*.0002+(m.g-3)*.0005+totalOf(h.events,e=>!e.resolved&&dayNo()-e.day<30*e.duration?e.confidence*.001:0),-.04,.04):0;
}
function enterpriseMonth(){enterpriseCosts();if(hub().profile.dynamic)s.base=round2(clamp(.8*s.base+.2*economy().target,2,12))}
function autopilot(){if(hub().paused)return;for(const r of hub().rules)runRule(r)}
function candidate(role,n=0){
 const k=(s.t*5+role*17+n*7+31)%997;
 const experience=2+k%20,skill=55+k%43;
 return {name:names[k%names.length]+' · '+(k+1),role,age:22+experience,experience,skill,salary:Math.round((role<17?45000:11000)*(1+skill/100)+experience*500),
  morale:80,fatigue:0,target:80,city:0,history:[],ethics:65+(k*7)%36,lead:50+k%50,sales:60+(k*3)%41,bank:k%24};
}
function hirePerson(role,city=0,n=0){
 const x=candidate(role,n);
 ensure(!hub().staff.some(a=>a.role===role&&(role<17||a.name===x.name)),'Puesto directivo o candidato ocupado.');
 spend(x.salary*.3);Object.assign(x,{id:idNext(),city,start:s.t,budget:0,frequency:1,auto:0});hub().staff.push(x);return x;
}
workflows.hirePerson=()=>form('Entrevistar',{role:choice('Puesto',catalogues.roles),city:choice('Destino',zones),n:choice('Candidato',['Primero','Segundo','Tercero'])},p=>()=>{
 const x=candidate(p.role,p.n);
 confirmValley('Contratar a '+esc(x.name),()=>hirePerson(p.role,p.city,p.n),catalogues.roles[x.role]+' · '+bankList[x.bank]+' · '+x.experience+' años de experiencia · capacidad '+x.skill+' · liderazgo '+x.lead+' · ética '+x.ethics+' · salario '+L(x.salary)+' · incorporación '+L(x.salary*.3));
},'','Entrevistar');
const staffMoves=['Configurar mandato','Capacitar','Ascender','Aumento mensual','Bono','Trasladar','Despedir','Jubilar','Retener'];
function manageStaff(x,p){
 switch(p.op){
 case 0:Object.assign(x,{auto:p.auto,budget:p.budget,frequency:p.every,target:p.target});break;
 case 1:spend(6000);x.skill=Math.min(100,x.skill+6);break;
 case 2:ensure(x.role>=17,'Ya es directivo.');x.salary=round2(x.salary*1.2);x.lead=Math.min(100,x.lead+10);x.promoted=true;break;
 case 3:x.salary+=p.amount;break;
 case 5:x.city=p.city;break;
 case 6:case 7:spend(x.salary*(p.op===6?2:3));hub().staff.splice(hub().staff.indexOf(x),1);return;
 default:spend(p.amount);x.morale=Math.min(100,x.morale+p.amount/x.salary*40);x.fatigue=Math.max(0,x.fatigue-10);
 }
}
workflows.employee=id=>{
 const x=byId(hub().staff,id);
 form(esc(x.name),{op:choice('Acción',staffMoves),auto:choice('Autonomía',['Manual','Recomendar','Ejecutar'],x.auto),amount:amountField('Aumento o incentivo',1000),
 city:choice('Destino',zones,x.city),budget:amountField('Máximo por decisión',x.budget),every:integerField('Intervalo en meses',x.frequency),target:integerField('Meta %',x.target,1,100)},p=>manageStaff(x,p),
 line('Cargo',esc(catalogues.roles[x.role]))+line('Experiencia',x.experience+' años')+line('Edad',x.age)+line('Ética / liderazgo / ventas',[x.ethics,x.lead,x.sales].join(' / '))+
 line('Acción autorizada',autoOptions[executiveAction(x)])+rowsOf('Mes|Producción|Remuneración',x.history,r=>[date(r.t),pct(r.output),L(r.salary)]));
};
function payrollPage(){
 const h=hub();
 return panel('Mercado laboral',command('Buscar personal','hirePerson',0,'primary')+line('Nómina contratada al mes',L(totalOf(h.staff,x=>x.salary)))+
 rowsOf('Nombre|Cargo|Destino|Sueldo|Productividad|Fatiga|Motivación|Gestión',h.staff,x=>[esc(x.name),catalogues.roles[x.role],zones[x.city],L(x.salary),pct(productivity(x)),pct(x.fatigue),pct(x.morale),command('Evaluar','employee',x.id)]))+
 panel('Mandatos y recomendaciones',decisionTable())+link('Directivos y autorizaciones',42);
}
function productivity(x){return clamp(x.skill*(x.morale/100)*(1-x.fatigue/150),0,100)}
const officeTypes=catalogues.offices;
function district(i){
 const pop=Math.floor(1100000/(1+.6*i)),income=24500-600*i,traffic=Math.round(pop/1000);
 return {pop,income,traffic,companies:Math.floor(pop/63),rent:traffic*35+8000,price:traffic*2000+500000,competition:Math.ceil(pop/40000),demand:Math.floor(traffic*income/4)};
}
function openOffice(p){
 const z=district(p.city),factor=p.type===7?.12:p.type===11?2:1;
 const book=p.mode===0?0:round2(z.price*factor*(p.mode===1?1:.8));
 pay(book);spend(20000*factor);
 hub().sites.push({...p,id:idNext(),book,capacity:Math.round(z.traffic*10*factor),rent:p.mode===0?round2(z.rent*factor):0,ready:s.t+(p.mode===2?4:0),result:0,clients:0,losses:0,history:[]});
}
workflows.office=city=>form('Nueva ubicación',{city:choice('Ubicación',zones,city),type:choice('Formato',officeTypes),mode:choice('Inmueble',['Alquiler','Compra','Construcción']),budget:amountField('Presupuesto mensual',60000)},openOffice,
 empty('La construcción toma cuatro meses. Las ubicaciones operan como centros de coste. El resultado asigna las comisiones de la cartera atendida.'));
workflows.site=id=>{
 const x=byId(hub().sites,id);
 form('Gestión de oficina',{action:choice('Acción',['Ampliar','Modernizar','Trasladar','Cerrar']),city:choice('Ciudad',zones,x.city)},p=>{
 if(p.action===3){s.cash+=x.book*.9;s.expense+=x.book*.1;hub().sites.splice(hub().sites.indexOf(x),1)}
 else{spend(50000);if(p.action===2)x.city=p.city;else x.capacity=Math.ceil(x.capacity*(p.action?1.2:1.5))}
 },line('Coste mensual',L(x.cost||0))+line('Equilibrio en clientes',s.fee?num(Math.ceil((x.cost||0)/s.fee)):'Sin tarifa')+line('Resultado acumulado',L(x.result))+
 rowsOf('Mes|Ingresos atribuidos|Coste|Personal|Espera',x.history,r=>[date(r.t),L(r.rev),L(r.cost),r.staff,r.wait+' min']));
};
workflows.ad=()=>form('Lanzar campaña',{type:choice('Canal',catalogues.ads),segment:choice('Público',catalogues.segments),city:choice('Zona',zones),budget:amountField('Inversión mensual HNL',25000,1),months:integerField('Duración',3)},p=>launchAd(p));
function launchAd(p){ensure(p.budget<=s.cash,'Sin presupuesto.');hub().ads.push({...p,id:idNext(),clients:0,spent:0,reach:0,revenue:0})}
workflows.stopAd=id=>confirmValley('Finalizar campaña',()=>byId(hub().ads,id).months=0);
workflows.techProject=()=>form('Inversión tecnológica',{type:choice('Proyecto',catalogues.tech),budget:amountField('Inversión HNL',150000,20000),months:integerField('Implementación',3,1,36),life:integerField('Vida útil en meses',60,1,180)},p=>startTech(p));
function startTech(p){
 ensure(!hub().projects.some(a=>a.type===p.type&&a.life>0),'Proyecto activo.');
 spend(p.budget);hub().projects.push({...p,id:idNext(),capacity:Math.floor(p.budget/2),maintenance:round2(p.budget*.01),availability:0});
}
function networkPage(){
 const h=hub();
 return panel('Mapa de demanda por ciudad',group(zones.map((city,i)=>{
 const z=district(i);
 return '<div class="tile"><strong>'+city+'</strong>'+line('Habitantes / empresas',num(z.pop)+' / '+num(z.companies))+line('Ingreso medio',L(z.income))+line('Demanda',L(z.demand))+line('Alquiler',L(z.rent))+line('Compra',L(z.price))+command('Instalar','office',i)+'</div>'
 }),'trio')+rowsOf('Oficina|Ciudad|Capacidad|Clientes|Acumulado|Acción',h.sites,x=>[officeTypes[x.type],zones[x.city],num(x.capacity),num(x.clients),L(x.result),command('Gestionar','site',x.id)]))+
 panel('Adquisición y fidelización',command('Lanzar campaña','ad')+rowsOf('Canal|Público|Zona|Alcance|Altas|Conversión|Coste por alta|Retorno atribuido|Acción',h.ads,x=>[catalogues.ads[x.type],catalogues.segments[x.segment],zones[x.city],num(x.reach),num(x.clients),ratioText(x.clients,x.reach),x.clients?L(x.spent/x.clients):'—',ratioText(x.revenue-x.spent,x.spent),x.months?command('Detener','stopAd',x.id):'Concluida']))+
 panel('Sistemas',command('Invertir','techProject')+rowsOf('Tecnología|Meses hasta entrega|Vida restante|Capacidad|Mantenimiento|Disponibilidad',h.projects,x=>[catalogues.tech[x.type],x.months,x.life,num(x.capacity),L(x.maintenance),pct(x.availability)]))+
 panel('Reputación por audiencia',table(['Audiencia','Valor','Cambio mensual','Razón'],h.rep.map((v,i)=>[catalogues.rep[i],pct(v),num(h.repDelta?.[i]||0,2),esc(h.repReason?.[i]||'Apertura')])));
}
function enterpriseCosts(){
 const h=hub();
 h.newClients=0;
 for(const x of [...h.staff]){
  const output=productivity(x);
  x.fatigue=clamp(x.fatigue+(x.target-output)*.03-1,0,95);x.morale=clamp(x.morale+1-x.fatigue*.05,0,100);
  x.history.unshift({t:s.t,output,salary:x.salary});x.history.length=Math.min(24,x.history.length);
  cost(x.salary);
  if(x.morale<35&&randomValley()<.15){h.staff.splice(h.staff.indexOf(x),1);record('Renuncia de '+x.name,0,'Personal')}
  else if(!h.paused&&x.auto&&s.t%x.frequency===0)propose(executiveAction(x),x.budget,x.name,x.auto===2);
 }
 let capacity=s.clients;
 for(const x of h.sites){
  if(x.ready>s.t)continue;
  const team=h.staff.filter(a=>a.city===x.city),traffic=district(x.city).traffic;
  const staff=team.length;
  const added=Math.max(0,Math.min(x.capacity-x.clients,Math.floor(traffic*(1+staff)/20)));
  h.newClients+=added;x.clients=Math.min(capacity,x.clients+added);capacity-=x.clients;
  const rev=x.clients*s.fee,dep=round2(x.book/360);
  x.book-=dep;s.expense+=dep;
  const spendLocal=x.rent+Math.min(15000,x.budget);cost(spendLocal);
  x.cost=spendLocal+dep+totalOf(team,a=>a.salary);
  x.result+=rev-x.cost;x.losses=rev<x.cost?x.losses+1:0;
  x.history.unshift({t:s.t,cost:x.cost,rev,staff,wait:Math.ceil(x.clients/(100*(1+staff)))});x.history.length=Math.min(x.history.length,24);
 }
 for(const x of h.ads)if(x.months>0){
  if(x.budget>s.cash){x.months=0;continue}
  cost(x.budget);x.spent+=x.budget;x.months--;
  const reach=Math.min(district(x.city).pop,Math.floor(x.budget/(2+x.type%6)));
  const clients=Math.floor(reach*h.rep[x.segment%h.rep.length]/10000*(x.segment===h.profile.segment?1.2:1));
  x.reach+=reach;x.clients+=clients;h.newClients+=clients;x.revenue+=x.clients*s.fee;
 }
 for(const p of h.projects)if(p.life){
  if(p.months){p.months--;continue}
  const experts=h.staff.filter(x=>[5,6,30].includes(x.role)).length;
  p.availability=clamp(96+experts-Math.max(0,s.clients/p.capacity-1),50,99.99);
  cost(p.maintenance+Math.min(p.capacity,s.clients)*.02+(experts?0:2500));p.life--;
  h.newClients+=Math.floor(p.availability*.12);
 }
 h.repDelta=[];h.repReason=[];
 h.rep=h.rep.map((v,i)=>{
  const service=(s.trust-v)*.1,quality=(s.tech+h.projects.filter(x=>x.life&&!x.months).length)*.04;
  const penalties=s.strikes*(i===8?3:.3)+h.claims.filter(c=>!c.closed).length*.3;
  const delta=round2(clamp(v+service+quality-penalties,0,100)-v);
  h.repDelta.push(delta);h.repReason.push('Servicio '+num(service,2)+' · tecnología +'+num(quality,2)+' · incidencias −'+num(penalties,2));
  return round2(v+delta);
 });
 for(const x of h.subs){
  const revenue=round2(x.assets*x.yield/1200),expense=round2(x.budget+x.debt*s.base/1200);
  x.net=round2(revenue-expense);x.assets=round2(x.assets+x.net);x.equity=round2(x.equity+x.net);s.carry+=x.net;
 }
 for(const x of h.covers)if(x.left>0){
  x.left--;const fee=round2(x.premium*x.share/100);x.fees+=fee;collect(fee);
 }
 for(const x of h.trusts)if(x.left>0){
  x.left--;const fee=Math.min(x.balance,round2(x.balance*x.rate/1200));x.balance-=fee;x.fees+=fee;collect(fee);
 }
}
workflows.reg=()=>{
 const r=simReg();
 form('Parámetros ficticios versionados',{country:inputText('Jurisdicción',r.country),delay:integerField('Entra en vigor en días',0,0,3650),
 solvency:amountField('Solvencia %',r.solvency,1,100),reserve:amountField('Encaje %',r.reserve,0,100),limit:amountField('Límite por cliente %',r.limit,1,100),related:amountField('Partes relacionadas %',r.related,0,100),
 liquidity:amountField('Cobertura mínima %',r.liquidity,1,500),fine:amountField('Multa por hallazgo',r.fine),minimum:amountField('Capital mínimo',r.minimum,1)},p=>{
 hub().regulations.push({...p,from:dayNo()+p.delay});hub().regulations.sort((a,b)=>a.from-b.from);
 },empty('Reglas de juego. No representan normas oficiales de ningún país.'));
};
function auditChecks(){
 const r=simReg();
 return [['Solvencia',ratio(),r.solvency],['Cobertura de liquidez',liquidity(),r.liquidity],['Encaje en caja y reservas',(s.cash+hub().cb)*100/Math.max(1,totalDeposits()),r.reserve],
 ['Capital',capital(),r.minimum],['Concentración disponible',r.limit-Math.max(0,...hub().people.map(c=>totalOf(loansFor(c.id),x=>x.amount)*100/Math.max(1,capital()))),0],
 ['Integridad del libro',s.book.bal.error?-1:0,0]];
}
function auditRun(external){
 const h=hub(),r=simReg();if(external)spend(12000);
 for(const [label,v,min] of auditChecks())if(v<min&&!h.findings.some(f=>f.label===label&&!f.closed)){
  const fine=external?r.fine:0;if(fine)spend(fine);
  h.findings.push({id:idNext(),day:dayNo(),label,fine,external,closed:false});
 }
}
workflows.audit=ext=>confirmValley(ext?'Inspección externa':'Auditoría interna',()=>auditRun(!!ext),ext?'Coste L 12,000 más sanciones por incumplimientos nuevos.':'Genera hallazgos sin multa.');
workflows.clearFinding=id=>form('Plan de acción',{plan:inputText('Medidas adoptadas')},p=>{
 const f=byId(hub().findings,id),check=auditChecks().find(a=>a[0]===f.label);f.plan=p.plan;f.closed=check[1]>=check[2];
});
workflows.claim=()=>form('Expediente de cumplimiento',{name:inputText('Titular'),kind:choice('Tipo',['Conocimiento del cliente','Revisión de operación','Reclamo','Protección de depósitos']),details:inputText('Hecho observado')},x=>hub().claims.push({...x,id:idNext(),day:dayNo(),closed:false}));
workflows.resolveClaim=id=>form('Resolver expediente',{action:inputText('Dictamen'),v:amountField('Compensación HNL')},p=>{const x=byId(hub().claims,id);ensure(!x.closed,'Expediente cerrado.');spend(p.v);Object.assign(x,p,{closed:true});s.trust=Math.min(100,s.trust+1)});
workflows.sub=()=>form('Constituir subsidiaria',{name:inputText('Nombre'),type:choice('Actividad',catalogues.subs),country:inputText('País',hub().profile.country),fund:amountField('Aporte HNL',1e6,1),debt:amountField('Deuda externa'),budget:amountField('Gastos mensuales',10000),yield:amountField('Rendimiento bruto anual %',15,0,60)},p=>{
 ensure(p.debt<=p.fund*3,'Apalancamiento superior al permitido.');pay(p.fund);hub().subs.push({...p,id:idNext(),equity:p.fund,assets:p.fund+p.debt,net:0});
});
workflows.insurance=()=>form('Póliza externa',{kind:choice('Ramo',catalogues.policy),name:inputText('Asegurado'),payer:inputText('Tomador'),to:inputText('Beneficiario'),excluded:inputText('Exclusiones','Eventos fuera de vigencia'),premium:amountField('Prima mensual',350,1),cover:amountField('Cobertura',100000,1),share:amountField('Comisión %',10,0,100),left:integerField('Vigencia',12)},p=>hub().covers.push({...p,id:idNext(),fees:0,paid:0}));
workflows.indemnity=id=>form('Indemnización externa',{v:amountField('Importe HNL',1000,1),valid:choice('Riesgo cubierto',yesNo)},p=>{
 const x=byId(hub().covers,id);ensure(p.valid&&x.left>0&&p.v<=x.cover-x.paid,'Reclamación fuera de cobertura.');x.paid+=p.v;
 record('Aseguradora paga '+L(p.v)+' a '+x.to,0,'Seguros');
});
workflows.trust=()=>form('Administración fiduciaria',{type:choice('Mandato',catalogues.trust),owner:inputText('Fideicomitente'),balance:amountField('Patrimonio externo',1e6,1),rate:amountField('Comisión anual %',2,0,100),left:integerField('Vigencia en meses',24)},p=>hub().trusts.push({...p,id:idNext(),fees:0}));
workflows.equity=id=>form('Junta de accionistas',{op:choice('Operación',['Ampliación de capital','Recompra de acciones externas','Reserva patrimonial']),amount:amountField('Importe HNL',10000,1)},p=>{
 const before=capital(),v=p.amount;
 if(p.op===2){ensure(v<=before,'Reserva superior al patrimonio.');hub().restricted=v;return}
 ensure(before>v,'Excede el capital negociable.');
 const change=p.op?-v:v;
 if(p.op){ensure(v<=before*(1-s.ownership/100),'Excede la participación externa.');pay(v)}else s.cash+=v;
 s.ownership=s.ownership*before/(before+change);post('Junta de accionistas',null,change);
});
function governancePage(){
 const h=hub(),debtGroup=totalOf(h.subs,x=>x.debt);
 return panel('Supervisión · supuestos educativos',command('Normativa','reg')+command('Auditar','audit')+command('Inspección externa','audit',1)+command('Expediente','claim')+
 table(['Indicador','Valor','Mínimo','Cumplimiento'],auditChecks().map(([label,v,min])=>[label,num(v,2),num(min,2),v>=min?'Conforme':'Corregir']))+
 rowsOf('Jurisdicción|Desde|Capital|Solvencia|Encaje|Límite',h.regulations,x=>[esc(x.country),when(Math.max(1,x.from)),L(x.minimum),pct(x.solvency),pct(x.reserve),pct(x.limit)])+
 rowsOf('Hallazgo|Fecha|Multa|Plan|Estado',h.findings,x=>[esc(x.label),when(x.day),L(x.fine),esc(x.plan||''),x.closed?'Cerrado':command('Remediar','clearFinding',x.id)])+
 rowsOf('Titular|Detalle|Atención|Estado',h.claims,x=>[esc(x.name),esc(x.details),x.coreAssigned?esc(x.coreAssigned.owner)+' · '+esc(x.coreAssigned.priority)+' · '+when(x.coreAssigned.due):'Sin asignar',x.closed?esc(x.action):command('Resolver','resolveClaim',x.id)]))+
 mergerPanel()+panel('Consolidación · participación total',command('Constituir filial','sub')+command('Junta de accionistas','equity')+line('Tu voto',pct(s.ownership))+line('Reserva',L(h.restricted||0))+
 line('Activos consolidados',L(assets()+debtGroup))+line('Pasivos consolidados',L(liabilities()+debtGroup))+line('Patrimonio consolidado',L(capital()))+
 empty('Se sustituye la inversión de la matriz por los activos y la deuda externa de las filiales. Su resultado ya está en la valoración de la matriz.')+
 rowsOf('Filial|Actividad|País|Activos|Deuda|Patrimonio|Resultado',h.subs,x=>[esc(x.name),catalogues.subs[x.type],esc(x.country),L(x.assets),L(x.debt),L(x.equity),L(x.net)]))+
 panel('Seguros y fondos externos',command('Emitir póliza','insurance')+command('Fideicomiso','trust')+
 rowsOf('Póliza|Ramo|Asegurado|Disponible|Indemnizado|Meses|Gestión',h.covers,x=>[x.id,catalogues.policy[x.kind],esc(x.name),L(x.cover-x.paid),L(x.paid),x.left,command('Reclamar','indemnity',x.id)])+
 rowsOf('Mandato|Titular|Patrimonio externo|Comisiones|Meses',h.trusts,x=>[catalogues.trust[x.type],esc(x.owner),L(x.balance),L(x.fees),x.left])+trustView());
}
const autoOptions=[...catalogues.auto,'Sin acción','CFO · pagar vencido','Propuesta a Dirección'];
const measures=['Caja / depósitos %','Mora %','Solvencia %','Resultado mensual','Confianza','Variación de tasa','Empleados','Oficinas con pérdidas','Campañas deficitarias','Caja libre HNL','Caja libre tras pagar HNL'];
const comparators=['Mayor','Menor','Igual','Mayor o igual','Menor o igual','Entre'];
function metricsNow(budget=0){
 const free=round2(s.cash-totalDeposits()*simReg().reserve/100);
 const h=hub();
 return [s.cash/Math.max(1,totalDeposits())*100,totalOf(s.loans,x=>x.arrears?x.amount:0)/Math.max(1,credit())*100,ratio(),s.reports[0]?.net||0,s.trust,s.base-(h.macro.at(-2)?.policy??s.base),h.staff.length,h.sites.filter(x=>x.losses>=12).length,h.ads.filter(x=>x.months&&x.spent>x.revenue).length,free,round2(free-Math.min(budget,h.unsettled||0))];
}
function compareOp(v,op,a,b){return [v>a,v<a,v===a,v>=a,v<=a,v>=a&&v<=b][op]}
function executiveAction(x){return [6,5,11,7,3,8,8,6,3,0,2,4,5,1,0,3,3][x.role]??14}
function perform(op,v){
 assertCoreLimit(v);
 const h=hub();
 switch(op){
 case 0:ensure(s.dr[1]<25,'Tasa al tope.');s.dr[1]=Math.min(25,s.dr[1]+.1);break;
 case 1:case 2:runCoreRole(0,dayNo(),2);break;
 case 3:{const x=s.loans.find(a=>a.managed&&a.arrears);ensure(x,'Sin mora individual.');pursue(x,{kind:0});break}
 case 4:throw Error('Solicitá una línea garantizada desde Tesorería.');
 case 15:{const debt=h.unsettled;runCoreRole(1,dayNo(),3,s.desk.hour,v);ensure(h.unsettled<debt,'Sin deuda pagable o presupuesto');break}
 case 16:throw Error('Revisá el caso en Dirección.');
 case 5:ensure(v>0&&s.cash-v>=totalDeposits()*.25,'Sin excedente.');pay(v);s.bonds.push({name:'Tesoro',amount:v,rate:s.base+1.5,term:6});break;
 case 6:ensure(v>=candidate(17).salary*.3,'Presupuesto de contratación insuficiente.');hirePerson(17);break;
 case 7:ensure(v>0,'Presupuesto vacío.');launchAd({type:2,budget:v,months:1,segment:h.profile.segment,city:h.profile.city});break;
 case 8:s.track.dr=true;trackRates();break;
 case 9:reviewRates();break;
 case 10:for(const x of h.terms)bankAccount(x.account).conditions.renew=true;break;
 case 11:ensure(v>0&&s.cash-v>=totalDeposits()*.18,'Sin caja libre.');teller({action:0,where:1,amount:v});break;
 case 12:ensure(v>=20000,'Presupuesto insuficiente.');openOffice({city:h.sites.length%zones.length,type:2,mode:0,budget:v});break;
 case 13:s.payout=0;break;
 }
}
function propose(op,v,who,execute){
 if(op===14)return;
 const h=hub(),x={id:idNext(),day:dayNo(),op,v,who,impact:0,state:'Propuesta'};
 h.decisions.unshift(x);archiveOverflow(h.decisions,300,'mandatos');
 if(execute&&op!==16){
 const before=capital();
 try{inPreview(()=>{perform(op,v);post('Prueba');ensure(reconciled()&&s.cash>=0&&capital()>0,'Sin fondos o conciliación')})}
 catch(e){x.state='Bloqueada · '+e.message;return}
 perform(op,v);x.state='Ejecutada';x.impact=capital()-before;post('Delegación · '+autoOptions[op])
 }
}
function ruleAction(r){
 const m=metricsNow(r.budget),a=compareOp(m[r.a],r.op,r.v,r.top),b=compareOp(m[r.b],r.op2,r.v2,r.top2);
 const test=r.logic===0?a:r.logic===1?a&&b:a||b;
 return test?r.then:r.other;
}
function runRule(r){
 if(hub().paused||!r.enabled||dayNo()-r.last<r.wait)return;
 const m=metricsNow(r.budget),action=ruleAction(r);
 if(action===14)return;
 propose(action,r.budget,'Regla '+r.id+' · '+measures[r.a]+' '+num(m[r.a],2),!r.approval);r.last=dayNo();
}
workflows.rule=()=>form('Automatización condicional',{a:choice('Si',measures),op:choice('Comparación',comparators),v:amountField('Valor',30,-1e10),top:amountField('Extremo superior',100,-1e10),
 logic:choice('Conexión',['Solo primera','Y','O']),b:choice('Segunda variable',measures),op2:choice('Comparación 2',comparators),v2:amountField('Valor 2',0,-1e10),top2:amountField('Extremo 2',100,-1e10),
 then:choice('Entonces',autoOptions,5),other:choice('En otro caso',autoOptions,14),budget:amountField('Límite HNL',50000),priority:integerField('Prioridad · 1 primero',1),wait:integerField('Espera en días',30,1,3650),approval:choice('Requiere aprobación',yesNo)},
 p=>{ensure((p.op!==5||p.v<=p.top)&&(!p.logic||p.op2!==5||p.v2<=p.top2),'Intervalo invertido.');hub().rules.push({...p,id:idNext(),last:-10000,enabled:true});hub().rules.sort((a,b)=>a.priority-b.priority)});
workflows.toggleRule=id=>confirmValley('Cambiar estado',()=>{const r=byId(hub().rules,id);r.enabled=!r.enabled});
workflows.acceptDecision=id=>confirmValley('Ejecutar propuesta',()=>{const x=byId(hub().decisions,id);ensure(x.state==='Propuesta','Decisión aplicada.');const before=capital();perform(x.op,x.v);x.impact=capital()-before;x.state='Autorizada'});
function decisionTable(){
 return rowsOf('Fecha|Origen|Mandato|Máximo|Impacto|Resultado',hub().decisions,x=>[when(x.day),esc(x.who),autoOptions[x.op],L(x.v),L(x.impact),x.state==='Propuesta'&&x.op!==16?command('Autorizar','acceptDecision',x.id):esc(x.state)]);
}
function autoPage(){
 return corePeoplePanel()+panel('Centro de decisiones',command('Crear regla','rule',0,'primary')+empty('Se evalúa en cada cierre antes de distribuir utilidades. La prioridad menor se procesa primero. El límite aplica a cada ejecución.')+
 rowsOf('Prioridad|Variable|Entonces|Alternativa|Límite|Estado',hub().rules,x=>[x.priority,measures[x.a],autoOptions[x.then],autoOptions[x.other],L(x.budget),command(x.enabled?'Suspender':'Reactivar','toggleRule',x.id)]))+
 panel('Ejecuciones y excepciones',decisionTable())+panel('Historial',ledgers());
}
