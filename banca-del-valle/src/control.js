// Las operaciones anidadas conservan un único punto de recuperación.
let archiveQueue=null;
function rollbackScope(fn){
 if(archiveQueue)return fn();
 const old=structuredClone(s);
 archiveQueue=[];
 try{
  const result=fn(),pending=archiveQueue;
  archiveQueue=null;
  for(const args of pending)archive(...args);
  return result;
 }catch(e){archiveQueue=null;s=old;throw e}
}
function reconciled(){
 return !s.book.bal.error&&Object.entries(auxiliaries()).every(([k,v])=>v===(s.book.bal[k]||0));
}
// Los eventos declaran sus cuentas y los auxiliares se cotejan independientemente.
function voucher(label,ref,values,meta={}){
 const lines=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,cents(v)]));
 entry(label,lines,s.t,Math.min(s.day,monthDays()),{...meta,ref});
 s.book.pending=[s.extra,s.expense,s.carry];
 ensure(reconciled(),'Revisá auxiliares en '+label);
}
Object.assign(ledgerNames,{loanPremium:'Seguro de crédito por remitir',unsettled:'Obligaciones vencidas sin liquidar',networkDue:'Red POS por cobrar',tradeDue:'Comercios por pagar',retained:'Reserva de comercios',premiumDue:'Prima por entregar',premiumReceivable:'Prima por cobrar',mergedAssets:'Cartera absorbida',mergedDeposits:'Depósitos absorbidos',mergedDebt:'Deuda absorbida',goodwill:'Diferencia de adquisición',minority:'Participación de terceros',mergedCash:'Disponibilidades de filiales'});
function additionalBalances(h){
 const pending=h.merchants.flatMap(m=>m.pending).filter(p=>p.lot);
 const group=h.mergers||[];
 return {loanPremium:-(h.loanPremium||0),unsettled:-(h.unsettled||0),networkDue:totalOf(pending,p=>p.receivable||0),tradeDue:-totalOf(pending,p=>p.reserve?0:p.v),retained:-totalOf(pending,p=>p.reserve?p.v:0),
 premiumDue:-(h.premiumDue||0),premiumReceivable:totalOf(s.plastic?.accounts||[],x=>x.premiumDue||0),
 mergedAssets:totalOf(group,x=>x.loans),mergedDeposits:-totalOf(group,x=>x.deposits),mergedDebt:-totalOf(group,x=>x.debt),goodwill:totalOf(group,x=>x.goodwill),minority:-totalOf(group,x=>x.minority),mergedCash:totalOf(group,x=>x.available)};
}

const units=v=>Math.round(v*1e8)/1e8;
function identityKey(p){
 const code=String(p.taxNumber??'').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');
 ensure(code,'Ingresá una identificación ficticia.');
 return [String(p.country||hub().profile.country).trim().toUpperCase(),p.docType||0,code].join('/');
}
function verifyIdentity(p,id){
 const key=identityKey(p);
 ensure(!hub().people.some(x=>x.id!==id&&x.taxNumber&&identityKey(x)===key),'La identificación ya pertenece a otra ficha.');
 return key;
}
function checkPerson(x){
 ensure(!x.reviewRequired&&(!x.validUntil||x.validUntil>=dayNo()),'Verificá la identidad y vigencia del expediente.');
 if(x.taxNumber)verifyIdentity(x,x.id);
}
function editIdentity(x,p){
 const next={...x,...p};
 if(verifyIdentity(next,x.id)!==x.identity||next.authorized!==x.authorized||next.owners!==x.owners){
  x.reviewRequired=true;x.requestedBy=s.ceo;
 }
 Object.assign(x,p);
}
function approveIdentity(x,actor,days){
 ensure(actor&&actor!==x.requestedBy&&days>0,'Se requiere otra firma y un plazo válido.');
 x.identity=verifyIdentity(x,x.id);x.validUntil=dayNo()+days;x.reviewer=actor;x.reviewRequired=false;
 (x.reviews??=[]).push({day:dayNo(),actor,identity:x.identity,until:x.validUntil});
}
workflows.kyc=id=>{
 const x=holder(id);
 form('Revisión simulada de identidad',{days:integerField('Vigencia en días',365,1,3650),ok:choice('Identidad, poderes y beneficiarios verificados',yesNo)},p=>{
  ensure(p.ok,'Revisá los datos del expediente.');approveIdentity(x,'Cumplimiento',p.days);
 },line('Identificación ficticia',esc(x.taxNumber||'Cargá Datos antes de revisar'))+line('Beneficiario',esc(x.owners||x.owner))+line('Firmante',esc(x.authorized||x.name)));
};
function fxRows(){
 return hub().money.slice(1).map((m,index)=>{
  const i=index+1,spot=i===1?s.fx:m.spot;
  const cashUnits=i===1?usdPosition():m.qty;
  const accounts=totalOf(s.retail.accounts.filter(a=>a.conditions?.currency===i),a=>a.units??a.balance/m.spot);
  const loans=totalOf(s.loans.filter(a=>a.currency===i),a=>a.amount/m.spot);
  const invested=totalOf(hub().instruments.filter(a=>a.currency===i),x=>x.value*(x.borrow?-1:1)/m.spot);
  const net=cashUnits-accounts+loans+invested;
  return [m.code,num(spot,4),num(cashUnits,4),num(accounts,4),num(loans,4),num(invested,4),num(net,4),L(net*spot),L(.1*net*spot)];
 });
}
function fundAccount(a,p,m){
 const quantity=p.physical?p.originalUnits:units(p.balance/m.spot),v=p.balance;
 post('Costes de apertura');
 s.retail.accounts.push(a);
 if(p.currency&&p.physical)m.qty=units(m.qty+quantity);else s.cash+=v;
 transactionLine(a,v,'Apertura');
 a.units=quantity;
 voucher('Depósito · '+(p.physical?'efectivo en moneda':'equivalente HNL'),'D'+a.id,{[p.currency&&p.physical?'currencies':'cash']:v,['D'+a.id]:-v},{currency:m.code});
}

