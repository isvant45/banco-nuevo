import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const html = readFileSync(new URL('../banca-del-valle/index.html', import.meta.url), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];

// Ejecutar el mismo script y la misma ruta de guardado que la página portátil.
function game(saved: string | null = null) {
  const element = { close() {}, setAttribute() {} };
  const ctx = createContext({
    document: {
      getElementById: (id: string) => id === 'messages' ? null : element,
      querySelectorAll: () => [], querySelector: () => element, addEventListener() {}
    },
    localStorage: { getItem: () => saved, setItem: (_: string, v: string) => { saved = v; } },
    setInterval() {}, clearInterval() {}, setTimeout() {}, clearTimeout() {}, confirm: () => true, structuredClone
  });
  const run = (code: string) => runInContext(code, ctx);
  run('Math.random=()=>0.32');
  run(script);
  return {run, state: run('s'), snapshot: () => { run('save()'); return saved!; }};
}

for (const grade of [69.999, 69.9999, 70, 70.001]) {
  test('Educación con promedio ' + grade, () => {
    const {run, state:s} = game();
    s.edu.fund = 0;
    run('admissions(20000); const x=s.pending[0]');
    const x = s.pending[0];
    x.grades = [grade, grade, grade];
    run('educationReview(x)');
    assert.equal(s.pending.includes(x), grade >= 70);
    if (grade >= 70) {
      assert.equal(x.approved, true);
      assert.match(x.waiting, /fideicomiso/);
    } else assert.equal(s.rejections[0].folio, x.folio);
  });
}

test('Desembolso atómico y comisión mensual separada', () => {
  const g = game(), s = g.state;
  const cash = s.cash, fund = s.edu.fund;
  g.run('admissions(20000); const x=s.pending[0]; x.grades=[69.99,70,70.01]');
  s.edu.fund = 9999;
  g.run('educationReview(x); educationReview(x)');
  assert.equal(s.cash, cash);
  assert.equal(s.edu.grants, 0);
  s.cash = 0;
  s.edu.fund = fund;
  g.run('educationReview(x)');
  assert.match(s.pending[0].waiting, /liquidez del banco/);
  assert.equal(s.edu.fund, fund);
  assert.equal(s.edu.events.length, 1);
  s.cash = cash;
  g.run('educationReview(x); educationReview(x)');
  assert.equal(s.cash, cash-10000);
  assert.equal(s.edu.fund, fund-10000);
  assert.equal(s.edu.grants, 10000);
  assert.equal(s.edu.events.length, 2);
  assert.equal(s.loans.at(-1).amount, 10000);
  const interest = s.loans.slice(0,-1).reduce((v:number,l:any)=>v+l.amount*l.rate/1200,0)
    + 10000*0.04/12 + s.cash*(s.base-1)/1200;
  g.run('closeMonth()');
  assert.equal(s.reports[0].trustFee, 66600);
  assert.equal(s.edu.fees, 66600);
  assert.ok(Math.abs(s.reports[0].interest-interest)<1e-6);
  const copy = game(g.snapshot());
  assert.equal(copy.state.edu.fees, 66600);
  const month = copy.run('trustMonth()');
  assert.ok(month>0);
  const repeat = game(copy.snapshot());
  assert.equal(repeat.run('trustMonth()'), 0);
  assert.equal(repeat.state.edu.fees, 66600+month);
});

function cardGame() {
  const g = game();
  g.run('issueCard(s.plastic.queue[0],s.plastic.plans[0].min)');
  Object.assign(g.state.plastic.plans[0], {fee:350, waive:10000, usd:2, worth:0.5});
  g.state.plastic.accounts[0].gross = 0;
  return g;
}

for (const spent of [9999.99,10000,10000.01]) {
  test('Renovación anual con consumo ' + spent, () => {
    const g = cardGame();
    for(let i=0;i<12;i++) assert.equal(g.run('cardClose().fees'),0);
    g.state.plastic.accounts[0].spent = spent;
    const renewal = g.run('cardClose()');
    assert.equal(renewal.fees, spent<10000 ? 350 : 0);
    assert.equal(renewal.waived, spent>=10000 ? 1 : 0);
    const copy = game(g.snapshot());
    assert.equal(copy.state.plastic.accounts[0].age,13);
    for(let i=0;i<11;i++) assert.equal(copy.run('cardClose().fees'),0);
    assert.equal(copy.run('cardClose().fees'),350);
  });
}

