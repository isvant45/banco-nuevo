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
    assert.equal(renewal.fees, spent<=10000 ? 350 : 0);
    assert.equal(renewal.waived, spent>10000 ? 1 : 0);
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
  h.run("const openingCash=s.cash;s.desk.auto=70;autoLiquidity();post('Propuesta')");
  assert.equal(h.run('s.cash'),h.run('openingCash'));
  assert.equal(h.run('hub().fundingProposal.gap'),h.run('round2(totalDeposits()*.7-s.cash)'));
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

const goldCredit=makeClient+`
 const origin=account(0,{balance:100000,mode:0});
 const cash0=s.cash,capital0=capital();
 const q=submitLoan(customer.id,{...application,mode:0,term:24,feePct:0,insurance:0,upfront:0,destination:origin.id,deferred:1});
 decideLoan(q,true);decideLoan(q,true);
 const loan=s.loans.find(v=>v.folio===q.folio);
`;

test('Oro 1 · depósito, desembolso, ACH confirmado y pago propio con recarga',()=>{
 const g=game();
 g.run(goldCredit);
 assert.equal(g.run('origin.balance'),120000);
 assert.equal(g.run('s.cash===cash0&&capital()===capital0'),true);
 assert.equal(g.run('s.book.rows.find(x=>x.ref==="D"+origin.id).lines.cash'),10000000);
 g.run(`const o=queueTransfer({reference:'O-1',kind:24,amount:1000,delay:0,from:origin.id,to:0})`);
 assert.equal(g.run('spendable(origin)'),119000);
 assert.throws(()=>g.run('authorize(o,o.maker)'));
 g.run('authorize(o)');
 assert.equal(g.run('s.book.bal.settling'),-100000);
 assert.equal(g.run('s.cash===cash0'),true);
 assert.throws(()=>g.run("finishOrder(o,'TEST')"));
 g.run("s.desk.hour=10;finishOrder(o,'ACK-1')");
 assert.equal(g.run('s.cash===cash0-1000&&s.book.bal.settling===0'),true);
 assert.throws(()=>g.run("finishOrder(o,'ACK-1')"));
 g.run('payFromAccount(loan,origin)');
 assert.equal(g.run('origin.balance'),118058.53);
 assert.equal(g.run('loan.amount'),19258.53);
 assert.equal(g.run('s.book.rows[0].lines.interest'),-20000);
 assert.equal(g.run('s.cash===cash0-1000&&capital()===capital0+200'),true);
 assert.throws(()=>g.run('payFromAccount(loan,origin)'));
 reconcile(g);
 const copy=game(g.snapshot());
 assert.equal(copy.state.book.seq,g.state.book.seq);
 copy.run("const loan=loansFor(hub().people[0].id)[0];closeMonth()");
 assert.equal(copy.run('loan.paid.length'),1);
 reconcile(copy);
});

test('H01 · el libro rechaza operaciones incompletas incluso sin formulario',()=>{
 const g=game(),seq=g.state.book.seq;
 assert.throws(()=>g.run('entry("Inválido",{cash:50000})'));
 assert.throws(()=>g.run('entry("Inválido",{cash:NaN})'));
 assert.throws(()=>g.run('entry("Cerrado",{cash:10,issue:-10},-1)'));
 assert.throws(()=>g.run('atomic("Sin origen",()=>s.cash+=500)'));
 assert.equal(g.run('s.book.seq'),seq);
 assert.equal(g.run('reconciled()'),true);
});

test('Oro 2 · H02 y H08 · tránsito, ventanas, recarga y devolución confirmada',()=>{
 const g=game();
 g.run(makeClient+`const order={reference:'EXT',kind:24,amount:1000,delay:0,from:a.id,to:0};
 const o=queueTransfer(order);authorize(o);s.desk.hour=11;`);
 assert.equal(g.run('paymentWindow(24,0,0).window'),14);
 assert.equal(g.run('paymentWindow(25,0,0).window'),11);
 g.run('walk(2)');
 assert.equal(g.run('o.state'),'En procesamiento');
 assert.throws(()=>g.run("finishOrder(o)"));
 const copy=game(g.snapshot());
 copy.run("const o=hub().orders[0];finishOrder(o,'R1');const baseCash=s.cash;reverseOrder(o)");
 assert.equal(copy.run('baseCash===s.cash&&o.state==="Devolución solicitada"'),true);
 assert.throws(()=>copy.run('reverseOrder(o)'));
 copy.run("confirmRefund(o,'R2')");
 assert.equal(copy.run('s.cash-baseCash'),1000);
 assert.throws(()=>copy.run("confirmRefund(o,'R2')"));
 reconcile(copy);
});

test('Receptor bloqueado devuelve tránsito y cancelar libera la retención',()=>{
 const g=game();
 g.run(makeClient+`const p={reference:'INT',kind:7,amount:250,delay:0,from:a.id,to:b.id};
 const first=queueTransfer(p);reverseOrder(first);
 const second=queueTransfer({...p,reference:'INT2'});authorize(second);b.blocked=true;finishOrder(second)`);
 assert.equal(g.run('spendable(a)===36000&&second.state==="Devuelta"&&!a.reserved'),true);
 reconcile(g);
});