function settlePremium(a,refund=false){
 const v=a.premiumDue||0,h=hub();ensure(v>0,'Prima ya liquidada.');
 post('Previo a prima');
 a.premiumDue=0;
 if(refund)h.premiumDue=round2(h.premiumDue-v);else s.cash+=v;
 voucher(refund?'Anulación de prima':'Cobro de prima','TC-'+a.id,{premiumReceivable:-v,[refund?'premiumDue':'cash']:v});
 cardRecord(a,(refund?'Anulación':'Cobro')+' de prima '+L(v));
}
function remitPremium(){
 const h=hub(),v=round2((h.premiumDue||0)-additionalBalances(h).premiumReceivable);
 ensure(v>0,'No hay primas cobradas pendientes.');
 post('Antes de remitir');pay(v);h.premiumDue=round2(h.premiumDue-v);
 voucher('Remesa de primas a aseguradora','SEG-'+idNext(),{cash:-v,premiumDue:v});
}
workflows.premium=id=>form('Liquidar prima',{mode:choice('Instrucción',['Cobrar al titular','Anular prima pendiente'])},p=>settlePremium(byId(s.plastic.accounts,id),p.mode));
workflows.remit=()=>confirmValley('Entregar primas cobradas',remitPremium);
function recognizeSale(m,today,sales,fee,reserve,proc){
 if(!sales)return;
 post('Antes del lote POS');
 const lot=idNext(),net=round2(sales-fee-reserve);
 m.pending.push({lot,day:today,due:workingDay(today+m.delay),v:net,receivable:sales,fee});
 if(reserve)m.pending.push({lot,day:today,due:workingDay(today+30),v:reserve,reserve:true});
 s.extra+=fee;cost(proc);
 voucher('Reconocimiento POS','POS-'+lot,{networkDue:sales,tradeDue:-net,retained:-reserve,income:-fee,expense:proc,cash:-proc});
}
function settleLot(m,lot,ack,reverse=false){
 const h=hub(),items=m.pending.filter(p=>p.lot===lot),sale=items.find(p=>p.receivable);
 ensure(sale&&ack.trim()&&!h.merchants.some(x=>x.pending.some(p=>p.ack===ack)||x.receipts?.includes(ack)),'Lote sin saldo o folio repetido.');
 post('Previo a conciliación POS');
 const v=sale.receivable;
 if(reverse){
  const reserve=totalOf(items,p=>p.reserve?p.v:0);
  m.returns+=v;m.sales-=v;m.profit-=sale.fee;s.extra-=sale.fee;
  m.pending=m.pending.filter(p=>p.lot!==lot);
  voucher('Contracargo antes del abono','POS-'+lot,{networkDue:-v,tradeDue:sale.v,retained:reserve,income:sale.fee});
 }else{
  for(const p of items)p.ack=ack;
  sale.receivable=0;s.cash+=v;
  voucher('Confirmación red POS','POS-'+lot,{networkDue:-v,cash:v});
  releaseSales(m,dayNo());
 }
 (m.receipts??=[]).push(ack);
}
function releaseSales(m,today){
 const a=bankAccount(m.account);
 for(const p of [...m.pending]){
  if(p.due>today||a.blocked||p.lot&&!p.ack||a.balance+p.v>(a.conditions?.top??Infinity))continue;
  post('Antes de abonar POS');
  transactionLine(a,p.v,'Liquidación POS '+m.id);m.pending.splice(m.pending.indexOf(p),1);
  if(!p.lot){s.cash+=p.v;post('Abono de lote anterior');continue}
  voucher(p.reserve?'Liberación de reserva':'Abono a comercio','POS-'+p.lot,{[p.reserve?'retained':'tradeDue']:p.v,['D'+a.id]:-p.v});
 }
}
workflows.settleLot=id=>{
 const m=hub().merchants.find(x=>x.pending.some(p=>p.lot===id));
 form('Confirmación del lote '+id,{ack:inputText('Folio único de red'),reverse:choice('Resultado',['Cobro confirmado','Contracargo'])},p=>settleLot(m,id,p.ack,p.reverse));
};
function merchantLedger(){
 const h=hub(),bal=additionalBalances(h);
 return panel('Compensación de comercios',line('Red por cobrar',L(bal.networkDue))+line('Pendiente de abono',L(-bal.tradeDue))+line('Reserva',L(-bal.retained))+
 rowsOf('Lote|Comercio|Fecha valor|Neto|Estado',h.merchants.flatMap(m=>m.pending.map(p=>({...p,name:m.name}))),p=>[p.lot||'Anterior',esc(p.name),when(p.due),L(p.v),p.receivable?command('Conciliar lote','settleLot',p.lot):p.reserve?'Reserva':p.ack?'Confirmado':'Pendiente']))+
 panel('Intermediación de seguros de tarjeta',line('Por cobrar al titular',L(bal.premiumReceivable))+line('Por entregar',L(-bal.premiumDue))+command('Remitir primas','remit')+
 rowsOf('Tarjeta|Titular|Prima|Gestión',s.plastic.accounts.filter(a=>a.premiumDue),a=>[a.id,esc(a.name),L(a.premiumDue),command('Liquidar prima','premium',a.id)]));
}

