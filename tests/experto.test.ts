import test from 'node:test';
import assert from 'node:assert/strict';
import { game } from './expertoVM.ts';
function scenario(){
 const g=game();g.run('expertCase()');return g.run;
}
test('Déficit transitorio, cobro y vencimiento diferido',()=>{
 const run=scenario();
 const p=run('liquidityPlan()');
 assert.deepEqual([p.opening,p.gap,p.min,p.days[9].cash,p.weeks.length],[8e6,5,-4e6,2e6,9]);
 assert.equal(run('valid(s)&&reconciled()'),true);
 assert.equal(run('expertCase(true);liquidityPlan().gap'),0);
});
test('ALCO sin mutación, descuento, liquidación y reenvío',()=>{
 const run=scenario();
 const before=run('JSON.stringify(s)');
 assert.equal(run("compareALCO()[1].plan.gap"),0);
 assert.equal(run("compareALCO(0,6)[1].plan.gap"),5);
 assert.equal(run('JSON.stringify(s)'),before);
 run("const sale=optionsALCO()[0];authorizeALCO(sale,'Dirección')");
 assert.equal(run("authorizeALCO(sale,'Dirección')"),false);
 assert.equal(run('freeSecurity(1)'),0);
 assert.throws(()=>run("emergencyDraw(100,3,'Dirección')"));
 assert.equal(run('walk(1);s.cash'),8e6);
 assert.equal(run('walk(1);s.cash'),13880000);
 assert.equal(run('walk(8);s.cash'),7880000);
 assert.equal(run('valid(s)&&reconciled()&&capital()===7880000'),true);
});
test('Garantía bloqueada, cupo y doble ejecución',()=>{
 const run=scenario();
 run("const [sale,draw]=optionsALCO();authorizeALCO(draw,'Dirección')");
 assert.throws(()=>run("authorizeALCO(sale,'Dirección')"));
 const seq=run('s.book.seq');
 assert.equal(run("authorizeALCO(draw,'Dirección')"),false);
 assert.equal(run('s.book.seq'),seq);
 assert.equal(run('s.cash'),10e6);
 assert.equal(run("reconciled()&&!saleEligible(s.bonds[0],2)"),true);
 assert.equal(run("expertCase();s.bonds[0].name='Privado';saleEligible(s.bonds[0],2)"),false);
});
test('Cupo USD, entidades independientes y cambio diferido',()=>{
 const run=scenario();
 run("issueUSD(1000,3);tradeFX(false,1000)");
 assert.equal(run("liquidityPlan(1).gap"),3);
 assert.throws(()=>run("authorizeALCO(fxOffer(1e8,1),'Dirección')"));
 run("authorizeALCO(fxOffer(1002,1),'Dirección')");
 assert.equal(run('usdPosition()'),0);
 assert.equal(run('liquidityPlan(1).gap'),0);
 run('expert().pause=0;walk(1)');assert.equal(run('usdPosition()'),1002,run('JSON.stringify(expert())'));
 assert.equal(run('expert().pause=0;walk(2);s.debts.some(x=>x.qty)'),false);
 assert.equal(run('reconciled()'),true);
 assert.equal(run("hub().mergers=[{name:'B',available:1e8}];liquidityPlan(0,0,1).opening"),1e8);
 assert.equal(run('liquidityPlan().gap'),2);
});
test('Una semana equivale a siete días manuales',()=>{
 const a=scenario(),b=scenario();
 for(const r of [a,b]) r('expert().pause=0');
 a('walk(7)');for(let i=0;i<7;i++)b('walk(1)');

 assert.ok(a('JSON.stringify(s)')===b('JSON.stringify(s)'));
});
test('Pausa, CFO fuera de cupo y reanudación sin saldos ficticios',()=>{
 const r=scenario();
 assert.equal(r('expert().mode=2;expert().limit=1000;walk(7);dayNo()'),1);
 assert.equal(r('s.cash'),8e6);
 assert.equal(r("expert().ack=expert().stop;walk(5);s.debts[0].overdue"),true);
 assert.equal(r("s.cash"),8e6);
 assert.equal(r("expertCase();expert().mode=2;expert().limit=2e6;walk(1);s.cash"),10e6);
});
test('Fallo en cierre conserva los días confirmados y permite reintento',()=>{
 const {run}=game();
 run("startExpert().pause=0;const original=closePeriod;closePeriod=()=>{original();throw Error('Folio 321')};walk(30)");
 assert.match(run('expert().error'),/321/);
 assert.equal(run('dayNo()'),30);
 assert.equal(run('s.reports.length'),0);
 assert.equal(run('closePeriod=original;walk(1);s.reports.length'),1);
 assert.equal(run('reconciled()&&valid(s)'),true);
});
const makeClient = `
 const customer=enroll({name:'Valentina',income:70000,expenses:7000,wealth:150000});
 const baseOffer={mode:2,ref:2,rate:4,delta:-.1,min:0,max:15,every:1,speed:100,limit:100,delay:1,manual:0};
 function account(kind=0,options={}){
  return openContract(customer.id,{...baseOffer,kind,balance:36000,minimum:0,top:1e6,base:0,tax:10,renew:0,fee:0,free:1,withdraw:5,penalty:1,currency:0,...options});
 }
 const a=account(),b=account();
 const application={...baseOffer,rate:12,ref:4,kind:0,amount:20000,term:12,method:0,grace:0,fullGrace:0,pledge:25000,upfront:1,feePct:1,insurance:10,taxRate:15,currency:0};
`;
const goldCredit=makeClient+`
 const origin=account(0,{balance:100000,mode:0});
 const cash0=s.cash,capital0=capital();
 const q=submitLoan(customer.id,{...application,mode:0,term:24,feePct:0,insurance:0,upfront:0,destination:origin.id,deferred:1});
 decideLoan(q,true);decideLoan(q,true);
 const loan=s.loans.find(v=>v.folio===q.folio);
`;
test('Migración aislada, configuración e instrucción pendiente recuperable',()=>{
 const g=game();
 g.run("s.dr[1]=4.22;s.fee=38;post('Configuración')");
 const old=g.snapshot(),v=game(old);
 const orig=JSON.parse(old);
 assert.equal(v.run('s.cash'),orig.cash);
 assert.equal(v.run('s.dr[1]'),4.22);
 assert.deepEqual(JSON.parse(v.run('JSON.stringify(s.history)')),orig.history);
 v.run("startExpert();post('Inicio')");
 const restored=game(v.snapshot());
 assert.equal(restored.run("s.fee===38&&s.dr[1]===4.22&&valid(s)&&reconciled()"),true);
 const h=game();h.run("expertCase();authorizeALCO(optionsALCO()[0],'Dirección');walk(1)");
 const h2=game(h.snapshot());
 assert.equal(h2.run('walk(1);s.cash'),13880000);
 assert.equal(game(h2.snapshot()).run('walk(1);s.cash'),13880000);
});
test('Trayectoria, tres mandatos, balance separado y riqueza conservada',()=>{
 const r=scenario();
 r("s.personal=12345;const wealth=s.personal+equityValue();openPage=()=>{};const offers=s.career.offers");
 assert.equal(r("offers.map(x=>jobType(x.id)).join()"),'Banco,Financiera,Cooperativa,Microfinanciera');
 r('takeJob(2)');
 assert.equal(r("s.personal===wealth&&!debt()&&!bonds()&&s.career.past.length===1&&expertCharter().limit===.15&&reconciled()&&valid(s)"),true);
});
test('Cohorte por antigüedad, versión de origen y realizaciones',()=>{
 const {run}=game();
 run('startExpert().pause=0;'+goldCredit+"const v=JSON.stringify(loan.vintage);hub().settings.weights0={scale:2};payFromAccount(loan,origin);post('Cobro')");
 assert.equal(run("v===JSON.stringify(loan.vintage)&&expert().cases[loan.folio].interest>0"),true);
 assert.equal(run('walk(30);expert().groups[0]?.age'),1);
 run("loan.arrears=1;loan.daysLate=31;loan.pledge=0;loan.executionMonth=5;walk(90)");
 assert.equal(run("expert().groups[0].d90>0&&expert().groups.some(x=>x.d60>0)&&expert().groups.some(x=>x.d30>0)"),true);
 run("walk(30);recover(loan.folio,100);post('Recuperación');walk(30)");
 assert.equal(run("expert().groups[0].loss>100&&expert().groups[0].recovered===100&&reconciled()"),true);
 assert.equal(run("expert().history.every(a=>cents(a.net)===cents(a.base+a.market+a.player+a.delegated+a.carry+a.residual))"),true);
});
test('Captación y coste con rezago, mismas semillas y varios mercados',()=>{
 for(const seed of [1,77,3200,86542,2027]){
  const results=[0,1].map(delta=>{
   const {run}=game();
   run("startExpert().pause=0;s.track.dr=false;s.desk.seed=s.desk.marketSeed="+seed+";s.dr[2]+="+delta+";walk(30)");
   const d=run("s.dep[2]"),cost=run("s.reports[0].paid");
   return [d,cost,run("walk(30);s.dep[2]")];
  });
  const [a,b]=results;
  console.log({seed,coste:b[1]-a[1],saldo1:b[0]-a[0],saldo2:b[2]-a[2]});
  assert.equal(a[0],b[0]);assert.ok(a[1]<b[1]);assert.ok(a[2]<b[2]);
 }
});
test('Vencimientos incompletos y cobros dudosos nunca aportan caja',()=>{
 const r=scenario();
 assert.equal(r("s.loans[0].arrears=2;liquidityPlan().days[9].cash"),-4e6);
 r("delete s.loans[0].dueDay;delete s.loans[0].term");
 assert.match(r('liquidityPlan().notes.join()'),/sin vencimiento/);
 assert.equal(r('liquidityPlan().end30'),-4e6);
});
test('Precio firmado, límites de dificultad, congelación de crédito y rechazo de firma',()=>{
 const r=scenario();
 r("const [sale,draw,stop]=optionsALCO()");
 assert.throws(()=>r("authorizeALCO({...sale,cost:1},'Dirección')"));
 assert.throws(()=>r("authorizeALCO(draw,'CFO')"));
 r("authorizeALCO(stop,'Dirección')");
 assert.throws(()=>r("approve(s.pending[0])"),/pausados/);
 assert.equal(r('expert().hard=1;lineRoom()'),1600000);
 assert.throws(()=>r("authorizeALCO(draw,'Dirección')"));
 assert.equal(r("s.cash===8000000&&reconciled()"),true);
});
test('Escenarios reproducibles y pérdidas distintas por sector',()=>{
 for(const scenario of [3,6,7]){
  const projections=[0,1].map(()=>{
   const {run}=game();
   run("startExpert().pause=0;Object.assign(s.desk,{seed:2027,marketSeed:2027,scenario:"+scenario+",months:2});"+goldCredit+"post('Origen')");
   if(scenario===6)assert.ok(run("riskOf(loan)>riskOf(loan,scenarios[0])"));
   return run("walk(60);ensure(s.t===2&&reconciled(),'Cierre');JSON.stringify([s.dep,s.cash,s.base,s.reports])");
  });
  assert.equal(projections[0],projections[1]);
 }
});
test('Sin puntos por transferencias internas, sin cobros dobles de órdenes',()=>{
 const {run}=game();
 run("startExpert();"+makeClient+"post('Cuentas');const scoreBefore=mandateScore().score;settlement(0,0,1,1000,0);post('Interna')");
 assert.equal(run("scoreBefore===mandateScore().score&&reconciled()"),true);
 run("const o=queueTransfer({from:a.id,to:0,reference:'SALIDA',kind:24,amount:1000,delay:1});authorize(o)");
 assert.equal(run("liquidityPlan().flows.filter(x=>x.ref==='SALIDA').length"),1);
});
test('Restauración rechaza una firma alterada y una garantía huérfana',()=>{
 const r=scenario();
 r("authorizeALCO(optionsALCO()[0],'Dirección')");
 assert.equal(r('valid(s)'),true);
 assert.equal(r('expert().orders[0].cost=0;valid(s)'),false);
 assert.equal(r('expert().orders=[];valid(s)'),false);
});
test('Un desfase USD pausa aun con lempiras suficientes hasta autorizar la conversión',()=>{
 const r=scenario();
 r("expertCase(true);issueUSD(1000,3);tradeFX(false,1000);walk(1)");
 assert.match(r('expert().stop'),/USD/);
 assert.equal(r('dayNo()'),1);
 r("authorizeALCO(fxOffer(1002,1),'Dirección');walk(3)");
 assert.equal(r('dayNo()===4&&!s.debts.some(x=>x.qty)&&reconciled()&&valid(s)'),true);
});