test('H03 · USD efectivo y equivalente HNL tienen contrapartidas diferentes',()=>{
 const g=game();
 g.run(makeClient+`const start=s.cash;const dollar=account(0,{currency:1,physical:1,balance:1000});`);
 assert.equal(g.run('s.cash===start&&usdPosition()===1000&&dollar.units===1000&&dollar.balance===27000'),true);
 g.run("const other=account(0,{currency:1,balance:2700});s.fx=28;markMarket(dayNo());post('Revaluación')");
 assert.equal(g.run('dollar.balance===28000&&other.balance===2800&&other.units===100&&s.cash===start+2700'),true);
 assert.equal(g.run('s.carry'),-100);
 reconcile(g);
});

test('H04 · misma semana, siete días independientes y una recarga intermedia',()=>{
 const a=game(),b=game(a.snapshot());
 a.run('walk(7)');b.run('for(let n=0;n<3;n++)walk(1)');
 const c=game(b.snapshot());
 c.run('for(let n=0;n<4;n++)walk(1)');
 assert.deepEqual(JSON.parse(c.snapshot()),JSON.parse(a.snapshot()));
});

test('H05 y H12 · identidad única, autorización sensible y autonomía apagada',()=>{
 const g=game();
 g.run(makeClient+"customer.auto=0;peopleMonth()");
 assert.equal(g.run('a.balance'),36000);
 g.run("const person={name:'Persona',taxNumber:'AA-123',sensitive:true,income:500,expenses:100};const x=enroll(person)");
 assert.throws(()=>g.run("enroll({...person,taxNumber:'aa 123'})"));
 assert.throws(()=>g.run("editIdentity(customer,{taxNumber:'AA123'})"));
 assert.throws(()=>g.run("approveIdentity(x,s.ceo,5)"));
 assert.throws(()=>g.run('checkPerson(x)'));
 g.run("approveIdentity(x,'Cumplimiento',2);checkPerson(x);walk(3)");
 assert.throws(()=>g.run("checkPerson(x)"));
 reconcile(g);
});

test('H07 · primas pendientes, cobro, remisión y anulación sin doble pago',()=>{
 const g=cardGame();
 g.run("s.plastic.plans[0].insurance=200;closeMonth();const policyCard=s.plastic.accounts[0]");
 assert.equal(g.run('policyCard.premiumDue===200&&s.book.bal.premiumDue===-20000&&s.book.bal.premiumReceivable===20000'),true);
 g.run("const money0=s.cash;settlePremium(policyCard);remitPremium()");
 assert.equal(g.run('s.cash===money0&&hub().premiumDue===0'),true);
 assert.throws(()=>g.run('remitPremium()'));
 g.run('closeMonth();settlePremium(policyCard,true)');
 assert.equal(g.run('hub().premiumDue'),0);
 reconcile(g);
});

test('H09 · POS reconoce red, comercio y retención antes de cobrar',()=>{
 const g=game();
 g.run(makeClient+`const m={id:idNext(),account:a.id,delay:0,active:true,pending:[],profit:0,sales:2200,returns:0};
 hub().merchants.push(m);const cash0=s.cash;recognizeSale(m,dayNo(),2200,44,107.8,0);const lot=m.pending[0].lot`);
 assert.equal(g.run('s.cash===cash0&&s.book.bal.networkDue===220000&&s.book.bal.tradeDue===-204820&&s.book.bal.retained===-10780'),true);
 g.run("settleLot(m,lot,'RED-1')");
 assert.equal(g.run("a.balance===38048.2&&s.cash===cash0+2200"),true);
 assert.throws(()=>g.run("settleLot(m,lot,'RED-1')"));
 g.run('releaseSales(m,31)');
 assert.equal(g.run('a.balance'),38156);
 reconcile(g);
});

test('H10 · fusión elimina la inversión e incorpora balance sin crear efectivo',()=>{
 const g=game();
 g.run("const x=s.stock[0];Object.assign(x,{held:510000,price:20,owned:true});post('Inversión',null,10200000);const cash0=s.cash;absorb(x)");
 assert.equal(g.run('s.cash===cash0&&s.book.bal.mergedAssets>0&&s.book.bal.mergedDeposits<0&&x.held===0'),true);
 assert.throws(()=>g.run('absorb(x)'));
 reconcile(g);
});