function emergencyDraw(v,term,authority){
 ensure(authority==='Dirección','Falta autorización de Dirección.');
 assertCoreLimit(v);
 const free=freeSecurity(term);
 if(expert())ensure(v<=lineRoom(term),'Excede el mandato de fondeo');
 const collateral=Math.ceil(v*100/.75)/100;
 ensure(v>0&&v<=Math.max(0,capital()*.25-totalOf(s.debts,x=>x.emergency?x.amount:0)),'Excede el cupo de contingencia.');
 ensure(collateral<=free,'Garantía insuficiente tras el recorte del 25 %.');
 post('Previo a contingencia');
 const id=idNext();
 s.debts.push({id,name:'Línea garantizada del banco central',amount:v,term,rate:s.base+9,collateral,emergency:true,authority});
 s.cash+=v;voucher('Desembolso garantizado','BC-'+id,{cash:v,debt:-v});
}
function clearUnsettled(v){
 const h=hub();
 ensure(v>0&&v<=h.unsettled,'Excede el saldo vencido.');
 post('Antes de pagar obligaciones');pay(v);h.unsettled=round2(h.unsettled-v);
 voucher('Pago de obligaciones vencidas','OB-'+idNext(),{cash:-v,unsettled:v});
}
workflows.emergency=()=>form('Línea garantizada',{v:amountField('Monto en HNL',10000,.01),term:integerField('Meses',3,1,12),approved:choice('Autorización de Dirección',yesNo)},p=>emergencyDraw(p.v,p.term,p.approved?'Dirección':'Sin autorización'),
 empty('Cupo global del 25 % del capital. Tasa de referencia más 9 puntos. Se admite el saldo en banco central y bonos con plazo suficiente al 75 % del nominal.'));
