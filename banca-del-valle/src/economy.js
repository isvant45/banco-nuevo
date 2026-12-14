function makeRivals(){
 return bankList.slice(0,24).map((name,id)=>{
  const equity=(10+id*2)*1e6,assets=equity*(5+id%4),clients=5000+id*1267;
  return {id,name,equity,assets,deposits:assets-equity,debt:0,loans:assets*.67,clients,offices:2+id,staff:25+id*11,
   reputation:60+id%30,tech:1+id%5,rate:s.base-.5+(id%5)*.15,apr:13+id%6,risk:1+id%4,npl:2+id%3,net:0,growth:0,products:3,status:'Activo',action:'Apertura'};
 });
}
const economy=()=>hub().macro.at(-1)||{g:3,inflation:4,unemployment:6,output:800e9,wage:15800,cpi:100,fx:s.fx,house:100,debt:360e9,confidence:68,reserves:8e9,risk:3};
function evolve(){
 const h=hub(),m=economy(),c=conditions();
 const phase=[Math.sin(s.t/9),-2,-.3,-3,-1,2][s.desk.months?s.desk.scenario:0]||0;
 const g=clamp(2+.52*(m.g-2)+phase-(s.base-m.inflation-1)*.22,-10,10);
 const change=(s.fx/m.fx-1)*100;
 const inflation=clamp(m.inflation*.86+.55+change*.16+(g-2)*.07+(c===scenarios[2]?1.4:0),-4,40);
 const unemployment=clamp(.9*m.unemployment+.6-(g-2)*.23,2,35);
 const output=m.output*(1+g/1200),monthly=100*((1+inflation/100)**(1/12)-1);
 const cpi=m.cpi*(1+monthly/100),wage=m.wage*(1+(inflation*.7+g*.3)/1200);
 const confidence=clamp(82+g-1.7*unemployment-inflation,5,100);
 const risk=clamp(2+(unemployment-5)*.3+Math.abs(change)*.08,1,25);
 const exports=output*.34/12,imports=output*.52/12,remit=output*.21/12;
 const reserves=Math.max(0,m.reserves+(exports+remit-imports)/s.fx);
 const projected=.75*inflation+1;
 const target=clamp(5.5+.5*(projected-4)+.15*(g-2),2,12);
 const cycle=inflation<0?9:g<0&&inflation>7?8:change>5?7:c.run?6:g<-4?5:g<0?4:g<m.g?3:g>5?2:m.g<1?1:0;
 const row={t:s.t,g,inflation,unemployment,output,cpi,wage,confidence,risk,exports,imports,remit,reserves,projected,target,cycle,monthly,fx:s.fx,
  house:m.house*(1+(g+inflation-s.base)/1200),debt:m.debt+output*.035/12,change,policy:s.base,
  demand:clamp(100+g*2-2*s.base-unemployment,10,130),saving:clamp(90+g-inflation+s.base,5,120)};
 h.macro.push(row);if(h.macro.length>240)archive('economía',s.t,h.macro.shift());
 for(const x of h.rivals){
  if(x.status==='Liquidado'||x.status==='Fusionado'||isEmployer(x.id)||integrated(x.id))continue;
  const gap=x.deposits?x.loans/x.deposits:1;
  x.rate=round2(clamp(x.rate*.6+.4*(reference('dr',2)+gap-1+x.risk*.12),0,25));
  x.apr=round2(x.rate+6+x.risk*.9+risk*.25);
  x.npl=clamp(.8*x.npl+.2*(unemployment*.35+x.risk*.45-g*.25),.1,60);
  x.growth=clamp(.003*g+.006*(x.rate-s.dr[2])+(x.reputation-s.trust)*.0002-c.run,-.25,.09);
  const flow=x.deposits*x.growth;
  x.clients=Math.max(0,Math.round(x.clients*(1+x.growth)));
  x.deposits+=flow;
  x.net=round2((x.loans*(x.apr-x.npl*.8)-x.deposits*x.rate-x.debt*(s.base+2))/1200-x.staff*9500-x.offices*15500+x.clients*40);
  x.equity+=x.net;x.assets=x.deposits+x.equity+x.debt;
  x.action='Ajuste de tasas';
  if(x.assets-x.loans<x.deposits*.18&&x.equity>0){const v=Math.max(0,Math.min(x.equity*3-x.debt,x.deposits*.2));x.debt+=v;x.assets+=v;x.action='Emisión de bonos'}
  x.loans=Math.max(0,Math.min(x.assets*.76,x.equity/.105,x.loans*(1+g*.002+.001*x.risk)));
  if(x.net<0&&x.offices>1){x.offices--;x.staff=Math.max(5,x.staff-7);x.action='Cierre de oficina'}
  else if(x.clients>x.offices*2900&&x.net>0){x.offices++;x.staff+=8;x.action='Expansión'}
  if(s.t%6===5&&x.net>0){x.products++;x.tech+=.1;x.action='Nuevo producto y promoción';x.reputation=Math.min(100,x.reputation+1)}
  x.status=x.equity<=0?'Liquidado':x.equity<x.assets*.07?'Intervenido':'Activo';
 }
 const buyer=h.rivals.find(x=>x.status==='Activo'&&x.equity>50e6&&!isEmployer(x.id)&&!integrated(x.id));
 const targetBank=h.rivals.find(x=>x.status==='Intervenido'&&!isEmployer(x.id)&&!integrated(x.id));
 if(buyer&&targetBank&&buyer.equity+targetBank.equity>.105*(buyer.loans+targetBank.loans)){
  for(const k of ['clients','assets','equity','deposits','debt','loans','staff','offices']){buyer[k]+=targetBank[k];targetBank[k]=0}
  targetBank.status='Fusionado';buyer.action='Absorción de '+targetBank.name;
 }
 return row;
}
function monetaryPage(){
 const h=hub(),m=economy(),rows=[
 ['PIB',L(m.output)],['Crecimiento anual',pct(m.g)],['IPC',num(m.cpi,2)],['Inflación mensual',pct(m.monthly??.33)],['Inflación anual',pct(m.inflation)],['Proyección anual',pct(m.projected??4)],
 ['Tasa de política',pct(s.base)],['Interbancaria',pct(s.base+1.1)],['Exterior',pct(3+m.inflation*.12)],['HNL por USD',num(s.fx,2)],['Desempleo',pct(m.unemployment)],['Salario',L(m.wage)],['Salario real',L(m.wage*100/m.cpi)],
 ['Consumo',L(m.output*m.confidence/100)],['Inversión privada',L(m.output*.18*m.confidence/70)],['Inversión pública',L(m.output*.06)],['Déficit',L(m.output*.035)],['Deuda pública',L(m.debt)],['Prima país',pct(m.risk)],['Reservas USD',num(m.reserves)],
 ['Remesas',L(m.remit??m.output*.21/12)],['Exportación',L(m.exports??m.output*.34/12)],['Importación',L(m.imports??m.output*.52/12)],['Oferta monetaria',L(totalOf(h.rivals,x=>x.deposits)+totalDeposits())],
 ['Demanda crédito / depósitos',num(m.demand??100,1)+' / '+num(m.saving??100,1)],['Confianza del consumidor / empresas',num(m.confidence,1)+' / '+num(m.confidence*.8+20,1)],
 ['Vivienda / vehículos',num(m.house,1)+' / '+num(m.cpi*s.fx/27,1)],['Combustible / materias primas',num(m.cpi*s.fx/27,1)+' / '+num(m.cpi*(1+m.g/100),1)],
 ['Mora de competidores',pct(totalOf(h.rivals,x=>x.npl)/h.rivals.length)],['Liquidez del sistema',L(totalOf(h.rivals,x=>x.assets-x.loans))],['Crédito externo',pct(3+m.risk)]];
 return panel('Comunicado monetario · '+catalogues.cycles[m.cycle||0],empty('El comité revisa cada mes la inflación proyectada frente a la meta del 4 % y la brecha de producción. Objetivo indicativo de tasa '+pct(m.target??s.base)+'.')+
  line('Reserva requerida',L(totalDeposits()*simReg().reserve/100))+line('En el banco central',L(h.cb))+command('Transferir reservas','reserves')+command('Subasta y reporto','paper')+link('Pruebas de estrés',23))+
  group([card('Indicadores nacionales',table(['Variable','Valor'],rows)),card('Trayectoria de la inflación',h.macro.length>1?chart(h.macro.map(x=>x.inflation)):empty('El gráfico aparece tras dos cierres.'))+
  card('Reuniones',rowsOf('Cierre|PIB|IPC anual|Política|Ciclo',h.macro.slice().reverse(),x=>[date(x.t),pct(x.g),pct(x.inflation),pct(x.policy),catalogues.cycles[x.cycle]]))]);
}
workflows.reserves=()=>form('Reserva central',{side:choice('Movimiento',['Constituir','Liberar']),v:amountField('HNL',100000,.01)},({side,v})=>{
 if(!side)pay(v);else{ensure(v<=hub().cb&&v<=freeSecurity(10000),'Reserva insuficiente o comprometida.');s.cash+=v}
 hub().cb+=side?-v:v;
});
function rivalsPage(){
 const pool=hub().rivals.filter(x=>!isEmployer(x.id)&&!integrated(x.id)),base=s.clients+totalOf(pool,x=>x.clients);
 const rows=pool.map(x=>[esc(x.name),x.status,L(x.assets),L(x.deposits+x.debt),L(x.equity),L(x.net),ratioText(12*x.net,x.equity),L(x.deposits),L(x.loans),L(x.assets-x.loans),num(x.clients),ratioText(x.clients,base),x.reputation,num(x.tech,1),pct(100*x.growth),pct(x.npl),ratioText(x.equity,x.loans),pct(x.rate),pct(x.apr),x.staff,x.offices,x.products,esc(x.action)]);
 return panel('Sistema bancario · '+pool.length+' competidores',line('Tu participación por clientes',ratioText(s.clients,base))+empty('Seleccioná una columna para ordenar. La tasa pasiva reacciona a la necesidad de fondos y la mora responde al empleo y al ciclo económico.')+
 table('Institución|Situación|Activos|Pasivos|Capital|Resultado|ROE|Depósitos|Préstamos|Liquidez|Clientes|Cuota|Confianza|Tecnología|Crecimiento|Mora|Solvencia|Captación|Crédito|Personal|Oficinas|Productos|Decisión'.split('|'),rows)+link('Negociar con entidades',9));
}
function eventCycle(){
 const h=hub(),m=economy(),prob=clamp(.12+m.unemployment*.008-s.security*.008,.04,.42);
 if(randomValley()>=prob)return;
 const bad=randomValley()<clamp(.5+(m.unemployment-6)*.04-s.trust/500,.12,.85);
 const type=bad?11+Math.floor(randomValley()*26):Math.floor(randomValley()*11);
 const size=round2(Math.max(0,Math.min(s.cash*.02,assets()*(.0001+type%5*.0001)/(bad?s.security:1))));
 const hit=bad?-size:size;
 const event={id:idNext(),type,day:dayNo(),prob,hit,confidence:bad?-2:1,duration:1+type%4,area:['Tesorería','Crédito','Canales','Sucursales'][type%4],reason:'Desempleo '+pct(m.unemployment)+' · seguridad '+s.security};
 if(type===36){const x=h.rivals.find(x=>x.status==='Activo'&&!integrated(x.id)&&!isEmployer(x.id));if(x){x.status='Liquidado';x.net-=x.equity;x.assets-=x.equity;x.equity=0;x.action='Pérdida de capital';event.reason+=' · '+x.name}}
 if(bad)cost(size);else collect(size);
 s.trust=clamp(s.trust+event.confidence,0,100);h.events.unshift(event);archiveOverflow(h.events,180,'eventos');
 record(catalogues.events[type],hit,event.area);
}
workflows.respond=id=>{const x=byId(hub().events,id);confirmValley('Mitigar impacto',()=>{ensure(!x.resolved,'Ya gestionado.');spend(Math.abs(x.hit)*.1);x.resolved=true;s.trust=Math.min(100,s.trust+1)},'Coste de respuesta '+L(Math.abs(x.hit)*.1)+'. Recupera un punto de confianza y detiene el impacto en captación.')};
function newsPage(){
 return panel('Impactos y respuestas',rowsOf('Fecha|Evento|Contexto|Área|Probabilidad de evento|Efecto|Confianza|Vigencia|Gestión',hub().events,x=>[when(x.day),catalogues.events[x.type],esc(x.reason),x.area,pct(100*x.prob),L(x.hit),x.confidence,x.duration+' meses',x.resolved?'Mitigado':dayNo()-x.day>=30*x.duration?'Concluido':x.hit<0?command('Mitigar','respond',x.id):'Activo']))+panel('Bitácora de decisiones',ledgers());
}