test('H11 · déficit, deuda garantizada con recorte del 25 % y pago efectivo',()=>{
 const g=game();
 assert.throws(()=>g.run("emergencyDraw(10000,3,'Dirección')"));
 assert.throws(()=>g.run("emergencyDraw(10000000,3,'Dirección')"));
 g.run("s.bonds.push({name:'Tesoro',amount:40000,rate:6,term:12});pay(40000);post('Compra');emergencyDraw(30000,3,'Dirección')");
 assert.equal(g.run('s.debts.at(-1).collateral'),40000);
 assert.throws(()=>g.run("emergencyDraw(1,3,'Dirección')"));
 reconcile(g);
 const copy=game();
 copy.run("cost(s.cash+6e6);closeMonth()");
 assert.equal(copy.run('s.cash===0&&hub().unsettled>0&&s.debts.length===0'),true);
 copy.run("collect(5000);const gap=hub().unsettled;clearUnsettled(5000)");
 assert.equal(copy.run('round2(gap-hub().unsettled)'),5000);
 reconcile(copy);
});

test('Planilla con importes individuales, repetición y conflicto de lote',()=>{
 const g=game();
 g.run(makeClient+`const d=account();const lot={a:0,batch:'P001',items:b.id+'=90,'+d.id+'=210.50'};
 payrollBatch(lot);payrollBatch(lot)`);
 assert.equal(g.run('a.reserved'),300.5);
 assert.equal(g.run('hub().orders.length'),2);
 assert.throws(()=>g.run("payrollBatch({...lot,items:b.id+'=12'})"));
 g.run("for(const o of hub().orders){authorize(o);finishOrder(o)}");
 assert.equal(g.run('b.balance===36090&&d.balance===36210.5'),true);
 reconcile(g);
});

test('Calendario civil, fin de semana y feriado trasladan órdenes a día hábil',()=>{
 const g=game();
 g.run('Object.assign(hub().profile,{civil:true,year:2027})');
 assert.equal(g.run('paymentWindow(24,0,0).due'),4);
 assert.equal(g.run('paymentWindow(25,0,1).due'),4);
 assert.equal(g.run('paymentWindow(25,0,3).window'),8);
 g.run('s.desk.hour=18;s.day=4');
 assert.equal(g.run('paymentWindow(25,0,0).due'),5);
});

test('Arqueo con diferencia espera segunda firma, conserva fecha y autor',()=>{
 const g=game();
 g.run(`teller({where:2,action:0,amount:10000});post('Ventanilla');
 teller({where:2,action:2});teller({where:2,action:3,amount:9990})`);
 assert.equal(g.run('hub().till'),10000);
 assert.throws(()=>g.run('verifyTeller(s.ceo)'));
 g.run("verifyTeller('Supervisor')");
 assert.equal(g.run("s.book.rows[0].actor==='Supervisor'&&s.book.rows[0].valueDay===1&&s.book.rows[0].lines.expense===1000"),true);
 assert.throws(()=>g.run("verifyTeller('Supervisor')"));
 reconcile(g);
});

test('Bases 360 y 365, pignoración y tasa de contrato protegida',()=>{
 const g=game();
 g.run(makeClient+`const fixed=account(28,{balance:10000,rate:12,mode:0,tax:0});
 const actual=account(28,{balance:10000,rate:12,base:1,mode:0,tax:0});
 accountOperation(fixed,2,0);s.base=8;reviewRates();`);
 assert.throws(()=>g.run('accountOperation(fixed,4,0)'));
 g.run("accountOperation(fixed,2,0);for(let i=1;i<=31;i++)accrueTerms(i);post('Intereses')");
 assert.equal(g.run("fixed.balance"),10100);
 assert.equal(g.run("actual.balance"),10098.63);
 reconcile(g);
});

test('Adjudicación de expediente nuevo conserva el bien hasta la subasta',()=>{
 const g=game();
 g.run(goldCredit+`Object.assign(loan,{arrears:1,executionMonth:2,pledge:10000,recoveryPct:60,senior:900,legalCost:100});closeMonth()`);
 assert.equal(g.run('hub().goods.at(-1).value'),5000);
 assert.equal(g.run('s.desk.losses.at(0).balance'),15000);
 assert.equal(g.run('s.loans.includes(loan)'),false);
 reconcile(g);
});

test('Expediente autorizado caduca y el límite de concentración impide el desembolso',()=>{
 const g=game();
 g.run(makeClient+`const q=submitLoan(customer.id,{...application,deferred:1});decideLoan(q,true);
 simReg().limit=.01;`);
 assert.throws(()=>g.run("decideLoan(q,true)"),/límite/);
 g.run("walk(32)");
 assert.equal(g.run("q.state"),'Expirada');
 assert.throws(()=>g.run('decideLoan(q,true)'));
 reconcile(g);
});

test('Corte congelado, captura parcial y expiración del remanente',()=>{
 const g=cardGame();
 g.run("const tc=s.plastic.accounts[0];tc.manual=true;creditAction(tc,1,1000);creditAction(tc,2,200);post('Captura');creditStatements(8);creditStatements(20)");
 assert.equal(g.run('tc.authorized'),0);
 assert.equal(g.run('tc.statement.min'),10);
 g.run("creditAction(tc,4,10);post('Pago')");
 assert.equal(g.run('tc.cuts[0].min===10&&tc.statement.min===0'),true);
 reconcile(g);
});

