import test from 'node:test';
import assert from 'node:assert/strict';
import {game} from './expertoVM.ts';

const activate="$('box').showModal=()=>{};workflows.dios();atomic('Modo Dios',dialogTask.fn);";
const sample="const c=enroll({name:'Test',income:200,expenses:500,wealth:200});modelAccount(c.id,10,500);";
test('Dios · aprobación sin puntaje mínimo, tarjeta manual y crédito de tres cuotas',()=>{
 const {run:r}=game();
 r(sample+activate+"linkCard(c.id,{plan:0,reward:0,limit:10000});const card1=s.plastic.accounts[0];");
 r("const q=submitLoan(c.id,{amount:12000,term:3,rate:12,mode:0,kind:0,currency:0,method:1,grace:0,pledge:0,feePct:0,upfront:0,insurance:0,taxRate:0,min:0,max:30,delay:1,ref:2,every:1,deferred:1});const l=loansFor(c.id)[0];post('Alta')");
 assert.equal(r("q.state"),"Desembolsada");
 r("atomic('Liquidar',()=>{creditAction(card1,1,1000);creditAction(card1,2,1000)});s.desk.scenario=1;s.desk.months=3");
 for(let i=1;i<=3;i++){
  r('walk(30)');
  assert.ok(r("card1.lastSpend===7000&&card1.balance===0&&!card1.overdue&&card1.lastFullPayment===7000"));
  assert.equal(r('l.paid.length'),i);
  assert.ok(r('!l.arrears&&!l.daysLate&&reconciled()&&valid(s)'));
 }
 assert.equal(r("loansFor(c.id).length"),0);
});
test('Dios · doce cierres, renovación, conciliación, recarga y desactivación',()=>{
 const g=game(),r=g.run;
 assert.ok(!r('s.dios'));
 r(activate+"const firstCards=s.plastic.accounts.slice();");
 assert.ok(r("firstCards.length>0&&!s.plastic.queue.length"));
 for(let i=1;i<=13;i++){
  r('walk(30)');
  assert.equal(r('s.t'),i);
  assert.ok(r("firstCards.every(x=>x.lastSpend===round2(.7*x.limit)&&x.balance===0&&!x.overdue)&&s.loans.every(x=>!x.arrears)&&reconciled()&&valid(s)"));
 }
 const h=game(g.snapshot());
 assert.ok(h.run("s.dios&&s.plastic.accounts.every(x=>!x.balance)"));
 h.run(activate);
 assert.equal(h.run('s.dios'),false);
});
test('Dios · aprobación pendiente por liquidez y reintento único',()=>{
 const r=game().run;
 r("const x=s.pending[0];x.amount=x.original=50000000;"+activate);
 assert.ok(r("x.approved&&x.waiting&&s.pending.includes(x)"));
 r("x.amount=x.original=1000;guaranteedApplications();guaranteedApplications()");
 assert.ok(r("s.loans.filter(l=>l.folio===x.folio).length===1&&reconciled()"));
});
test('Dios · mora anterior se regulariza con cobro real y la siguiente cuota vence sin atraso',()=>{
 const r=game().run;
 r("const l=originate('Pendiente',12000,12,12,0,0,false,650);l.arrears=2;l.daysLate=45;l.provision=2000;s.expense+=2000;post('Deterioro');s.pending=[];const cash0=s.cash;"+activate);
 assert.ok(r('s.cash>cash0&&l.amount<12000&&!l.arrears&&!l.daysLate&&!l.provision&&l.term===10&&valid(s)&&reconciled()'));
 assert.ok(r('walk(30);l.term===9&&!l.arrears&&reconciled()'));
});
test('Dios · paga el estado manual antes del vencimiento sin repetir en el cierre',()=>{
 const r=game().run;
 r(sample+activate+"linkCard(c.id,{plan:0,reward:0,limit:10000});const a=s.plastic.accounts[0];atomic('Compra',()=>{creditAction(a,1,3000);creditAction(a,2,3000)});a.statement={min:200,due:dayNo()+1};walk(2)");
 assert.ok(r("!a.balance&&!a.statement.min&&!a.overdue&&reconciled()"));
 assert.ok(r("walk(28);a.lastSpend===7000&&a.lastFullPayment===7000&&!a.balance&&valid(s)&&reconciled()"));
});