test('Cancelar antes de renovar', () => {
  const g=cardGame();
  g.state.plastic.accounts[0].age=12;
  g.run("act('ccCancel',0)");
  const copy=game(g.snapshot());
  assert.equal(copy.state.plastic.accounts.length,0);
  assert.equal(copy.run('cardClose().fees'),0);
});

test('Copia v4, puntos e Incrementa', () => {
  const g=cardGame();
  g.run('s.base=6.25; trackRates()');
  const caps='s.retail.plans.filter(p=>p.peg).map(p=>p.top).join()';
  assert.equal(g.run(caps),'6,9');
  const before=g.snapshot(), copy=game(before);
  assert.deepEqual(JSON.parse(copy.snapshot()),JSON.parse(before));
  assert.equal(copy.run('cardPoints(s.plastic.accounts[0],s.plastic.plans[0],20*s.fx)'),10);
  assert.equal(copy.run('s.plastic.accounts[0].points*s.plastic.plans[0].worth'),5);
  copy.run('s.base=4.25; trackRates()');
  assert.equal(copy.run(caps),'4,7');
});

test('Renovación en cuotas conserva el saldo tras recargar', () => {
  const g = cardGame();
  g.state.plastic.accounts[0].age = 12;
  Object.assign(g.state.plastic.plans[0], {fee:100, installments:3});
  assert.equal(g.run('cardClose().fees'), 33.33);
  const copy = game(g.snapshot());
  assert.equal(copy.run('cardClose().fees'), 33.34);
  assert.equal(copy.run('cardClose().fees'), 33.33);
  assert.equal(copy.run('cardClose().fees'), 0);
  assert.equal(copy.state.plastic.accounts[0].due, 0);
});

function reconcile(g:ReturnType<typeof game>){
  const b=g.state.book;
  assert.ok(!b.bal.error, JSON.stringify(b.rows.find((r:any)=>r.lines.error)));
  for(const r of b.rows)assert.equal((Object.values(r.lines) as number[]).reduce((a,b)=>a+b,0),0);
  assert.equal(g.run('trial().every(([k,d,c,v])=>d-c===v)'),true);
  assert.equal(g.run('Object.entries(auxiliaries()).every(([k,v])=>v===(s.book.bal[k]||0))'),true);
  assert.equal(g.run('valid(s)'),true);
}

test('Cuota nivelada, gracia, prepago y refinanciamiento',()=>{
  const g=game(),cap=g.run('capital()');
  assert.equal(g.run('payment(1200,0,12)'),100);
  g.run("const x=originate('Luz',1200,12,13,1,0,false,800);post('Préstamo')");
  assert.equal(g.run('capital()'),cap);
  assert.equal(g.run('installment(x).principal'),0);
  assert.equal(g.run('installment(x).interest'),12);
  g.run("closeMonth();modifyLoan(x.folio,0,200);modifyLoan(x.folio,1,18);post('Abono')");
  assert.equal(g.run('x.amount'),1000);
  assert.equal(g.run('x.term'),18);
  g.run("modifyLoan(x.folio,2,10);modifyLoan(x.folio,0,1000);post('Liquidación')");
  assert.equal(g.run('x.rate===s.lr[0]&&!s.loans.includes(x)'),true);
  reconcile(g);
});

test('Provisión, ejecución al 70 %, castigo y recuperación sin duplicación',()=>{
  const g=game();
  g.run("const x=originate('Ana',10000,0,12,0,2000,false,600);post('Alta');Math.random=()=>{Math.random=()=>.32;return 0};closeMonth();Math.random=()=>.32");
  assert.equal(g.run('x.arrears'),1);
  assert.equal(g.run('allowance()'),1433.33);
  g.run('for(let i=0;i<5;i++)closeMonth()');
  assert.equal(g.run('allowance()'),0);
  assert.equal(g.run('s.desk.losses[0].balance'),8600);
  assert.equal(g.run('s.book.bal.loss'),860000);
  g.run("recover(x.folio,8600);post('Recuperación')");
  assert.throws(()=>g.run('recover(x.folio,1)'));
  reconcile(g);
});