workflows.arrearsPayment=()=>form('Liquidar obligaciones',{v:amountField('Pago HNL',hub().unsettled,.01)},p=>clearUnsettled(p.v));
function contingencyPanel(){
 const h=hub(),enc=totalOf(s.debts,x=>x.collateral||0);
 return panel('Plan de contingencia',line('Obligaciones sin liquidar',L(h.unsettled||0))+line('Garantía comprometida',L(enc))+
 (h.fundingProposal?line('Faltante proyectado en '+date(h.fundingProposal.month),L(h.fundingProposal.gap)):'')+command('Solicitar línea garantizada','emergency')+(h.unsettled?command('Pagar obligaciones','arrearsPayment'):'')+link('Otras fuentes',8));
}
function mergerPanel(){
 return panel('Balances incorporados al grupo',empty('Las disponibilidades de la adquirida se muestran por separado. Se elimina el valor en bolsa de los títulos propios y se reconoce la participación de terceros.')+
 rowsOf('Entidad|Incorporación|Cartera|Disponibilidades|Depósitos|Deuda|Terceros|Plusvalía|Eliminado',hub().mergers||[],m=>[esc(m.name),when(m.day),L(m.loans),L(m.available),L(m.deposits),L(m.debt),L(m.minority),L(m.goodwill),L(m.eliminated||0)]));
}

function deskLoan(){
 const destination=value('quickDestination'),account=destination?s.retail.accounts[destination-1]:null;
 const name=$('borrower').value.trim(),amount=value('principal');
 ensure(name,'Revisá el nombre.');
 ensure(!account||account.client&&account.holder===name,'El titular debe coincidir con la cuenta de registro.');
 const c=account?holder(account.client):enroll({name,income:value('quickIncome'),expenses:value('quickExpenses'),wealth:0});
 const p={amount,rate:value('annual'),term:value('tenor'),grace:value('grace'),pledge:value('pledge'),kind:0,method:0,fullGrace:0,
 destination:account?.id||0,mode:value('floating')?2:0,ref:4,delta:value('annual')-refRate(4),min:0,max:45,delay:1,speed:100,limit:100,every:1,manual:0,upfront:0,taxRate:0,currency:0,deferred:1,insurance:value('quickInsurance'),feePct:value('quickFee')};
 const q=submitLoan(c.id,p);
 return 'Solicitud #'+q.id+' · '+q.state+' · Delegación de crédito';
}
function payFromAccount(x,a){
 ensure(s.loans.includes(x)&&x.client&&a.client===x.client&&x.serviced!==s.t&&!x.arrears,'Titular, mora o período no válido.');
 const v=planPayment(x);
 const due=round2(v.principal+v.interest+v.fee+v.insurance+v.tax);
 ensure(!v.accrued&&due>0,'No hay cuota ordinaria exigible.');
 checkBalance(a,-due);post('Antes de cuota');
 transactionLine(a,-due,'Cuota de préstamo #'+x.folio);
 x.amount=round2(x.amount-v.principal);x.term--;if(x.grace)x.grace--;
 vintageMove(x.folio,'interest',v.interest);x.serviced=s.t;x.paid.push({...v,amount:x.amount,t:s.t,account:a.id});
 s.extra+=v.interest+v.fee;
 const h=hub();h.tax=round2(h.tax+v.tax);h.loanPremium=round2((h.loanPremium||0)+v.insurance);
 h.collectedInterest=(h.collectedInterest||0)+v.interest;h.collectedFees=(h.collectedFees||0)+v.fee;
 holder(x.client).profit+=v.interest+v.fee;
 if(!x.amount){s.loans.splice(s.loans.indexOf(x),1);archive('créditos',x.folio,x)}
 voucher('Cuota desde depósito','CR-'+x.folio+'-'+s.t,{['D'+a.id]:due,loans:-v.principal,interest:-v.interest,fees:-v.fee,tax:-v.tax,loanPremium:-v.insurance});
}
workflows.loanPayment=id=>{
 const x=s.loans.find(x=>x.folio===id),list=accountsFor(x.client).filter(a=>!termOf(a)),p=planPayment(x);
 ensure(list.length,'Abrí una cuenta a la vista para el titular.');
 form('Pago de cuota',{account:choice('Cuenta del titular',list.map(a=>'#'+a.id+' · '+L(spendable(a))))},d=>payFromAccount(x,list[d.account]),
 line('Principal',L(p.principal))+line('Intereses',L(p.interest))+line('Otros conceptos',L(p.insurance+p.tax+p.fee))+line('Total',L(p.principal+p.interest+p.insurance+p.tax+p.fee)));
};
workflows.remitLoan=()=>confirmValley('Remitir primas de préstamos',()=>{
 const h=hub(),v=h.loanPremium;ensure(v>0,'Sin primas pendientes.');pay(v);h.loanPremium=0;
 voucher('Remesa de pólizas de préstamo','SEG-CR-'+idNext(),{cash:-v,loanPremium:v});
});

