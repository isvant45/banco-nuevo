const currencyList=()=>hub().money.map(m=>m.code);
const deals=[...catalogues.papers,'Préstamo interbancario','Depósito interbancario','Reporto inverso','Reporto pasivo','Línea de liquidez','Emisión subordinada','Fondeo internacional','Garantía internacional','Carta de crédito','Cobranza documentaria','Compra a plazo','Permuta cambiaria','Crédito en divisas'];
function yieldAt(kind,days){
 const base=hub().rates.find(p=>p.target===(kind>=15?4:3))?.rate??s.base;
 return round2(clamp(base+Math.log1p(days/360)*1.3+(kind%5)*.35+(kind>=15?1:0),0,80));
}
function paperValue(x,now,rate=yieldAt(x.kind,x.days)){
 const remaining=Math.max(0,x.due-now),fx=hub().money[x.currency].spot;
 if(x.kind===25||x.kind===26)return round2(x.face*(fx-x.spot));
 const redemption=x.face*(1+x.rate*x.days/36000);
 const value=x.borrow||x.hold?x.face*(1+x.rate*(x.days-remaining)/36000):redemption/(1+rate*remaining/36000);
 return round2(value*fx);
}
function deal(p){
 const h=hub(),borrow=p.kind>=18&&p.kind<=21,spot=h.money[p.currency].spot;
 ensure(p.face>0&&p.days>0&&p.fee>=0&&p.rate>=0,'Revisá monto y tasa.');
 ensure(p.kind>=15||p.kind<7||s.level>=2,'La inversión avanzada requiere licencia 2.');
 ensure(p.kind!==18||p.collateral<=freeSecurity(Math.ceil(p.days/30))&&p.collateral>=p.face*spot,'Reporto sin garantía suficiente en bonos o reserva.');
 const amount=round2(p.face*spot),premium=[25,26].includes(p.kind)?0:amount;
 assertCoreLimit(amount);
 if(p.auction)ensure(borrow?p.rate>=yieldAt(p.kind,p.days):p.rate<=yieldAt(p.kind,p.days),'Oferta fuera de la tasa de corte.');
 if(borrow){ensure(debt()+premium+Math.abs(ledgerExtension().funding)<=3*capital(),'Excede la capacidad de deuda.');s.cash+=premium}
 else{ensure(s.cash-premium-p.fee>=totalDeposits()*simReg().reserve/100,'La colocación consumiría el encaje.');pay(premium)}
 spend(p.fee);
 const x={...p,id:idNext(),start:dayNo(),due:dayNo()+p.days,borrow,spot,principal:premium,value:premium};
 h.instruments.push(x);return x;
}
function disposeDeal(x,today,early=false){
 const h=hub(),gross=paperValue(x,today),tax=round2(Math.max(0,gross-x.principal)*(x.borrow?0:x.tax/100));
 const fee=early?round2(Math.abs(gross)*.0025):0;
 const flow=(x.borrow?-gross:gross)-tax-fee;
 if(early)ensure(s.cash+flow>=0,'No hay fondos para liquidar.');
 s.cash+=flow;s.carry+=(x.borrow?-1:1)*(gross-x.value)-tax-fee;
 h.instruments.splice(h.instruments.indexOf(x),1);
 record('Liquidación '+deals[x.kind]+' #'+x.id,flow,'Tesorería');
 if(!early&&x.renew&&flow>0&&s.cash-flow>totalDeposits()*.18){
  x.start=today;x.due=today+x.days;x.rate=yieldAt(x.kind,x.days);x.spot=h.money[x.currency].spot;x.value=x.principal=flow;x.face=flow/x.spot;
  s.cash-=flow;h.instruments.push(x);
 }
}
function markMarket(today){
 const h=hub(),last=h.lastFX||s.fx;
 for(const [i,m] of h.money.entries()){
  if(!i)continue;
  const next=i===1?s.fx:round2(m.spot*s.fx/last*10000)/10000;
  const diff=Math.max(next,.0001)-m.spot;
  s.carry+=diff*m.qty;
  for(const a of s.retail.accounts)if(a.conditions?.currency===i){
   a.units??=units(a.balance/m.spot);
   const change=round2(a.units*(m.spot+diff)-a.balance);
   if(change){transactionLine(a,change,'Revaluación');a.moves[0].rate=m.spot+diff;s.carry-=change}
  }
  for(const a of s.loans)if(a.currency===i){const v=round2(a.amount*diff/m.spot);a.amount+=v;s.carry+=v}
  m.spot+=diff;
 }
 h.lastFX=s.fx;
 for(const x of [...h.instruments]){
  if(x.due<=today){disposeDeal(x,today);continue}
  const v=paperValue(x,today);s.carry+=(v-x.value)*(x.borrow?-1:1);x.value=v;
 }
}
workflows.paper=()=>form('Negociar operación',{kind:choice('Instrumento',deals),issuer:choice('Contraparte',['Banco central','Tesoro',...bankList]),currency:choice('Moneda',currencyList()),face:amountField('Nominal en moneda',100000,.01),rate:amountField('Rendimiento o coste anual %',6,0,100),days:integerField('Días hasta vencimiento',30,1,18000),fee:amountField('Comisión HNL'),collateral:amountField('Colateral HNL'),tax:amountField('Impuesto sobre utilidad %',0,0,100),hold:choice('Clasificación',['Mercado','Coste amortizado']),auction:choice('Sujeto a tasa de corte',yesNo),renew:choice('Reinvertir al vencer',yesNo)},deal,empty('Se liquida en HNL al cambio vigente. El mercado secundario aplica 0.25 %. Los instrumentos de renta fija tienen cupón único al vencimiento.'));
workflows.exitPaper=id=>confirmValley('Liquidar anticipadamente',()=>disposeDeal(byId(hub().instruments,id),dayNo(),true));
function treasuryPage(){
 const h=hub(),buckets=[0,1,7,15,30,60,90,180,365,730,1825,Infinity];
 const ladder=[];
 for(const [i,m] of h.money.entries())for(const [k,limit] of buckets.entries()){
  const min=k?buckets[k-1]:-1;
  const inBucket=days=>days>min&&days<=limit;
  let plus=0,minus=0;
  for(const x of h.instruments.filter(a=>a.currency===i&&inBucket(a.due-dayNo()))){
   const v=paperValue(x,x.due)/m.spot*(x.borrow?-1:1);
   if(v>0)plus+=v;else minus-=v;
  }
  for(const x of s.debts)if((x.currency||0)===i&&inBucket(maturity(x)-dayNo()))minus+=x.qty?x.qty+x.interest:x.amount;
  if(!i){
   for(const x of s.bonds)if(!x.sale&&inBucket(maturity(x)-dayNo()))plus+=x.amount;
   for(const x of hub().terms)if(inBucket(x.until-dayNo()))minus+=bankAccount(x.account).balance+x.interest;
  }
  if(!i||plus||minus)ladder.push([m.code,limit===Infinity?'Más de 5 años':limit+' días',num(plus,2),num(minus,2),num(plus-minus,2),num(plus*.9-minus*1.2,2)]);
 }
 return contingencyPanel()+panel('Instrumentos y fondeo',command('Negociar','paper',0,'primary')+link('Inversiones bursátiles',7)+line('Curva a 7, 90, 360 y 1,800 días',[7,90,360,1800].map(d=>pct(yieldAt(0,d))).join(' · '))+
 rowsOf('Operación|Emisor|Moneda|Nominal|Cupón|Mercado|Vence|Duración años|Convexidad|Valor|Variación|Acción',h.instruments,x=>{
 const n=(x.due-dayNo())/360,y=yieldAt(x.kind,x.days)/100,d=n/(1+y*n);
 return [deals[x.kind],['Banco central','Tesoro',...bankList][x.issuer],currencyList()[x.currency],num(x.face,2),pct(x.rate),pct(y*100),when(x.due),num(d,3),num(2*d*d,3),L(x.value),L(x.value-x.principal),command('Liquidar','exitPaper',x.id)]
 }))+panel('Escalera de vencimientos · nominales',link('Comité ALCO',45)+table(['Moneda','Hasta','Entradas','Salidas','Brecha','Estrés −10 % / +20 %'],ladder));
}
function spotTrade(p){
 const m=hub().money[p.currency];ensure(p.currency&&p.qty>0,'Elegí divisa y monto.');
 const ticket=fxTicket(p.qty,p.currency===1?s.fx:m.spot,m.code),before=fxPosition(p.currency);
 const base=ticket.value,earn=round2(base*p.spread/100);
 assertCoreLimit(p.sell?round2(base+earn):base);
 if(p.currency===1){
  tradeFX(!p.sell,p.qty,earn);return;
 }
 if(!p.sell){pay(base-earn);m.qty=round2(m.qty+p.qty)}
 else{ensure(m.qty-p.qty>=m.floor-.000001,'Revisá saldo y reserva en esa divisa.');m.qty=round2(m.qty-p.qty);s.cash+=base+earn}
 s.extra+=earn;recordFX(ticket,p.sell,earn,before);
}
workflows.spot=()=>form('Operación de contado',{currency:choice('Divisa',currencyList(),1),sell:choice('Dirección',['Compra','Venta']),qty:amountField('Unidades',100,.01),spread:amountField('Margen %',.5,0,20)},spotTrade);
workflows.currency=()=>form('Nueva divisa',{code:inputText('Código en mayúsculas'),spot:amountField('HNL por unidad',1,.0001,1e6,.0001),floor:amountField('Reserva mínima')},x=>{
 ensure(/^[A-Z]{3,6}$/.test(x.code)&&!currencyList().includes(x.code),'Código inválido o repetido.');hub().money.push({...x,qty:0});
});
function internationalPage(){
 return panel('Posición internacional',command('Comprar o vender','spot',0,'primary')+command('Nueva divisa','currency')+command('Comercio y coberturas','paper')+
 table(['Divisa','HNL por unidad','Efectivo','Depósitos','Cartera','Títulos netos','Neta','Posición HNL','Impacto si +10 %'],fxRows())+link('Transferencias internacionales',35))+fxLedger();
}
