// Las cotizaciones se guardan en diezmilésimas. Un único redondeo comercial al convertir.
function decimalUnits(value,digits=2){
 ensure(Number.isFinite(value)&&value>=0,'Importe inválido.');
 const [parts,power='0']=String(value).split('e'),[whole,fraction='']=parts.split('.');
 const exponent=digits+Number(power)-fraction.length;
 const amount=BigInt(whole+fraction);
 const divisor=10n**BigInt(Math.max(0,-exponent));
 const n=(amount*10n**BigInt(Math.max(0,exponent))+divisor/2n)/divisor;
 ensure(n<=BigInt(Number.MAX_SAFE_INTEGER),'Importe fuera de rango.');
 return n;
}
function converted(qty,spot){
 return Number((decimalUnits(qty)*decimalUnits(spot,4)+5000n)/10000n)/100;
}
function fxTicket(qty,spot,code='USD',fixed=true){
 const units=decimalUnits(qty),rate=decimalUnits(spot,4);
 ensure(rate>0n&&qty===Number(units)/100,'Se requieren unidades con dos decimales y cotización válida.');
 if(code==='USD')ensure(units<=20000000000n,'Máximo USD 200 millones.');
 const value=converted(qty,spot);
 assertCoreLimit(value);
 return {code,qty,spot,value,day:dayNo(),version:dayNo()*24+s.desk.hour,until:fixed?null:dayNo(),source:'Mercado simulado',round:'Centavo, mitad hacia arriba'};
}
function quoteOrder(o){
 const spot=o.fxQuote??s.fx;
 if(o.quote){
  ensure(o.quote.until===null||dayNo()<=o.quote.until,'Cotización vencida. Confirmá una nueva cotización.');
  ensure(o.quote.value===o.amount&&o.quote.spot===spot,'Instrucción modificada.');
 }
 assertCoreLimit(o.amount,spot);
 if(!o.to&&o.kind===24)ensure(o.amount<=(hub().settings.achLimit??1e6),'Excede el límite ACH simulado.');
}
function orderQuote(amount,locked=true){
 return {...fxTicket(amount,1,'HNL',locked),spot:s.fx,usd:Number((decimalUnits(amount)*10000n+decimalUnits(s.fx,4)/2n)/decimalUnits(s.fx,4))/100};
}
workflows.requote=id=>{
 const o=byId(hub().orders,id);
 confirmValley('Confirmar nuevo cambio',()=>{
  ensure(o.state==='Pendiente'&&o.quote?.until!=null&&o.quote.until<dayNo(),'No requiere recotización.');
  o.fxQuote=s.fx;o.quote=orderQuote(o.amount);o.steps.push('Recotizada a '+s.fx);
 },'HNL por USD · '+o.fxQuote+' → '+s.fx);
};
function fxPosition(i){return i===1?usdPosition():hub().money[i].qty}
function recordFX(ticket,sell,spread,before){
 const h=hub(),i=h.money.findIndex(x=>x.code===ticket.code);
 const previous=(h.fxJournal||[]).find(x=>x.code===ticket.code);
 const known=before===0||previous&&cents(previous.balance)===cents(before)&&previous.cost!==null;
 const cost=known?previous?.cost||0:null;
 const released=known&&sell?round2(cost*ticket.qty/before):0;
 const result=known&&sell?round2(ticket.value-released):null;
 const balance=fxPosition(i);
 const next=balance===0?0:known?round2(cost+(sell?-released:ticket.value)):null;
 const ref='FX-'+idNext();
 post(ref+' · '+(sell?'Venta':'Compra')+' de '+ticket.code);
 const row=s.book.rows[0];
 if(row?.label.startsWith(ref+' · ')){row.currency=ticket.code;row.ref=ref;row.original=structuredClone(ticket)}
 (h.fxJournal??=[]).unshift({...ticket,ref,qty:sell?-ticket.qty:ticket.qty,balance,cost:next,realized:result,spread,entry:row?.ref===ref?row.id:null});
}
function fxLedger(){
 const journal=hub().fxJournal||[];
 return panel('Auxiliar de contado · coste promedio',empty('El diferencial se informa por separado. No se suma nuevamente al resultado de revaluación. Una posición previa sin coste comprobable se identifica como tal.')+
 rowsOf('Divisa|Unidades actuales|Coste HNL|No realizado al cambio actual',hub().money.slice(1),(m,k)=>{
  const n=fxPosition(k+1),last=journal.find(x=>x.code===m.code);
  const known=last&&last.cost!==null&&cents(last.balance)===cents(n);
  return [m.code,num(n,4),known?L(last.cost):'Sin base',known?L(n*(k?m.spot:s.fx)-last.cost):'—'];
 })+rowsOf('Folio|Fecha|Divisa|Unidades|Cambio|Equivalente|Realizado|Margen|Asiento',journal,x=>[esc(x.ref),when(x.day),esc(x.code),num(x.qty,2),num(x.spot,4),L(x.value),x.realized===null?'—':L(x.realized),L(x.spread),x.entry||'—']));
}
function ledgerLinks(){
 return panel('Conciliación por titular y contraparte',command('Consultar archivo','browseArchive')+command('Buscar referencia','journalSearch')+
 rowsOf('Titular|Cuenta|Moneda|Saldo HNL|Mayor HNL|Diferencia',s.retail.accounts,a=>{
  const k='D'+a.id,v=-(s.book.bal[k]||0);
  return [esc(a.holder),k,hub().money[a.conditions?.currency]?.code||'Sin dato original',L(a.balance),L(v/100),L((cents(a.balance)-v)/100)];
 })+rowsOf('Contraparte|Origen|Fecha contable|Fecha valor prevista|Cambio|Equivalente|Estado|Asientos',hub().orders,o=>[
 esc(o.bank||'Sin identificar'),esc(o.reference),when(o.day),when(o.due),o.fxQuote||'—',o.quote?'USD '+num(o.quote.usd,2):'Sin dato original',esc(o.state),command('Ver asientos','orderJournal',o.id)]));
}
async function archivedJournal(){
 if(!vaultDB)archive('datos',0,{name:s.name});
 const db=await vaultDB,prefix=hub().origin+'|asientos|';
 ensure(db,'No está disponible el archivo local.');
 return new Promise((resolve,reject)=>{
  const req=db.transaction('records').objectStore('records').getAll(IDBKeyRange.bound(prefix,prefix+'\uffff'));
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function journalModal(ref=null,related=''){
 modal('Diario',empty('Cargando…'));
 try{
  const old=await archivedJournal();if(!$('box').open)return;
  const list=ref===null?old:[...s.book.rows,...old].filter(r=>r.ref===ref||related&&r.ref===related);
  modal('Diario · '+esc(ref??'archivo'),rowsOf('Asiento|Contable|Valor|Evento|Referencia|Cierre|Detalle',list,r=>[r.id,r.day+' '+date(r.t),r.valueDay?when(r.valueDay):'Sin evidencia',esc(r.label),esc(r.ref||'Histórico'),r.t<s.t?date(r.t):'Abierto',esc(JSON.stringify(r.lines))]));
 }catch(e){modal('Falló la consulta',empty(esc(e.message)))}
}
workflows.browseArchive=()=>journalModal();
workflows.orderJournal=id=>{const o=byId(hub().orders,id);journalModal(o.reference,o.refund?.reference)};
workflows.journalSearch=()=>{
 modal('Buscar referencia','<label class="field">Referencia exacta<input id="searchRef" maxlength="120"></label>'+btn('Consultar',"journalModal($('searchRef').value.trim())"));
};