// Las copias completas se restauran en otro espacio de archivo. Nunca mezclan dos historiales.
async function bundleDigest(payload){
 const bytes=new TextEncoder().encode(JSON.stringify(payload));
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
async function fullSave(){
 pauseClock();
 try{
  save();ensure(!preventOverwrite&&valid(s),'La partida requiere revisión antes de exportar.');
  archive('datos',0,{name:s.name});
  const state=structuredClone(s),db=await vaultDB,prefix=state.valle.origin+'|';
  const records=await new Promise((resolve,reject)=>{
   const rows=[],tx=db.transaction('records'),req=tx.objectStore('records').openCursor(IDBKeyRange.bound(prefix,prefix+'\uffff'));
   req.onsuccess=()=>{const c=req.result;if(c){rows.push([c.key.slice(prefix.length),c.value]);c.continue()}};
   tx.oncomplete=()=>resolve(rows);tx.onabort=()=>reject(tx.error);
  });
  const payload={format:'Valle-1',state,records};
  const manifest={entries:records.length,journal:state.book.seq,cash:cents(state.cash),sha256:await bundleDigest(payload)};
  fileOut(new Blob([JSON.stringify({manifest,payload})],{type:'application/json'}),'Valle-completa.json');
 }catch(e){notify('Falló la copia completa. '+e.message)}
}
async function inspectBundle(bundle){
 const {manifest:m,payload:p}=bundle;
 ensure(p?.format==='Valle-1'&&Array.isArray(p.records)&&valid(p.state),'Esquema o partida incompatible.');
 ensure(m.entries===p.records.length&&m.journal===p.state.book.seq&&m.cash===cents(p.state.cash)&&m.sha256===await bundleDigest(p),'La suma de verificación o los totales no coinciden.');
 ensure(new Set(p.records.map(([k])=>k)).size===m.entries&&p.records.every(([k])=>typeof k==='string'&&/^[^|]+\|\d+$/.test(k)),'Archivo inconsistente.');
 return p.state;
}
async function restoreRecords(data,records){
 archive('datos',0,{name:s.name});
 const db=await vaultDB,prefix=crypto.randomUUID();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
  for(const [key,row] of records)store.add(row,prefix+'|'+key);
 });
 data.valle.origin=prefix;
}

function collateralValue(x){
 const rate=x.recoveryPct??70;
 return round2(Math.max(0,(x.pledge||0)*rate/100-(x.senior||0)-(x.legalCost||0)));
}
function freeSecurity(term){
 const collateral=totalOf(s.debts,x=>x.collateral||0)+totalOf(hub().instruments.filter(x=>x.kind===18),x=>x.collateral||0);
 const eligible=totalOf(s.bonds.filter(b=>!b.sale&&b.term>=term&&['Tesoro','Estado'].includes(b.name)),x=>x.amount);
 return Math.max(0,hub().cb+eligible-collateral);
}
function verifyTeller(actor){
 const h=hub(),pending=h.pendingCount;
 ensure(pending&&actor!==pending.maker&&pending.before===h.till,'Arqueo inexistente, alterado o sin segunda firma.');
 post('Antes de arqueo');
 const v=round2(pending.amount-h.till);
 h.till=pending.amount;
 if(v<0)s.expense-=v;else s.extra+=v;
 voucher('Arqueo aprobado',pending.id,{till:v,[v<0?'expense':'income']:-v},{actor,branch:pending.branch});
 delete h.pendingCount;
}
workflows.verifyTeller=()=>confirmValley('Autorizar diferencia de arqueo',()=>verifyTeller('Supervisor de cajas'),L(hub().pendingCount.amount-hub().till));
function settlementCycles(){
 const cycles=new Map();
 for(const o of hub().orders.filter(o=>!o.to&&o.settled)){
  const key=when(o.settled)+' · '+(o.rail||'Externa')+' · '+(o.rail==='Bruta'?o.id:o.window+' h');
  const c=cycles.get(key)||{orders:0,out:0,back:0,rejected:0};
  c.orders++;
  if(o.state==='Devuelta')c.rejected+=o.amount;
  else{c.out+=o.amount;if(o.refund?.receipt)c.back+=o.amount}
  cycles.set(key,c);
 }
 return panel('Conciliación por ciclo de origen',line('Órdenes en tránsito',L(-ledgerExtension().settling))+
 rowsOf('Ciclo|Órdenes|Salida bruta|Rechazos|Reintegrado|Neto',Array.from(cycles),([k,v])=>[esc(k),v.orders,L(v.out),L(v.rejected),L(v.back),L(v.out-v.back)]));
}