test('Conflicto de almacenamiento entre pestañas conserva la escritura ajena',()=>{
 const g=game();
 g.snapshot();
 g.run("localStorage.setItem(key,'otra versión');s.ceo='Cambio';save()");
 assert.equal(g.run("preventOverwrite&&localStorage.getItem(key)==='otra versión'"),true);
});

test('Contracargo de lote sin abono elimina obligaciones y no genera caja',()=>{
 const g=game();
 g.run(makeClient+`const m={id:idNext(),account:a.id,delay:1,active:true,pending:[],profit:40,sales:2000,returns:0};
 hub().merchants.push(m);const cash0=s.cash;recognizeSale(m,dayNo(),2000,40,60,0);settleLot(m,m.pending[0].lot,'C01',true)`);
 assert.equal(g.run('m.pending.length===0&&s.cash===cash0&&s.book.bal.networkDue===0&&s.book.bal.retained===0&&s.book.bal.tradeDue===0'),true);
 reconcile(g);
});

test('Actualización f79c4d6 · conserva saldo, tarifas y ACH pendiente sin autoliquidar',()=>{
 const raw=readFileSync(new URL('./fixtures/valle-f79c4d6.json',import.meta.url),'utf8');
 const g=game(raw);
 assert.deepEqual(JSON.parse(g.snapshot()),JSON.parse(raw));
 g.run("walk(2)");
 assert.equal(g.run('hub().orders[0].held'),1000);
 const copy=game(g.snapshot());
 copy.run("finishOrder(hub().orders[0],'ANT-1')");
 assert.equal(copy.run('s.book.bal.settling'),0);
 reconcile(copy);
});

test('H06 · exoneración estricta en centavos con membresía de L 600',()=>{
 for(const v of [9999.99,10000,10000.01]){
  const g=cardGame();
  g.run("s.plastic.plans[0].fee=600");
  for(let t=0;t<12;t++)assert.equal(g.run('cardClose().fees'),0);
  g.state.plastic.accounts[0].spent=v;
  assert.equal(g.run('cardClose().fees'),v<=10000?600:0);
 }
});

test('BCH-TR liquida en bruto y el rechazo reintegra sin retirar efectivo',()=>{
 const g=game();
 g.run(makeClient+`const start=s.cash;const order={amount:1000,delay:0,kind:25,from:a.id,to:0};
 const first=queueTransfer({...order,reference:'RT1'});authorize(first);s.desk.hour=8;
 finishOrder(first,'ACK1');const next=queueTransfer({...order,reference:'RT2'});authorize(next)`);
 assert.equal(g.run('first.steps.includes("Compensada")'),false);
 assert.throws(()=>g.run('finishOrder(next,"ack1")'));
 g.run("finishOrder(next,'ACK2',true)");
 assert.equal(g.run('s.cash===start-1000&&a.balance===35000&&next.state==="Devuelta"'),true);
 reconcile(g);
});

test('Plazo contratado en día hábil vence el lunes tras fin de semana',()=>{
 const g=game();
 g.run(makeClient+`hub().profile.civil=true;hub().profile.year=2027;s.day=4;
 const d=account(26,{mode:0,rate:12,tax:0});const term=termOf(d);`);
 assert.equal(g.run('term.until'),11);
 g.run("const f=account(40,{days:5,mode:0,rate:12,tax:0});");
 assert.equal(g.run('termOf(f).until'),11);
 reconcile(g);
});

test('Cartera colocada en efectivo sin liquidez queda pendiente',()=>{
 const g=game();
 g.run(makeClient+`const req=submitLoan(customer.id,{...application,amount:20000,deferred:1});decideLoan(req,true);
 const v=s.cash-100;s.cash-=v;hub().vault+=v;post('Traslado')`);
 assert.throws(()=>g.run('decideLoan(req,true)'),/Fondos/);
 assert.equal(g.run('req.state==="Autorizada"&&loansFor(customer.id).length===0'),true);
 reconcile(g);
});

test('Mora identifica la primera cuota vencida y separa estimación de provisión',()=>{
 const g=game();
 g.run("const l=originate('X',1200,12,12,0,0,false,550);post('Crédito');Math.random=()=>0;closeMonth()");
 assert.equal(g.run('l.missed.sequence===1&&l.missed.month===0&&l.missed.interest===12'),true);
 assert.equal(g.run('l.provision'),200);
 assert.notEqual(g.run('impairment(l).el'),200);
 reconcile(g);
});

test('Cartera sintética diferenciada y trazabilidad de principal recuperado',()=>{
 const g=game();
 assert.match(g.run("analytics()"),/históricos sintéticos/);
 g.run("const cap0=capital(),cash0=s.cash;const l=originate('X',3000,0,12,0,0,false,850);post('Desembolso')");
 assert.equal(g.run('s.cash===cash0-3000&&capital()===cap0'),true);
 g.run("modifyLoan(l.folio,0,3000);post('Recuperación')");
 assert.equal(g.run("s.cash===cash0&&capital()===cap0&&!s.book.rows[0].lines.income"),true);
 reconcile(g);
});

