import test from 'node:test';
import assert from 'node:assert/strict';
import {game} from './expertoVM.ts';
const seed="const c=enroll({name:'Elena',income:70000,expenses:5000,wealth:500000});const a=modelAccount(c.id,10,120000);";
test('100 + 260, ascenso y reapertura por ID',()=>{
 const g=game(),r=g.run;
 r(seed+"for(let i=1;i<360;i++)modelAccount(enroll({name:'Persona '+i,income:40000,expenses:4000}).id,i<100?10:8,110000);");
 const counts=()=>r("accountStats().products.map(x=>x.n).sort((a,b)=>a-b).join()");
 assert.equal(counts(),'100,260');
 const prior=r("JSON.stringify([a.id,a.age,a.moves,a.balance,totalDeposits()])");
 r("changeModel(a.id,8);modelAccount(c.id,0,10000)");
 assert.equal(counts(),'99,261');
 assert.equal(r("JSON.stringify([a.id,a.age,a.moves,a.balance,totalDeposits()])"),prior);
 assert.ok(r('a.payroll&&accountStats().main===360&&reconciled()&&valid(s)'));
 assert.equal(game(g.snapshot()).run('accountStats().rows.length'),360);
});
test('Un cliente, dos cuentas y un préstamo, certificado separado',()=>{
 const r=game().run;
 r(seed+"modelAccount(c.id,8,100000,true);const cert=modelAccount(c.id,5,15000,true);const q=routeCredit(c,{amount:10000,docs:1,committee:1,sales:50000,season:0,quality:80,pledge:15000});decideLoan(q,true);decideLoan(q,true);post('Desembolso')");
 assert.ok(r('hub().people.length===1&&accountStats().main===1&&accountStats().rows.length===2&&loansFor(c.id).length===1&&accountStats().fixed===1500000&&spendable(cert)===0&&productBalance()===235000&&valid(s)&&reconciled()'));
});
test('Tres destacados distintos y saldo en divisa',()=>{
 const r=game().run;
 r("for(const [i,j] of [[0,500],[0,500],[0,500],[1,6000],[1,6000],[10,8000]])modelAccount(enroll({name:'Igual',income:30000,expenses:4000}).id,i,j);const t=accountStats()");
 assert.equal(r("[t.popular.name,t.rich.name,t.highest.product].join()"),'Ahorro clásico,Cheques Valle,Planilla Valle');
 r("modelAccount(enroll({name:'Otro',income:30000,expenses:4000}).id,0,100,false,1)");
 assert.equal(r('accountStats(2).total'),10000);
 assert.equal(r('accountStats(1).total'),2150000);
});
test('Contratos antiguos, principal en revisión y cierre histórico',()=>{
 const g=game(),r=g.run;r(seed+"const b=modelAccount(c.id,1,5000,true);delete a.primary;delete b.additional;const term=modelAccount(c.id,5,10000);post('Apertura')");
 assert.equal(r("primaryOf(c.id)"),null);
 const t=r("JSON.stringify([{...term,parentAccount:undefined},termOf(term)])");
 r("choosePrimary(b.id);ensure(term.parentAccount===b.id,'Relación no verificada');accountOperation(a,4,0);post('Cierre')");
 assert.equal(r("JSON.stringify([{...term,parentAccount:undefined},termOf(term)])"),t);
 assert.ok(game(g.snapshot()).run('hub().closedAccounts.length===1&&accountStats().main===1&&valid(s)&&reconciled()'));
});
test('Identidad verificada, homónimos y revisión de principal',()=>{
 const r=game().run;r(seed+"const d=enroll({name:'Elena',income:70000,expenses:5000});modelAccount(d.id,1,8000)");
 assert.throws(()=>r('combineFiles(c.id,d.id)'));
 r("d.taxNumber=c.taxNumber;d.identity=c.identity;combineFiles(c.id,d.id)");
 assert.ok(r('hub().people.length===1&&!primaryOf(c.id)&&accountsFor(c.id).length===2&&valid(s)&&reconciled()'));
});
const desk="const p={kind:0,bank:0,amount:5000,rate:8,days:6,share:50,delay:0,expiry:7};";
test('CFO no puede acumular dos disposiciones por encima de su cupo',()=>{
 const r=game().run;
 r(desk+"hub().marketMandate={until:99,permission:2,max:6000};p.actor='CFO';const a=quoteMarket(p),b=quoteMarket(p);decideQuote(a,0);decideQuote(b,0);settleQuote(a)");
 assert.throws(()=>r('settleQuote(b)'),/mandato/);
 assert.ok(r("!settleQuote(a)&&valid(s)&&reconciled()&&debt()===5000"));
});
test('Campaña, reglas vigentes y ascenso automático aceptado',()=>{
 const r=game().run;
 r("startCampaign();const a=s.retail.accounts[0];hub().promotion={...promotionRules(),months:90};walk(30)");
 assert.ok(r("a.proposal?.state==='Pendiente'&&a.rules.months===1&&valid(s)&&reconciled()"),r('expert().error'));
 assert.ok(r("acceptLevel(a,false,true);walk(1);a.level===1&&holder(a.client).division===undefined&&reconciled()"));
});
test('Cashback limitado y reversión en la moneda de liquidación',()=>{
 const r=game().run;
 r(seed+"linkCard(c.id,{limit:40000,plan:0,reward:1});const card1=s.plastic.accounts[0];atomic('Compra',()=>{creditAction(card1,1,30000);creditAction(card1,2,30000,1)})");
 assert.ok(r("card1.paidBack===500&&card1.points===0"));
 assert.ok(r("atomic('Devolución',()=>creditAction(card1,5,30000));card1.paidBack===0&&reconciled()"));
});
test('Carta documentaria en USD y control de compromiso',()=>{
 const r=game().run;
 r(seed+desk+"const q=quoteMarket({...p,kind:7,amount:100,client:c.id});decideQuote(q,0)");
 assert.throws(()=>r("settleQuote(q)"),/USD/);
 r("tradeFX(true,100);const oldCredit=credit();settleQuote(q)");
 assert.ok(r("credit()===oldCredit&&usdPosition()===100&&reconciled()"));
 assert.ok(r("atomic('Documentos',()=>honorLetter(q));credit()===oldCredit+2700&&usdPosition()===0&&valid(s)&&reconciled()"));
});
test('Negociación, retiro sin movimientos y control con fusión',()=>{
 const r=game().run;
 r(desk+"newInstitution('A','B',100000000,100000,100,0,0,123);const q=quoteMarket({...p,kind:6,amount:510000});const old=s.cash;decideQuote(q,3)");
 assert.ok(r("s.cash===old&&!integrated(0)"));
 r("const funding=quoteMarket(p);decideQuote(funding,0);settleQuote(funding);const q2=quoteMarket({...p,kind:6,amount:510000});decideQuote(q2,0);atomic('Adquisición',()=>settleQuote(q2))");
 assert.ok(r("s.cash<old&&integrated(0)&&!stakeholder(0).absorbed"));
 assert.ok(r("const after=s.cash;atomic('Fusión',()=>absorb(stakeholder(0)));s.cash===after&&hub().mergers[0].minority>0&&hub().mergers[0].eliminated===5000&&debt()===0&&reconciled()&&valid(s)"));
});