test('Pagos internos, POS, ACH y divisas concilian sin ingresos ficticios',()=>{
  const g=game();
  g.run(`const initialCapital=capital();
    for(const id of [1,2]){
      s.retail.accounts.push({p:{...s.retail.plans[0]},holder:'Ana '+id,id,balance:2000,low:2000,prior:2000,current:1,recurring:0,cardId:0,last:0,flow:0,age:0});
      s.retail.serial=id;s.cash+=2000;post('Depósito');
    }
    settlement(0,0,1,100,0);post('Transferencia');
    settlement(1,0,1,500,2,'PO-13');post('POS');
    settlement(2,0,1,200,0);post('ACH');
    tradeFX(true,50);post('Compra');tradeFX(false,20);post('Venta')`);
  assert.equal(g.run('capital()-initialCapital'),10);
  assert.equal(g.state.retail.accounts[1].balance,2590);
  assert.equal(g.state.desk.usd,30);
  assert.throws(()=>g.run('settlement(0,0,1,2000,0)'));
  assert.throws(()=>g.run("settlement(1,0,1,500,2,'PO-13')"),/referencia/);
  g.run('closeMonth()');
  reconcile(g);
});

test('Tiempo, reproducción tras recarga y escenarios',()=>{
  const g=game();
  g.run('walk(1)');
  assert.equal(g.state.day,2);
  const copy=game(g.snapshot());
  for(const instance of [g,copy]){
    instance.run('s.desk.scenario=2;s.desk.months=3;walk(179)');
    assert.equal(instance.state.t,6);
    assert.equal(instance.state.desk.months,0);
    reconcile(instance);
  }
  assert.deepEqual(JSON.parse(g.snapshot()),JSON.parse(copy.snapshot()));
});

test('Horizontes mensuales hasta veinte años, integridad del libro',()=>{
  const g=game();
   g.run('s.fee=75;s.staff[3]=true;s.dr=[1,2,3];s.auto=true;s.agents[0].on=true');
  for(const n of [1,6,12,24,60,120,240]){
    g.run('while(s.t<'+n+'&&!s.ended){if(s.trust<70)act("charity");closeMonth()}');
    assert.equal(g.state.t,n,g.state.ended);
    reconcile(g);
  }
  const copy=game(g.snapshot());
  assert.equal(copy.state.t,240);
  copy.state.book.rows[0].lines.cash=1;
  assert.equal(copy.run('valid(s)'),false);
});

test('Fundación sin cartera, competencia, presupuesto y tesorería',()=>{
  const g=game();
  g.run("newInstitution('Banco Sur','Ana',12000000,60000,80,1,0,17)");
  assert.equal(g.run('capital()'),12000000);
  assert.equal(g.run('credit()+totalDeposits()+s.clients'),0);
  g.run('Object.assign(s.desk,{compete:true,advisers:3,budget:400000});closeMonth()');
  assert.equal(g.run('s.desk.offers.length'),6);
  assert.ok(g.run('s.reports[0].operating')>=3*18000);
  reconcile(g);
  const h=game();
  h.run("s.desk.auto=70;autoLiquidity();post('Línea')");
  assert.equal(h.run('s.cash'),h.run('totalDeposits()*.7'));
  reconcile(h);
});

test('Seguro de deuda cubre solo el saldo sin garantía al sexto mes',()=>{
  const g=game();
  g.run(`const x=originate("Rosa",10000,0,12,0,2000,false,600);
    protectLoan(x.folio,9000,100,6);post("Póliza");
    Math.random=()=>{Math.random=()=>.32;return 0};
    for(let m=0;m<6;m++)closeMonth()`);
  assert.equal(g.state.desk.cover,8600);
  assert.equal(g.state.desk.premium,60);
  assert.equal(g.state.desk.losses.length,0);
  assert.equal(g.state.book.bal.loss,0);
  reconcile(g);
});

test('Mercado fijo, alza y baja, diferencial negativo, contratos variables y estrés',()=>{
  const g=game();
  g.run(`const fixed=originate('Fijo',10000,12,24,0,0,false,820);
    const variable=originate('Variable',10000,12,24,0,0,true,820);
    s.track.dr=true;s.gaps.dr=[-10,30,-1];s.base=6.25;trackRates();trackRates()`);
  assert.equal(g.run('s.dr.join()'),'0,25,5');
  g.run('s.base=8.25;trackRates()');
  assert.equal(g.run('s.dr[2]'),7);
  assert.equal(g.run('marketCap(2)'),11);
  g.run('s.base=4.25;trackRates();closeMonth()');
  assert.equal(g.run('fixed.rate'),12);
  assert.equal(g.run('variable.rate'),10.75);
  reconcile(g);
  for(let i=0;i<6;i++){
    const copy=game(g.snapshot());
    copy.run('s.desk.scenario='+i+';s.desk.months=1;closeMonth()');
    reconcile(copy);
  }
});