test('Saldos por divisa, posición corta y variación al revaluar el pasivo',()=>{
 const g=game();
 g.run(makeClient+`const base=capital();account(0,{currency:1,physical:1,balance:1000});
 account(0,{currency:1,balance:2700});`);
 assert.equal(g.run('fxRows()[0][7]===L(-2700)'),true);
 g.run('s.fx=28;markMarket(dayNo());post("Cambio")');
 assert.equal(g.run('fxRows()[0][7]===L(-2800)&&capital()===base-100'),true);
 reconcile(g);
});

test('Vencimiento variable, precio contratado y expediente sin ingresos suficientes',()=>{
 const g=game();
 g.run(makeClient+`const fixed=account(28,{mode:0,rate:4});
 const variable=account(28,{mode:1,rate:4});s.base=7.25;reviewRates()`);
 assert.equal(g.run('fixed.current===4&&variable.current===7&&variable.conditions.signedRate===4'),true);
 g.run('customer.income=100');
 assert.throws(()=>g.run('submitLoan(customer.id,application)'),/endeudamiento/);
 assert.equal(g.run('hub().queue.length'),0);
 reconcile(g);
});

test('Orden sin liquidez y confirmación fuera de secuencia no afectan el depósito',()=>{
 const g=game();
 g.run(makeClient+`const order=queueTransfer({reference:"ILIQ",kind:24,from:a.id,to:0,amount:200,delay:0});
 s.desk.hour=10`);
 assert.throws(()=>g.run("finishOrder(order,'ACK')"));
 g.run("authorize(order);teller({action:0,where:0,amount:s.cash-10});post('Traslado')");
 assert.throws(()=>g.run("finishOrder(order,'ACK')"),/Sin caja/);
 assert.equal(g.run("order.state==='En procesamiento'&&order.held===200&&s.cash===10&&a.balance===35800"),true);
 reconcile(g);
});

test('Diario de apertura, cierres y comprobantes conservan numeración y referencias',()=>{
 const g=game();
 g.run(goldCredit);
 assert.equal(g.run('s.book.rows.at(-1).lines.capital'),-1250000000);
 assert.equal(g.run('s.book.rows[0].ref==="CR-"+loan.folio&&s.book.rows[0].actor==="Operaciones"'),true);
 assert.equal(g.run('s.book.rows[0].lines.loans===2000000&&s.book.rows[0].lines["D"+origin.id]===-2000000'),true);
 g.run("closeMonth()");
 assert.equal(g.run('s.book.rows.every((row,i)=>row.id===s.book.seq-i)&&s.book.closed===0'),true);
 reconcile(g);
});

test('Tope inclusive en centavos y cotización fijada al reservar',()=>{
 const g=game();
 g.run(makeClient+`assertCoreLimit(5400000000);
 const ord=queueTransfer({from:a.id,to:b.id,amount:300,kind:7,delay:0,reference:'FX1'});
 authorize(ord);s.fx=26;finishOrder(ord)`);
 assert.equal(g.run('ord.fxQuote'),27);
 assert.equal(g.run('b.balance'),36300);
 assert.throws(()=>g.run('assertCoreLimit(5200000000.01)'),/Máximo/);
 assert.throws(()=>g.run('submitLoan(customer.id,{...application,amount:5200000000.01})'),/Máximo/);
 assert.throws(()=>g.run("payrollBatch({a:0,batch:'N',items:'1=3000000000,2=3000000000'})"),/Máximo/);
 assert.equal(g.run('a.reserved'),0);
 reconcile(g);
});

test('Tarjeta valida cupo, captura, mínimo y vencimiento también en el motor',()=>{
 const g=cardGame();
 g.run('const tc=s.plastic.accounts[0];creditAction(tc,1,tc.limit)');
 assert.equal(g.run('cardCapacity(tc)'),0);
 assert.throws(()=>g.run('cardFinance(tc,{op:1,v:.01})'));
 g.run('creditAction(tc,2,100);creditAction(tc,3,tc.authorized);post("Captura")');
 assert.equal(g.run('cardCapacity(tc)===tc.limit-100'),true);
 assert.throws(()=>g.run('creditAction(tc,6,101)'));
 g.run('creditAction(tc,1,100);tc.authorizedUntil=dayNo();');
 assert.throws(()=>g.run('creditAction(tc,2,100)'),/vencida/);
 reconcile(g);
});

test('Riesgos reevalúa pendientes, escala una sola vez y separa autorización y desembolso',()=>{
 const g=game();
 g.run(makeClient+`const q=submitLoan(customer.id,{...application,deferred:1});
 runCoreRole(0);runCoreRole(0);post('Apertura')`);
 assert.equal(g.run("coreDesk().log.length"),1);
 g.run(`registerRule({kind:0,segment:0,min:1,max:100000,low:0,high:100,term:48,dti:55,ltv:0,risk:40,returnMin:-100,exposure:2e5,level:1,action:0});
 runCoreRole(0);runCoreRole(0)`);
 assert.equal(g.run("q.state"),'Autorizada');
 assert.equal(g.run("loansFor(customer.id).length"),0);
 g.run("decideLoan(q,true);runCoreRole(0);post('Crédito')");
 assert.equal(g.run("loansFor(customer.id).length"),1);
 reconcile(g);
});

test('COO programa pagos internos y deja los externos pendientes de comprobante',()=>{
 const g=game();
 g.run(makeClient+`coreDesk().enabled=[2];
 for(const to of [0,b.id])authorize(queueTransfer({from:a.id,to,reference:'O'+to,amount:100,kind:to?7:24,delay:0}));
 walk(3);`);
 assert.equal(g.run('b.balance'),36100);
 assert.equal(g.run('hub().orders[1].held'),100);
 assert.ok(g.run("coreDesk().log.some(r=>r.result==='En espera')"));
 reconcile(g);
});

test('Cierre programado asigna reclamos y recomienda una vez por mes, incluso al recargar',()=>{
 const g=game();
 g.run(`coreDesk().enabled=[3,4];hub().claims.push({id:idNext(),kind:2,name:'Vera',day:dayNo(),closed:false,details:'Cargo'});
 closeMonth();runCoreRole(3);runCoreRole(4)`);
 assert.equal(g.run("hub().claims[0].coreAssigned.priority"),'Alta');
 const copy=game(g.snapshot());
 copy.run('runCoreRole(3);runCoreRole(4)');
 assert.equal(copy.run('coreDesk().log.filter(r=>r.role===3).length'),2);
 assert.equal(copy.run('coreDesk().log.filter(r=>r.role===4).length'),1);
 reconcile(copy);
});

test('La deuda frena el reloj y el tope diario del CFO sobrevive a la recarga',()=>{
 const g=game();
 g.run("teller({action:0,where:0,amount:s.cash});cost(4e6);closeMonth();clockStart();clockStep(30)");
 assert.equal(g.run('s.t===1&&s.day===1&&!!hub().run.stop'),true);
 g.run("coreDesk().budget=500;runCoreRole(1)");
 assert.equal(g.run('coreDesk().used??0'),0);
 g.run('collect(Math.ceil(totalDeposits()*simReg().reserve/100)+1000);runCoreRole(1);runCoreRole(1)');
 assert.equal(g.run('coreDesk().used'),500);
 const copy=game(g.snapshot()),debt=copy.run('hub().unsettled');
 copy.run('runCoreRole(1)');
 assert.equal(copy.run('hub().unsettled'),debt);
 copy.run('collect(hub().unsettled);clearUnsettled(hub().unsettled);walk(1)');
 assert.equal(copy.run('s.day'),2);
 reconcile(copy);
});

test('Veinticuatro cierres con cinco mesas mantienen el diario conciliado',()=>{
 const g=game();
 g.run('coreDesk().enabled=[0,1,2,3,4]');
 for(let month=1;month<=24;month++){
  g.run('walk(monthDays()+1-s.day)');
  assert.equal(g.run('s.t'),month);
  reconcile(g);
 }
 assert.equal(g.run('coreDesk().log.filter(r=>r.role===3).length'),24);
});

test('Comité y contrapropuestas no sustituyen una decisión del jugador',()=>{
 const g=game();
 g.run(makeClient+`registerRule({kind:0,segment:0,min:1,max:100000,low:0,high:100,term:48,dti:55,ltv:0,risk:40,returnMin:-100,exposure:2e5,level:8,action:0});
 const q=submitLoan(customer.id,application);post('Registro');`);
 assert.equal(g.run('q.state'),'Pendiente');
 g.run('hub().policies[0].action=4;runCoreRole(0);runCoreRole(0)');
 assert.equal(g.run('q.proposal.amount'),16000);
 assert.equal(g.run('q.amount'),20000);
 assert.equal(g.run('loansFor(customer.id).length'),0);
 reconcile(g);
});