test('Fórmulas financieras y alteración de saldos en el archivo',()=>{
  const g=game();
  const a=g.run('financialAnalysis(1200,12,12,100,0)');
  assert.equal(a.simple,144);
  assert.equal(a.npv,0);
  assert.ok(Math.abs(a.irr)<1e-9);
  assert.ok(Math.abs(a.tea-12.68250301319698)<1e-8);
  assert.ok(Math.abs(a.compound-1352.190036)<1e-5);
  assert.equal(a.daily,.4);
  const before=g.state.cash;
  assert.equal(g.run('valid({...s,cash:s.cash+1})'),false);
  assert.equal(g.state.cash,before);
  assert.equal(g.run('valid(s)'),true);
});

test('Aportes y dividendos explican las variaciones patrimoniales',()=>{
  const g=game();
  g.run("s.cash+=250000;post('Aporte',null,250000);s.payout=50;s.fee=85;closeMonth()");
  assert.equal(g.state.book.bal.issue,-25000000);
  const r=g.state.reports[0];
  assert.ok(r.div>0);
  assert.equal(g.state.book.bal.div,Math.round(r.div*100));
  assert.ok(Math.abs(r.end-(r.start+250000+r.net-r.div))<.01);
  reconcile(g);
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

test('Tasa vinculada conserva el diferencial al tocar el piso y el techo',()=>{
 const g=game();
 g.run(makeClient);
 assert.equal(g.run('[3,2,1,5].map(v=>quoteRate(baseOffer,v)).join()'),'2.9,1.9,0.9,4.9');
 assert.equal(g.run('quoteRate({...baseOffer,min:3},2)'),3);
 assert.equal(g.run('quoteRate({...baseOffer,max:3},5)'),3);
 assert.equal(g.run('baseOffer.delta'),-.1);
 g.run("account(15);account(16);s.base=6.25;trackRates();post('Contratos')");
 assert.equal(g.run("accountsFor(customer.id).slice(2).map(a=>a.p.top).join()"),'6,9');
 const copy=game(g.snapshot());
 copy.run('s.base=4.25;trackRates()');
 assert.equal(copy.run("s.retail.accounts.slice(2).map(a=>a.p.top).join()"),'4,7');
 reconcile(copy);
});

test('Plazo de siete días, bloqueo, retención, renovación y vencimiento',()=>{
 const g=game();
 g.run(makeClient+"const d=account(26,{rate:10});post('Apertura')");
 assert.throws(()=>g.run('checkBalance(d,-1)'));
 g.run('accountOperation(a,1,35500)');
 assert.throws(()=>g.run('settlement(0,0,1,501,0)'));
 g.run('accountOperation(a,0,0)');
 assert.throws(()=>g.run('settlement(0,0,1,1,0)'));
 g.run('walk(5)');
 const copy=game(g.snapshot());
 copy.run('walk(3)');
 assert.equal(copy.run('hub().terms.length'),0);
 assert.equal(copy.run('hub().tax'),7);
 assert.equal(copy.run('s.retail.accounts.at(-1).balance'),36063);
 reconcile(copy);
});

test('Transferencia reservada, reversión única y rechazo de referencia duplicada',()=>{
 const g=game();
 g.run(makeClient+`const order={from:a.id,to:b.id,reference:'C01',kind:7,amount:500,delay:2};
 const q=queueTransfer(order);post('Reserva')`);
 assert.equal(g.run('spendable(a)'),35500);
 assert.throws(()=>g.run('queueTransfer(order)'));
 g.run("authorize(q);post('Compensación')");
 reconcile(g);
 g.run('walk(3)');
 assert.equal(g.run('q.state'),'Liquidada');
 g.run("reverseOrder(q);post('Reversión')");
 assert.equal(g.run('a.balance===b.balance'),true);
 assert.throws(()=>g.run('reverseOrder(q)'));
 reconcile(g);
});

test('Crédito delegado, consentimiento manual, ponderaciones y cobro de cuota',()=>{
 const g=game();
 g.run(makeClient+`
 const policy={kind:0,segment:0,min:1,max:100000,low:65,high:100,term:48,dti:55,ltv:0,risk:40,returnMin:-100,exposure:2e5,level:1,action:0};
 registerRule(policy);const q=submitLoan(customer.id,application);post("Desembolso")
 `);
 assert.equal(g.run('q.state'),'Desembolsada');
 assert.throws(()=>g.run('registerRule(policy)'));
 assert.throws(()=>g.run('decideLoan(q,true)'));
 assert.equal(g.run('sum(rating(customer).weights)'),100);
 g.run('closeMonth()');
 assert.equal(g.run('loansFor(customer.id)[0].paid.length'),1);
 reconcile(g);
 const copy=game(g.snapshot());
 assert.equal(copy.run('hub().people.length'),1);
 reconcile(copy);
});

test('Métodos de amortización y gracia total extinguen el saldo',()=>{
 const g=game();
 g.run(makeClient);
 for(let i=0;i<9;i++){
  g.run(`{const x={...application,duration:12,method:${i},grace:2,fullGrace:1};
   while(x.term){const v=planPayment(x);x.amount=round2(x.amount+v.accrued-v.principal);x.term--;if(x.grace)x.grace--}
   hub().remaining=x.amount}`);
  assert.equal(g.run('hub().remaining'),0);
 }
});

test('Mercado de dinero, moneda extranjera, encaje, liquidación y venta',()=>{
 const g=game();
 g.run(`const bond={face:10000,currency:0,days:7,fee:15,collateral:0,rate:6,tax:10,hold:0,auction:0,renew:0,kind:0,issuer:1};
 deal(bond);deal({...bond,kind:19});spotTrade({currency:2,sell:0,qty:500,spread:1});teller({where:0,action:0,amount:500});post("Mercado");walk(4)`);
 reconcile(g);
 g.run('walk(6)');
 assert.equal(g.run('hub().instruments.length'),0);
 reconcile(g);
});

test('Reglas condicionales, límites de presupuesto y prioridades',()=>{
 const g=game();
 g.run(`const r={id:1,enabled:true,a:0,op:0,v:10,logic:1,b:2,op2:0,v2:10,then:5,other:14,budget:25000,wait:30,last:-90,approval:0};
 runRule(r);runRule(r)`);
 assert.equal(g.run('bonds()'),25000);
 assert.equal(g.run('hub().decisions.length'),1);
 reconcile(g);
});

test('Bisiesto, efectos de nómina, oficina, tecnología, publicidad y competencia',()=>{
 const g=game();
 g.run(`hub().profile.year=2028;hub().profile.civil=true;
 hirePerson(3);openOffice({mode:1,city:0,budget:20000,type:1});
 startTech({type:1,months:1,life:24,budget:50000});launchAd({type:2,budget:15000,segment:2,city:0,months:3});
 post('Inversiones');walk(60)`);
 assert.equal(g.state.t,2);
 assert.equal(g.state.day,1);
 assert.equal(g.run('hub().rivals.length'),24);
 assert.ok(g.run('hub().ads[0].clients>0&&hub().projects[0].availability>0'));
 reconcile(g);
});

test('Grupo, seguro y fideicomiso mantienen separados los fondos',()=>{
 const g=game();
 g.run(`pay(500000);hub().subs.push({id:idNext(),assets:600000,equity:500000,debt:100000,yield:12,budget:2000});
 hub().trusts.push({balance:600000,rate:2,left:6,fees:0});hub().covers.push({left:12,premium:150,share:10,fees:0});
 post("Aporte");closeMonth()`);
 assert.equal(g.run('hub().trusts[0].balance'),599000);
 assert.equal(g.run('hub().covers[0].fees'),15);
 assert.equal(g.run('cents(hub().subs[0].assets)-cents(hub().subs[0].debt)-cents(hub().subs[0].equity)'),0);
 reconcile(g);
});

test('Simulación de estrés aislada y cartera agregada de un millón',()=>{
 const g=game();
 g.run("s.clients=1e6;hub().cohorts.push({n:992800,segment:2,avg:100});closeMonth()");
 const before=g.snapshot();
 assert.equal(g.run('stressTests().length'),17);
 assert.equal(before,g.snapshot());
 assert.ok(g.state.clients<=1e6);
 reconcile(g);
});

test('Una partida guardada por la edición v4 conserva cada campo tras dos cargas',()=>{
 const raw=readFileSync(new URL('./fixtures/valle-v4.json',import.meta.url),'utf8');
 const g=game(game(raw).snapshot());
 const migrated=JSON.parse(g.snapshot());
 for(const [key,value] of Object.entries(JSON.parse(raw)))assert.deepEqual(migrated[key],value,key);
 reconcile(g);
});

test('Desembolso interno de L 100,000 aumenta crédito y depósitos por igual',()=>{
 const g=game();
 g.run(makeClient+`post("Apertura");
 const start=[s.cash,totalDeposits(),credit(),capital()];
 const q=submitLoan(customer.id,{...application,amount:100000,term:36,upfront:0,destination:a.id,deferred:1});
 decideLoan(q,true)`);
 assert.equal(g.run("q.state"),'Autorizada');
 assert.equal(g.run("credit()===start[2]"),true);
 g.run('decideLoan(q,true);post("Abono")');
 assert.equal(g.run('s.cash===start[0]&&totalDeposits()===start[1]+100000&&credit()===start[2]+100000&&capital()===start[3]'),true);
 reconcile(g);
});

test('Distribución de pérdidas con exposición cierta, nula y condicional',()=>{
 const g=game();
 const result=g.run('creditDistribution({loans:[[0,900],[1,400]],buffer:300,trials:10000,seed:10})');
 assert.deepEqual({...result},{mean:400,var99:400,es:400,breach:1});
 const run=()=>g.run('creditDistribution({loans:[[.5,500]],buffer:1000,trials:10000,seed:11})');
 assert.deepEqual(run(),run());
 assert.ok(Math.abs(run().mean-250)<10);
});

test('El reloj detiene un avance prolongado ante solicitudes y guarda su informe',()=>{
 const g=game();
 g.run('hub().flags=[3];clockStart();clockStep(90)');
 assert.ok(g.run("hub().run.stop===pauseLabels[3]&&hub().run.end-hub().run.start<=7"));
 const copy=game(g.snapshot());
 assert.equal(copy.run('hub().run.end'),g.run('dayNo()'));
 reconcile(copy);
});

test('La mesa de divisas y banca internacional comparten los USD y su reserva',()=>{
 const g=game();
 g.run(`const start=capital();tradeFX(true,100);post('Compra');
 spotTrade({currency:1,sell:1,qty:80,spread:1});post('Venta');
 hub().money[1].floor=10;`);
 assert.equal(g.run('usdPosition()'),20);
 assert.equal(g.run('round2(capital()-start)'),g.run('round2(80*s.fx*.01)'));
 assert.throws(()=>g.run("tradeFX(false,11)"));
 g.run("spotTrade({currency:1,sell:0,qty:10,spread:0});tradeFX(false,20);post('Liquidar')");
 assert.equal(g.run("usdPosition()"),10);
 reconcile(g);
});

test('Recesión, inflación, corrida, devaluación y expansión alteran el cierre',()=>{
 const cases=Array.from({length:6},(_,i)=>{
  const g=game();
  g.run(`s.desk.scenario=${i};s.desk.months=1;closeMonth()`);
  reconcile(g);
  return g.run('({...economy(),dep:totalDeposits(),exchange:s.fx})');
 });
 const [base,recession,inflation,run,fx,boom]=cases;
 assert.ok(recession.g<base.g&&inflation.inflation>base.inflation);
 assert.ok(run.dep<base.dep&&fx.exchange>base.exchange&&boom.g>base.g);
});

test('Pérdida extrema termina el mandato y el cierre rentable eleva capital',()=>{
 for(const amount of [-15000000,5000000]){
  const g=game();
  g.run(`const start=capital();${amount<0?'cost':'collect'}(${Math.abs(amount)});post('Choque');closeMonth()`);
  assert.equal(!!g.state.ended,amount<0);
  assert.equal(g.run('capital()>start'),amount>0);
  assert.equal(g.run('s.reports[0].net>0'),amount>0);
  reconcile(g);
 }
});

test('Quiebra de un competidor y mora total en la cartera nueva',()=>{
 const g=game();
 g.run(`const rival=hub().rivals[1];rival.equity=1;rival.loans=0;
 const x=originate("Eva",40000,9,24,0,0,false,510);x.arrears=3;post("Crédito");closeMonth()`);
 assert.equal(g.run('rival.status'),'Liquidado');
 assert.equal(g.run('impairment(x).pd'),1);
 assert.ok(g.run('x.provision>0'));
 reconcile(g);
});

test('Una orden fallida revierte también las partidas del diario',()=>{
 const g=game();
 const before=g.snapshot();
 assert.throws(()=>g.run(`atomic('Exceso',()=>{cost(s.cash+1);post('Exceso')})`));
 assert.equal(g.snapshot(),before);
});