const mandateFixture=makeClient+`
 const pol={...policyBase(),kind:0,segment:0,min:1,max:20000,low:0,high:100,term:48,dti:80,ltv:0,risk:60,returnMin:-100,exposure:2e5,level:2,action:0,mode:2,documents:0,daily:30000};
 const apply=(amount=20000)=>submitLoan(customer.id,{...application,amount,deferred:1});
 post('Registro');
`;
for(const v of [19999.99,20000,20000.01]){
 test('F01 · cupo 20000, solicitud '+v,()=>{
  const g=game();
  g.run(mandateFixture+`publishMandate(pol);const q=apply(${v});`);
  assert.equal(g.run('q.state'),v<=20000?'Autorizada':'Pendiente');
  assert.equal(g.run('policyUsage(hub().policies[0])'),v<=20000?Math.round(v*100):0);
  reconcile(g);
 });
}
for(const mode of [0,1,2]){
 test('F02 · modo '+mode+' con solicitud de 20000 y firma simulada',()=>{
  const g=game();
  g.run(mandateFixture+`const x=publishMandate({...pol,mode:${mode}});const q=apply();`);
  if(mode===2)assert.equal(g.run('q.state'),'Autorizada');
  else{
   assert.equal(g.run('q.state'),'Pendiente');
   for(const actor of [1,3,4,11])assert.throws(()=>g.run(`humanDecision(q,true,${actor},1)`),/permisos/);
   g.run('humanDecision(q,true,2,1)');
   assert.equal(g.run('q.approver'),g.run('officials[1]'));
  }
  g.run("decideLoan(q,true);post('Liquidación')");
  assert.throws(()=>g.run('decideLoan(q,true)'));
  reconcile(g);
 });
}
test('F03 · conflicto, tope diario acumulado, pausa, datos ausentes y simulación reversible',()=>{
 const g=game();
 g.run(mandateFixture+`const x=publishMandate(pol);const q=apply();const other=apply();`);
 assert.throws(()=>g.run('publishMandate({...pol,action:1})'),/Conflicto/);
 assert.match(g.run('other.reason'),/cupo diario/);
 const initial=g.run('JSON.stringify(s)');
 g.run('testMandate(x,x.id);for(let i=0;i<5;i++)dryDesk(i)');
 assert.equal(g.run('JSON.stringify(s)'),initial);
 assert.match(g.run("assess(customer,{...q,pledge:undefined},rating(customer)).why"),/No evaluable/);
 g.run("x.active=false;runCoreRole(0)");
 assert.throws(()=>g.run('decideLoan(q,true)'),/pausada/);
 assert.equal(g.run('apply().state'),'Pendiente');
 reconcile(g);
});
test('F04 · agenda por hora, pausa entre expedientes y recarga sin duplicación',()=>{
 const g=game();
 g.run(mandateFixture+`coreDesk().batch=1;publishMandate({...pol,trigger:1,hour:10,daily:50000});
 const first=apply(),second=apply();scheduledCredit(9)`);
 assert.equal(g.run('first.state'),'Pendiente');
 g.run('scheduledCredit(10);hub().paused=true;scheduledCredit(11)');
 assert.equal(g.run('first.state'), 'Autorizada');
 assert.equal(g.run('second.state'),'Pendiente');
 const copy=game(g.snapshot());
 copy.run('hub().paused=false;scheduledCredit(12);scheduledCredit(13)');
 assert.equal(copy.run('policyUsage(hub().policies[0])'),4000000);
 reconcile(copy);
});
test('F05 · techo USD, cotización 25.25, lote, canal inferior y cambio vencido',()=>{
 const g=game();
 g.run(mandateFixture+'s.fx=25.25;assertCoreLimit(5050000000)');
 assert.equal(g.run('fxTicket(200000000,s.fx).value'),5050000000);
 assert.throws(()=>g.run('fxTicket(200000000.01,s.fx)'));
 assert.throws(()=>g.run('assertCoreLimit(5050000000.01)'));
 assert.throws(()=>g.run("payrollBatch({a:0,batch:'FX',items:'1=2777500000,2=2777500000'})"),/Máximo/);
 g.run("hub().settings.achLimit=500;const spec={kind:24,from:a.id,to:0,amount:501,reference:'LIM',delay:1}");
 assert.throws(()=>g.run('queueTransfer(spec)'),/ACH/);
 g.run('const o=queueTransfer({...spec,amount:500,requote:1});walk(1)');
 assert.throws(()=>g.run('authorize(o)'),/vencida/);
 assert.equal(g.run('o.held'),0);
 reconcile(g);
});
test('F06 · divisa original, coste promedio y resultado por venta sin doble registro',()=>{
 const g=game();
 g.run("tradeFX(true,100);s.fx=28;s.carry+=100;post('Revaluación');tradeFX(false,40)");
 assert.equal(g.run('hub().fxJournal[0].realized'),40);
 assert.equal(g.run('hub().fxJournal[0].cost'),1620);
 assert.equal(g.run('s.book.rows[0].original.qty'),40);
 reconcile(g);
});
test('F07 · elegibilidad de Educación y límites contractuales',()=>{
 const g=game();
 g.run(mandateFixture+`const study={...application,kind:13,a:70,b:70,c:70,term:120}`);
 for(const age of [15,51])assert.throws(()=>g.run('customer.age='+age+';submitLoan(customer.id,study)'),/16 a 50/);
 assert.throws(()=>g.run('customer.age=16;submitLoan(customer.id,{...study,term:121})'));
 g.run('s.edu.fund=0;submitLoan(customer.id,study);customer.age=50;submitLoan(customer.id,study)');
 assert.equal(g.run('s.pending.filter(x=>x.client===customer.id&&x.approved).length'),2);
});
test('F08 · cierre repetido y rescate sin garantía se bloquean',()=>{
 const g=game();
 assert.throws(()=>g.run("perform(4,10000)"));
 g.run('closeMonth();s.book.closed=s.t');
 assert.throws(()=>g.run('closeMonth()'),/duplicado/);
});

test('F09 · transferencia de crédito comprometida y liquidada por Operaciones',()=>{
 const g=game();
 g.run(mandateFixture+`const k=s.cash;
 const q=submitLoan(customer.id,{...application,deferred:1,destination:a.id,upfront:0,outbound:1});
 humanDecision(q,true,11,1);decideLoan(q,true);
 const order=byId(hub().orders,q.order)`);
 assert.equal(g.run("order.state==='Pendiente'&&a.reserved===20000&&s.cash===k"),true);
 g.run('authorize(order)');
 assert.equal(g.run('s.cash===k&&order.held===20000'),true);
 g.run("s.desk.hour=10;finishOrder(order,'ACK1')");
 assert.equal(g.run('s.cash===k-20000'),true);
 const copy=game(g.snapshot());
 assert.throws(()=>copy.run('decideLoan(hub().queue[0],true)'));
 assert.throws(()=>copy.run("finishOrder(hub().orders[0],'ACK1')"));
 reconcile(copy);
});

test('F10 · versión futura, documento, excepción, pausa y revalidación de cobertura',()=>{
 const g=game();
 g.run(mandateFixture+`const x=publishMandate({...pol,mode:1,documents:1,ltv:100});const q=apply();
 hub().offers=[{...loanOfferDefaults,kind:0,id:idNext(),start:dayNo()+1,processing:77}]`);
 assert.equal(g.run('q.offer.processing'),0);
 assert.throws(()=>g.run('humanDecision(q,true,2,0)'));
 assert.throws(()=>g.run('decideLoan(q,true)'));
 g.run('humanDecision(q,true,2,1);q.pledge=0');
 assert.throws(()=>g.run('decideLoan(q,true)'),/cobertura/);
 g.run('walk(1)');
 assert.equal(g.run('currentOffer(0).processing'),77);
 assert.equal(g.run('q.offer.processing'),0);
 reconcile(g);
});

test('F11 · minoritarios al 49 %, balance ausente y rescate sin firma',()=>{
 const g=game();
 g.run("const x=s.stock[0];Object.assign(x,{held:510000,price:20,owned:true});post('Inversión',null,10200000);const r=hub().rivals.find(a=>a.name===x.name),eq=r.equity;r.assets+=1");
 assert.throws(()=>g.run('absorb(x)'),/balance/);
 g.run("r.assets-=1;absorb(x);s.bonds.push({name:'Tesoro',amount:40000,rate:6,term:12});pay(40000);post('Bono')");
 assert.equal(g.run('hub().mergers[0].minority'),g.run('round2(eq*.49)'));
 assert.throws(()=>g.run("emergencyDraw(10000,3,'CFO')"),/autorización/);
 reconcile(g);
});

test('F12 · cierre con reserva POS sin cobrar y seguro de tarjeta por remitir',()=>{
 const g=cardGame();
 g.run(makeClient+`const tc=s.plastic.accounts[0];tc.manual=true;s.plastic.plans[tc.plan].insurance=25;
 const m={id:idNext(),account:a.id,delay:0,active:false,pending:[],profit:0,sales:2200,returns:0};
 hub().merchants.push(m);recognizeSale(m,dayNo(),2200,44,107.8,0);closeMonth()`);
 assert.equal(g.run('s.book.bal.networkDue===220000&&s.book.bal.retained===-10780&&s.book.bal.tradeDue===-204820'),true);
 assert.equal(g.run('tc.premiumDue'),25);
 assert.equal(g.run('s.book.bal.premiumReceivable'),2500);
 reconcile(g);
});

test('F13 · misma referencia de expediente tras recarga, conflicto e idempotencia',()=>{
 const g=game();
 g.run(mandateFixture+`const q=submitLoan(customer.id,{...application,sourceRef:'ABC',deferred:1})`);
 const copy=game(g.snapshot());
 const data=JSON.stringify(g.run("({...application,sourceRef:'abc',deferred:1})"));
 copy.run("const spec="+data+";const c=hub().people[0]");
 assert.equal(copy.run('submitLoan(c.id,spec).id'),g.run('q.id'));
 assert.throws(()=>copy.run('submitLoan(c.id,{...spec,amount:100})'),/incompatible/);
 assert.equal(copy.run('hub().queue.length'),1);
 reconcile(copy);
});

test('F14 · prueba acumulada de dos expedientes no consume el presupuesto real',()=>{
 const g=game();
 g.run(mandateFixture+'apply();apply()');
 const before=g.run('JSON.stringify(s)');
 const preview=g.run('testMandate(pol,0)');
 assert.match(preview,/Aprobada por motor/);
 assert.match(preview,/cupo diario/);
 assert.equal(g.run('JSON.stringify(s)'),before);
});

test('F15 · migración conserva una regla ambigua sin activar sus facultades',()=>{
 const g=game();
 g.run(mandateFixture+"hub().policies.push({...pol,id:idNext(),active:true})");
 const copy=game(g.snapshot());
 assert.equal(copy.run("hub().policies[0].review&&hub().policies[0].wasActive&&!hub().policies[0].active"),true);
 assert.equal(copy.run('hub().policies[0].max'),20000);
 reconcile(copy);
});
