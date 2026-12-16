const catalogues={
 models:["Banco comercial", "Banco universal", "Banco digital", "Banco de inversión", "Banco de desarrollo", "Banco hipotecario", "Banco corporativo", "Banco privado", "Banco agrícola", "Microfinanciera", "Cooperativa de ahorro y crédito", "Sociedad financiera", "Grupo financiero"],
 cycles:["Expansión", "Recuperación", "Auge económico", "Desaceleración", "Recesión", "Depresión", "Crisis financiera", "Crisis cambiaria", "Estanflación", "Deflación"],
 segments:["Estudiantes", "Jóvenes profesionales", "Asalariados", "Empleados públicos", "Trabajadores independientes", "Jubilados", "Familias", "Clientes de altos ingresos", "Clientes de banca privada", "Emprendedores", "Microempresas", "Pequeñas empresas", "Medianas empresas", "Grandes empresas", "Corporaciones", "Multinacionales", "Instituciones gubernamentales", "Organizaciones sin fines de lucro", "Instituciones financieras"],
 accounts:["Ahorro básica", "Ahorro tradicional", "Ahorro premium", "Ahorro infantil", "Ahorro juvenil", "Ahorro universitario", "Ahorro navideño", "Ahorro programado", "Ahorro para vivienda", "Ahorro educativo", "Ahorro para jubilación", "Ahorro empresarial", "Ahorro digital", "Ahorro de alto rendimiento", "Ahorro en moneda extranjera", "Cuenta Incrementa Básica", "Cuenta Incrementa Elite", "Cuenta de cheques personal", "Cuenta corriente empresarial", "Cuenta corriente remunerada", "Cuenta corriente con sobregiro", "Cuenta mancomunada", "Cuenta institucional", "Cuenta de nómina", "Cuenta recaudadora", "Cuenta concentradora"],
 loans:["Crédito personal", "Crédito de consumo", "Crédito de emergencia", "Crédito por planilla", "Adelanto de salario", "Crédito para empleados públicos", "Crédito para jubilados", "Crédito para profesionales", "Consolidación de deudas", "Compra de deuda", "Crédito sin garantía real", "Crédito con garantía fiduciaria", "Crédito con garantía líquida", "Educación primaria", "Educación secundaria", "Educación universitaria", "Maestrías", "Doctorados", "Estudios en el extranjero", "Financiamiento de matrícula", "Financiamiento de materiales", "Crédito educativo con período de gracia", "Vehículo nuevo", "Vehículo usado", "Motocicleta", "Vehículo comercial", "Transporte pesado", "Flotillas empresariales", "Vehículo eléctrico", "Refinanciamiento vehicular", "Leasing vehicular", "Compra de vivienda", "Primera vivienda", "Segunda vivienda", "Compra de terreno", "Construcción", "Remodelación", "Ampliación", "Compra de apartamento", "Vivienda social", "Inversión inmobiliaria", "Hipoteca comercial", "Desarrollo inmobiliario", "Capital de trabajo", "Compra de inventario", "Compra de maquinaria", "Compra de equipo", "Expansión empresarial", "Financiamiento de proyectos", "Línea de crédito revolvente", "Sobregiro", "Crédito puente", "Crédito sindicado", "Financiamiento de proveedores", "Financiamiento de exportaciones", "Financiamiento de importaciones", "Factoring", "Confirming", "Leasing financiero", "Leasing operativo", "Agricultura", "Ganadería", "Café", "Palma africana", "Caña de azúcar", "Avicultura", "Porcicultura", "Acuicultura", "Maquinaria agrícola", "Sistemas de riego", "Compra de tierras", "Financiamiento de cosechas"],
 weights:["Historial de pagos", "Ingresos", "Estabilidad laboral", "Endeudamiento", "Capacidad de pago", "Patrimonio", "Antigüedad crediticia", "Utilización de tarjetas", "Mora actual", "Mora histórica", "Solicitudes recientes", "Garantías", "Flujo de efectivo", "Sector económico", "Exposición a moneda extranjera", "Comportamiento interno", "Historial con otros bancos"],
 levels:["Motor automático de crédito", "Oficial de crédito junior", "Oficial de crédito senior", "Supervisor de crédito", "Gerente de agencia", "Gerente regional", "Director de crédito", "Director de riesgos", "Comité de crédito", "Gerente general", "Junta directiva", "Jugador"],
 actions:["Aprobar automáticamente", "Rechazar automáticamente", "Solicitar documentación", "Solicitar garantía adicional", "Proponer monto inferior", "Proponer plazo diferente", "Proponer tasa diferente", "Enviar al oficial", "Enviar al gerente", "Enviar al comité", "Enviar directamente al jugador"],
 cards:["Clásica", "Oro", "Platinum", "Black", "Infinite", "Empresarial", "Corporativa", "Universitaria", "Garantizada", "Cashback", "Millas", "Puntos", "Marca compartida", "Virtual"],
 debit:["Débito tradicional", "Débito premium", "Débito empresarial", "Débito juvenil", "Débito virtual", "Débito internacional"],
 sectors:["Restaurantes", "Supermercados", "Gasolineras", "Floristerías", "Farmacias", "Ferreterías", "Hoteles", "Comercios electrónicos", "Clínicas", "Centros educativos", "Tiendas", "Empresas de servicios", "Grandes cadenas comerciales"],
 pos:["POS físico", "POS inalámbrico", "POS móvil", "POS virtual", "Enlace de pago", "Pago mediante QR", "Pasarela de comercio electrónico", "Terminal integrada", "Cobros recurrentes"],
 papers:["Letras del tesoro", "Bonos gubernamentales", "Bonos corporativos", "Bonos municipales", "Bonos internacionales", "Bonos subordinados", "Certificados de depósito", "Papel comercial", "Acciones", "Fondos de inversión", "ETF", "Fondos inmobiliarios", "Instrumentos indexados", "Instrumentos de cobertura", "Derivados financieros simulados"],
 orders:["Depósitos en efectivo", "Retiros", "Depósitos con cheques", "Cheques certificados", "Cheques de gerencia", "Cheques devueltos", "Compensación bancaria", "Transferencias internas", "Transferencias externas", "Transferencias internacionales", "Transferencias programadas", "Transferencias masivas", "Pago de planillas", "Pago de proveedores", "Pago de servicios públicos", "Pago de impuestos", "Pago de universidades", "Recaudaciones empresariales", "Débitos automáticos", "Remesas nacionales", "Remesas internacionales", "Giros", "Órdenes de pago", "Pagos mediante QR", "ACH Pronto", "BCH-TR", "Compensación electrónica de cheques", "Sistemas regionales de pagos"],
 collections:["Recordatorio de pago", "Notificación", "Llamada", "Promesa de pago", "Convenio de pago", "Cobranza preventiva", "Cobranza administrativa", "Cobranza extrajudicial", "Cobranza judicial", "Refinanciamiento", "Reestructuración", "Extensión de plazo", "Reducción de tasa", "Período de gracia", "Condonación autorizada", "Dación en pago", "Ejecución de garantía", "Venta de cartera", "Castigo contable", "Recuperación posterior al castigo"],
 goods:["Vehículos", "Viviendas", "Terrenos", "Edificios", "Maquinaria", "Equipos", "Inventarios"],
 risks:["Riesgo crediticio", "Riesgo de liquidez", "Riesgo de mercado", "Riesgo cambiario", "Riesgo de tasa de interés", "Riesgo operacional", "Riesgo de concentración", "Riesgo de contraparte", "Riesgo soberano", "Riesgo país", "Riesgo reputacional", "Riesgo legal", "Riesgo tecnológico", "Riesgo climático", "Riesgo estratégico", "Riesgo de modelo", "Riesgo de inflación"],
 stress:["Retiro del 10%, 20%, 30%, 50% y 70% de depósitos", "Aumento masivo de morosidad", "Recesión económica", "Devaluación", "Aumento de tasas", "Caída de precios inmobiliarios", "Quiebra de grandes empresas", "Pérdida de principales depositantes", "Reducción de ingresos", "Congelamiento del mercado interbancario", "Crisis simultánea de crédito y liquidez", "Desastres naturales", "Interrupción de canales digitales"],
 roles:["CEO – Director ejecutivo", "CFO – Director financiero", "COO – Director de operaciones", "CMO – Director de marketing", "CRO – Director de riesgos", "CTO – Director de tecnología", "CIO – Director de información", "CHRO – Director de recursos humanos", "CCO – Director de cumplimiento", "Director comercial", "Director de crédito", "Director de tesorería", "Director de inversiones", "Director de banca empresarial", "Director de banca personal", "Director de auditoría", "Director jurídico", "Cajeros", "Oficiales de crédito", "Analistas financieros", "Analistas de riesgo", "Ejecutivos de cuenta", "Asesores empresariales", "Gestores de cobranza", "Contadores", "Auditores", "Supervisores", "Gerentes de agencia", "Gerentes regionales", "Personal de atención", "Personal tecnológico", "Personal administrativo"],
 offices:["Casa matriz", "Sucursales", "Agencias", "Ventanillas", "Kioscos", "Autobancos", "Agentes corresponsales", "Cajeros automáticos", "Centros empresariales", "Centros de banca privada", "Oficinas regionales", "Oficinas internacionales"],
 ads:["Televisión", "Radio", "Redes sociales", "Publicidad digital", "Publicidad exterior", "Patrocinios", "Eventos", "Ferias financieras", "Programas de referidos", "Promociones estacionales", "Bonos de bienvenida", "Cashback", "Programas de fidelidad", "Convenios empresariales", "Convenios universitarios", "Convenios de planilla"],
 rep:["Reputación general", "Personas naturales", "Personas jurídicas", "Microempresas", "Pymes", "Grandes empresas", "Banca privada", "Inversionistas", "Reguladores", "Mercado interbancario", "Empleados"],
 tech:["Core Banking", "Aplicación móvil", "Banca web", "Banca empresarial", "Billetera digital", "Pagos sin contacto", "Pagos QR", "Apertura digital de cuentas", "Reconocimiento biométrico simulado", "Firma electrónica simulada", "Automatización de procesos", "Inteligencia artificial", "Análisis de datos", "CRM", "ERP", "Centros de datos", "Infraestructura en la nube", "Sistemas de respaldo", "Continuidad del negocio", "Monitoreo de operaciones", "Atención automatizada", "Evaluación crediticia automatizada"],
 subs:["Banco comercial", "Aseguradora", "Casa de bolsa", "Administradora de fondos", "Financiera", "Empresa de leasing", "Empresa de factoring", "Procesadora de tarjetas", "Empresa de remesas", "Empresa tecnológica financiera", "Administradora fiduciaria", "Banco digital"],
 policy:["Seguro de vida", "Seguro de deuda", "Seguro vehicular", "Seguro hipotecario", "Seguro agrícola", "Seguro empresarial", "Seguro de desempleo", "Seguro de accidentes", "Seguro de tarjetas", "Seguro de bienes", "Seguro como garantía crediticia"],
 trust:["Fideicomiso de administración", "Fideicomiso de inversión", "Fideicomiso de garantía", "Fideicomiso inmobiliario", "Fideicomiso testamentario", "Fideicomiso de desarrollo"],
 auto:["Captación automática", "Colocación automática", "Créditos automáticos", "Cobranza automática", "Tesorería automática", "Inversiones automáticas", "Contratación automática", "Marketing automático", "Seguimiento del mercado", "Actualización de tasas", "Renovación de depósitos", "Reposición de efectivo", "Expansión territorial", "Reinversión de utilidades"],
 events:["Aumento de remesas", "Crecimiento económico", "Llegada de inversión extranjera", "Reducción de tasas", "Convenio empresarial", "Incorporación de una planilla", "Captación de un gran depositante", "Adquisición de una cartera rentable", "Descubrimiento de un nuevo mercado", "Mejoras tecnológicas", "Reconocimiento reputacional", "Recesión", "Inflación elevada", "Desempleo", "Devaluación", "Crisis inmobiliaria", "Crisis agrícola", "Huracanes", "Inundaciones", "Sequías", "Pandemias", "Quiebra de empresas", "Incumplimiento de grandes clientes", "Retiros masivos", "Corrida bancaria", "Crisis de liquidez", "Aumento del costo de fondos", "Reducción de depósitos", "Fallas operativas", "Interrupciones tecnológicas", "Pérdidas por fraude simulado", "Sanciones regulatorias", "Demandas", "Renuncia de ejecutivos", "Huelgas", "Crisis reputacional", "Quiebra de un banco competidor"],
};
const hub=()=>s.valle, dayNo=()=>serialDay(s.t,Math.min(monthDays(),s.day)), idNext=()=>++hub().serial;
const when=n=>hub().profile.civil?civilDay(n).toLocaleDateString('es-HN',{timeZone:'UTC'}):((n-1)%30+1)+' '+date(Math.floor((n-1)/30));
const totalOf=(items,f)=>items.reduce((v,a)=>v+f(a),0);
const byId=(items,id)=>{const x=items.find(a=>a.id===id);ensure(x,'Registro inexistente o cerrado.');return x};
const L=v=>'L '+num(v,2);
function initValley(){
 if(s.valle)return;
 s.valle={version:1,serial:0,through:dayNo()-1,people:[],terms:[],tickets:[],rates:[],policies:[],queue:[],cases:[],goods:[],
  instruments:[],orders:[],merchants:[],plastic:[],staff:[],sites:[],projects:[],ads:[],subs:[],owners:[],covers:[],trusts:[],rules:[],
  decisions:[],incidents:[],findings:[],claims:[],stats:[],daily:[],rep:catalogues.rep.map(()=>s.trust),cohorts:[],tax:0,
  profile:{country:'Honduras',city:0,model:0,segment:0,risk:1,mode:0,color:'#114664',logo:'V',slogan:'Dirección bancaria',currency:0,year:2027},
  regulations:[{country:'Honduras',from:0,solvency:10.5,reserve:18,limit:25,related:10,liquidity:100,fine:25000,minimum:1e6}],
  money:Object.entries({HNL:1,USD:s.fx||27,EUR:30,GTQ:3.5,NIO:.74,CRC:.053,MXN:1.4,GBP:35,JPY:.18,CAD:19,CNY:3.7}).map(([code,spot])=>({code,spot,qty:0,floor:0})),
  vault:0,atm:0,till:0,open:false,cb:0,settings:{},rivals:[],macro:[],ratesLog:[],campaigns:[],logs:[],events:[],flags:[],dark:false};
 hub().rivals=makeRivals();
}
function ledgerExtension(){
 if(!hub())return {};
 const h=hub();
 return {...additionalBalances(h),vault:h.vault,atm:h.atm,till:h.till,cb:h.cb,goods:totalOf(h.goods,x=>x.value),branches:totalOf(h.sites,x=>x.book),
  currencies:totalOf(h.money,(x)=>x.qty*x.spot),invested:totalOf(h.instruments,x=>x.borrow?0:x.value),
  funding:-totalOf(h.instruments,x=>x.borrow?x.value:0),subs:totalOf(h.subs,x=>x.equity),tax:-h.tax,
  accrual:-totalOf(h.terms,x=>x.interest)-totalOf(s.retail.accounts,a=>a.unpaid||0),settling:-totalOf(h.orders,x=>x.held||0)};
}
function extNet(){return sum(Object.values(ledgerExtension()))}
Object.assign(ledgerNames,{vault:'Bóveda',atm:'Cajeros',till:'Ventanilla',cb:'Banco central',goods:'Bienes recibidos',branches:'Inmuebles',currencies:'Monedas',invested:'Mercado de dinero',funding:'Fondeo mayorista',subs:'Filiales',tax:'Retenciones',accrual:'Intereses por pagar',settling:'En compensación'});
function collect(v){s.cash+=v;s.extra+=v}
function cost(v){s.cash-=v;s.expense+=v}
function record(reason,impact=0,area='Dirección'){
 const h=hub();h.logs.unshift({id:idNext(),day:dayNo(),reason,impact,area});archiveOverflow(h.logs,500,'decisiones');
}
function archiveOverflow(list,max,type){
 if(list.length<=max)return;
 const old=list.pop();archive(type,old.id||idNext(),old);
}
const simReg=()=>hub().regulations.filter(r=>r.from<=dayNo()).at(-1);
const yesNo=['No','Sí'];
const inputText=(label,v='')=>[label,String(v)];
const amountField=(label,v=0,min=0,max=1e10,step=.01)=>[label,v,min,max,step];
const integerField=(label,v=1,min=1,max=360)=>[label,v,min,max,1];
const choice=(label,values,index=0)=>[label,values,index];
const command=(title,code,id=0,style='')=>btn(title,"dispatchValley('"+code+"',"+id+")",style);
const workflows={};
let dialogTask=null,activeAction=null;
function form(title,schema,fn,note='',submit='Confirmar',preview=null){
 const fields=Object.entries(schema).map(([k,[label,v,a,b,c]])=>{
  const id='op_'+k;
  if(Array.isArray(v))return select(label,id,v.map(esc),a);
  if(typeof v==='string')return '<label class="field">'+esc(label)+'<input required maxlength="120" id="'+id+'" value="'+esc(v)+'"></label>';
  return field(label,id,v,a,b,c);
 });
 dialogTask={schema,fn,title,action:activeAction};
 const extras=preview?'<div class="corePreview"><output id="corePreview" role="status" aria-live="polite"></output><button id="maxCore" type="button" hidden>Usar máximo disponible</button></div>':'';
 modal(esc(title),note+group(fields)+extras+'<p id="error" role="alert"></p>'+btn(submit,'submitValley()','primary'));
 if(preview){
  const update=()=>{
   let result;
   try{result=preview(readValley(schema))}catch(e){result={error:e.message}}
   const out=$('corePreview'),button=$('maxCore');
   out.textContent=result.error||result.text;out.dataset.error=String(!!result.error);
   $('box').querySelector('button[onclick="submitValley()"]').disabled=!!result.error;
   button.hidden=!(result.max>=.01&&(schema.v||schema.amount));
   button.onclick=()=>{const el=$('op_v')||$('op_amount');el.value=result.max;update();el.focus()};
  };
  for(const k of Object.keys(schema))$('op_'+k).addEventListener('input',update);
  dialogTask.previewUpdate=update;update();
 }
 configureForm(title,schema);
 $('box').scrollTop=0;
}
function readValley(schema){
 const data={};
 for(const [k,[label,v]] of Object.entries(schema)){
  const node=$('op_'+k);
  if(!node.checkValidity()||!node.value.trim())detailError(node,label);
  ensure(node.checkValidity()&&node.value.trim()!=='','Revisá '+label);
  data[k]=typeof v==='string'?node.value.trim():value('op_'+k);
 }
 return data;
}
function atomic(label,fn){
 checkWriter();
 ensure(!s.ended,'Mandato terminado.');
 const before=capital();
 return rollbackScope(()=>{
  const output=fn();
  ensure(Number.isFinite(capital())&&s.cash>=-.001&&capital()>0,'La operación agotaría la caja o el capital.');
  post(label);
  ensure(reconciled(),'La operación no concilia con el diario.');
  record(label,round2(capital()-before));
  return output;
 });
}
function submitValley(){
 if(!dialogTask)return;
 try{
  const task=dialogTask,data=readValley(task.schema);
  const next=atomic(task.title,()=>task.fn(data));
  dialogTask=null;$('box').close();render();
  if(typeof next==='function')next();else notify(task.title+' · operación registrada');
 }catch(e){
  // Un rollback sustituye el estado. Volver a vincular los objetos del formulario.
  if(dialogTask?.action){
   const {code,id}=dialogTask.action;
   const fields=Object.keys(dialogTask.schema).map(k=>['op_'+k,$('op_'+k).value]);
   dispatchValley(code,id);
   for(const [key,v] of fields)if($(key))$(key).value=v;
   dialogTask.previewUpdate?.();
  }
  if($('error'))$('error').textContent=e.message;else notify(e.message);
 }
}
function dispatchValley(code,id=0){
 try{pauseClock();activeAction={code,id};workflows[code](id)}catch(e){notify(e.message)}finally{activeAction=null}
}
function confirmValley(title,fn,description=''){
 form(title,{},fn,empty(esc(description||'Confirmá para registrar esta decisión.')));
}
function panel(title,body){return card(title,body,'section')}
function rowsOf(headers,items,fn){return items.length?table(headers.split('|'),items.map(fn)):empty('Sin registros para este período.')}
function ledgers(){
 return rowsOf('Fecha|Área|Decisión|Efecto patrimonial',hub().logs,x=>[when(x.day),esc(x.area),esc(x.reason),L(x.impact)]);
}
function validValley(o){
 const h=o.valle;if(h===undefined)return true;
 if(!h||h.version!==1||!Number.isSafeInteger(h.serial)||h.serial<0||!Number.isSafeInteger(h.through)||h.through>serialDay(o.t,o.day,o))return false;
 if(!Array.isArray(h.policies)||h.policies.some(x=>!x||x.schema===2&&(!Number.isSafeInteger(x.id)||!Number.isSafeInteger(x.root)||!policyModes[x.mode]||!triggers[x.trigger]||!catalogues.levels[x.level]||!Number.isFinite(x.daily)||x.daily<0||x.start>x.end)))return false;
 if(h.depositFees&&(!Array.isArray(h.depositFees)||h.depositFees.some(x=>!x||!Number.isSafeInteger(x.id)||!Number.isSafeInteger(x.start))))return false;
 if(h.offers&&(!Array.isArray(h.offers)||h.offers.some(x=>!x||!Number.isSafeInteger(x.id)||!catalogues.loans[x.kind]||!Number.isSafeInteger(x.start))))return false;
 const d=h.coreDesk;
 if(d!==undefined&&(!d||typeof d!=='object'||!Array.isArray(d.enabled)||d.enabled.some(i=>!Number.isInteger(i)||!coreRoles[i])||
  !Array.isArray(d.log)||d.log.some(r=>!r||!coreRoles[r.role])||!Number.isInteger(d.batch)||d.batch<1||d.batch>100||
  !Number.isFinite(d.budget)||d.budget<0||!Number.isFinite(d.used??0)||(d.used??0)<0))return false;
 const arrays='people terms tickets rates policies queue cases goods instruments orders merchants plastic staff sites projects ads subs owners covers trusts rules decisions incidents findings claims stats daily rep cohorts regulations money rivals macro ratesLog campaigns logs events flags'.split(' ');
 if(arrays.some(k=>!Array.isArray(h[k])))return false;
 if(!h.regulations.length||!h.profile||!h.money.length||!h.settings)return false;
 const finite=v=>typeof v==='number'?Number.isFinite(v):v&&typeof v==='object'?Object.entries(v).every(([k,a])=>!['__proto__','prototype','constructor'].includes(k)&&finite(a)):true;
 return finite(h)&&h.regulations.every(x=>x.reserve>=0&&x.reserve<=100&&x.solvency>0)&&h.money.every(x=>x.spot>0&&x.qty>=0&&/^[A-Z]{3,6}$/.test(x.code))&&
 arrays.every(k=>h[k].every(x=>x!=null&&(!Object.hasOwn(x,'id')||Number.isSafeInteger(x.id))))&&
 h.terms.every(x=>x.interest>=0&&o.retail.accounts.some(a=>a.id===x.account))&&
 h.orders.every(x=>x.held>=0&&(x.fxQuote===undefined||Number.isFinite(x.fxQuote)&&x.fxQuote>0))&&h.instruments.every(x=>Number.isFinite(x.value))&&h.rivals.every(x=>Number.isFinite(x.assets));
}
// Historial local sin ampliar el JSON activo en cada movimiento.
let vaultDB;
function archive(type,id,data){
 if(archiveQueue){archiveQueue.push([type,id,structuredClone(data)]);return}
 if(typeof indexedDB==='undefined'||!hub())return;
 const prefix=hub().origin??=(globalThis.crypto?.randomUUID?.()||String(Date.now()));
 if(!vaultDB)vaultDB=new Promise((resolve,reject)=>{
  const r=indexedDB.open(campaign?'valle-archivo-campana':onPages?'valle-archivo':'valle-archivo-mercado',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('records');
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 });
 const copy=structuredClone(data);
 vaultDB.then(db=>{
  const tx=db.transaction('records','readwrite');
  tx.objectStore('records').put(copy,prefix+'|'+type+'|'+String(id).padStart(12,'0'));
  tx.onabort=()=>notify('No se pudo ampliar el archivo local.');
 }).catch(()=>notify('Archivo local no disponible. Exportá una copia.'));
}
async function archiveExport(){
 if(!vaultDB)archive('datos',0,{name:s.name});
 const db=await vaultDB;
 if(!db)return notify('Archivo de navegador no disponible.');
 const prefix=hub().origin+'|',out=[];
 const r=db.transaction('records').objectStore('records').openCursor(IDBKeyRange.bound(prefix,prefix+'\uffff'));
 r.onsuccess=()=>{const c=r.result;if(c){out.push([c.key,c.value]);c.continue()}else fileOut(new Blob([JSON.stringify(out)]),'Archivo-Valle.json')};
}
function monthDays(t=s.t,state=s){
 return state.valle?.profile.civil?new Date(Date.UTC(state.valle.profile.year,t+1,0)).getUTCDate():30;
}
function serialDay(t,d,state=s){
 const p=state.valle?.profile;
 return p?.civil?1+(Date.UTC(p.year,t,d)-Date.UTC(p.year,0,1))/86400000:30*t+d;
}
function civilDay(n){return new Date(Date.UTC(hub().profile.year,0,n))}
function workingDay(n){
 if(!hub().profile.civil)return n;
 while(true){
  const d=civilDay(n);
  if(d.getUTCDay()%6&&!['1/1','1/5','15/9','25/12'].includes(d.getUTCDate()+'/'+(d.getUTCMonth()+1)))return n;
  n++;
 }
}
function advanceAux(today){
 const h=hub();
 if(h.through>=today)return;
 const opening=capital(),before=s.cash,base=s.extra,spent=s.expense;
 for(const a of s.retail.accounts)if(a.conditions){a.balanceDays=(a.balanceDays||0)+1;a.balanceSum=(a.balanceSum||0)+a.balance}
 scheduledCredit(23);
 accrueTerms(today);markMarket(today);checkDelinquency();creditStatements(today);
 if(!h.paused&&h.coreDesk?.enabled.includes(2))runCoreRole(2,today,1);
 else for(const o of h.orders)if(o.to&&o.state==='En procesamiento'&&o.due<=today)finishOrder(o);
 for(const m of h.merchants)merchantDay(m,today);
 for(const a of h.cases)if(a.state==='En curso'&&a.due<=today){
  const x=s.loans.find(x=>a.folio===x.folio);
  if(!x)a.state='Cerrada';
  else if(randomValley()<a.chance){release(x);a.state='Regularizado';s.trust=clamp(s.trust+1,0,100)}
  else{a.state='Sin acuerdo';s.trust=clamp(s.trust-1,0,100)}
 }
 h.through=today;
 const row={id:today,opening,cash:before,margin:capital()-opening,flow:s.cash-before,earned:s.extra-base,cost:s.expense-spent,assets:assets(),loans:credit(),dep:totalDeposits(),capital:capital()};
 h.daily.unshift(row);archiveOverflow(h.daily,366,'diario');
 if(h.terms.length||h.instruments.length||h.merchants.length||row.margin||row.flow)post('Liquidación diaria · '+when(today));
}
function auxiliaryMonth(){
 const h=hub();
 while(h.through<serialDay(s.t,monthDays())){
  s.day=h.through+2-serialDay(s.t,1);
  advanceAux(h.through+1);
 }
 for(const x of h.goods){const depreciation=round2(x.value*.01);x.value-=depreciation;s.expense+=depreciation;cost(500);x.cost+=500}
 for(const x of h.merchants)merchantClose(x);
 for(const a of s.retail.accounts)if(a.conditions)retailClose(a);
 evolve();peopleMonth();enterpriseMonth();autopilot();
 for(const role of new Set([...(h.coreDesk?.enabled||[]),...h.policies.filter(x=>activePolicy(x)&&x.trigger===2).map(()=>0)]))if(role!==2&&role!==1)runCoreRole(role,dayNo(),2);
 if(h.profile.dynamic)eventCycle();
 post('Operaciones de fin de mes');
}
function archiveClose(){
 const h=hub(),r=s.reports[0],d=h.daily[0];
 if(d){d.earned+=r.interest+r.fees+r.other+r.gain;d.cost+=r.paid+r.loss+r.operating+r.bonus;d.margin=capital()-d.opening;d.flow=s.cash-d.cash;d.assets=assets();d.loans=credit();d.dep=totalDeposits();d.capital=capital()}
 h.stats.push({t:s.t-1,assets:assets(),capital:capital(),deposit:totalDeposits(),credit:credit(),cash:s.cash,net:r.net,late:totalOf(s.loans,x=>x.arrears?x.amount:0),base:s.base,rate:s.dr[2],income:r.interest+r.fees+r.other+r.income+r.gain,expense:r.paid+r.loss+r.operating+r.expense+r.bonus});
 archive('cierres',s.t,{version:2,period:s.t-1,report:r,point:point(),balances:{...s.book.bal},lastEntry:s.book.seq});
}
function checkBalance(a,v,close=false){
 ensure(!a.blocked&&!a.pledged&&!termOf(a),'Cuenta bloqueada, a plazo o comprometida.');
 ensure(v>=-spendable(a)&&a.balance+v<=(a.conditions?.top??Infinity),'Saldo o límite insuficiente.');
 if(close)ensure(!hub().orders.some(x=>(x.from===a.id||x.to===a.id)&&['Pendiente','En procesamiento','Devolución solicitada'].includes(x.state))&&!hub().merchants.some(x=>x.account===a.id&&(x.active||x.pending.length))&&!hub().plastic.some(x=>x.account===a.id&&!x.cancelled),'Hay compromisos pendientes.');
}
// Un escritor por versión de la partida entre pestañas.
let lastStored;
function checkWriter(){
 ensure(lastStored===undefined||lastStored===localStorage.getItem(key),'Otra pestaña cambió la partida. Recargá antes de operar.');
}
function persistSnapshot(){
 const previous=localStorage.getItem(key);
 if(lastStored!==undefined&&previous!==lastStored){
  preventOverwrite=true;pauseClock();notify('Otra pestaña guardó cambios. Exportá esta copia o recargá antes de continuar.');return;
 }
 const raw=JSON.stringify(s);
 if(previous===raw){lastStored=raw;return}
 localStorage.setItem(key,raw);lastStored=raw;
}
function validRelations(o){
 const h=o.valle;if(!h)return true;
 const clients=new Set(h.people.map(x=>x.id)),accounts=new Set(o.retail.accounts.map(x=>x.id));
 if(accounts.size!==o.retail.accounts.length||clients.size!==h.people.length)return false;
 if(!o.retail.accounts.every(a=>(!a.conditions?.currency||h.money[a.conditions.currency])&&a.balance>=0&&(!a.client||clients.has(a.client))&&(a.frozen||0)+(a.reserved||0)<=a.balance+.001))return false;
 if(!h.queue.every(q=>clients.has(q.client)&&catalogues.loans[q.kind]))return false;
 if(!o.loans.every(x=>!x.client||clients.has(x.client)))return false;
 if((h.premiumDue||0)+.001<totalOf(o.plastic.accounts,x=>x.premiumDue||0)||(h.unsettled||0)<0)return false;
 if(h.orders.some(x=>!Number.isSafeInteger(x.id)||!['Pendiente','En procesamiento','Devuelta','Liquidada','Cancelada','Revertida','Devolución solicitada'].includes(x.state)))return false;
 const live=h.orders.filter(o=>['Pendiente','En procesamiento','Devolución solicitada'].includes(o.state));
 if(new Set(h.orders.map(o=>o.id)).size!==h.orders.length||!h.orders.every(o=>o.amount>0&&o.held===(o.state==='En procesamiento'?o.amount:0)))return false;
 if(o.retail.accounts.some(a=>cents(a.reserved||0)!==cents(totalOf(live.filter(x=>x.from===a.id&&x.state==='Pendiente'),x=>x.amount))))return false;
 if(!live.every(x=>accounts.has(x.from)&&(!x.to||accounts.has(x.to))))return false;
 if(h.merchants.some(m=>!Array.isArray(m.pending)||((m.active||m.pending.length)&&!accounts.has(m.account)))||h.plastic.some(x=>!x.cancelled&&!accounts.has(x.account)))return false;
 return h.instruments.every(x=>h.money[x.currency]&&x.face>0&&x.days>0)&&h.regulations.some(x=>x.from===0);
}

const pauseLabels=['Solvencia bajo el mínimo','Liquidez insuficiente','Infracción regulatoria','Autorizaciones pendientes','Evento extraordinario','Oferta de adquisición','Vencimiento próximo','Advertencia de la junta','Oferta interbancaria'];
workflows.pauses=()=>form('Pausas del reloj',Object.fromEntries(pauseLabels.map((name,i)=>['p'+i,choice(name,yesNo,hub().flags.includes(i)?1:0)])),p=>{
 hub().flags=pauseLabels.map((_,i)=>i).filter(i=>p['p'+i]);
},empty('Se revisan al avanzar automáticamente. La pausa conserva el último día cerrado.'));
function clockSignal(start){
 const h=hub(),reg=simReg();
 const tests=[()=>ratio()<reg.solvency,()=>liquidity()<reg.liquidity,()=>s.strikes||h.findings.some(x=>!x.closed),
 ()=>s.pending.length||h.queue.some(x=>x.state==='Pendiente')||h.decisions.some(x=>x.state==='Propuesta'),
 ()=>h.events[0]?.day>=start,()=>openBlocks().length,
 ()=>h.terms.some(x=>x.until-dayNo()<=1)||h.instruments.some(x=>x.due-dayNo()<=1)||s.debts.some(x=>x.term<=1&&s.day===monthDays()),
 ()=>s.career.warnings,()=>!s.accepted];
 return pauseLabels[h.flags.find(i=>tests[i]?.())];
}
function clockStart(){
 hub().run={start:dayNo(),month:s.t,capital:capital(),cash:s.cash,clients:s.clients,stop:''};
}
function clockStep(days){
 const h=hub(),run=h.run,from=dayNo();
 let reason;
 while(days>0&&!s.ended){
  const step=h.flags.length?1:Math.min(days,monthDays()+1-s.day);
  walk(step);days-=step;
  if(expert()?.stop||expert()?.error){reason=expert().stop||expert().error;break}
  if(h.unsettled){reason='Pagá las obligaciones vencidas en Control de operaciones.';break}
  if(h.flags.length&&(reason=clockSignal(from)))break;
 }
 run.stop=reason||s.ended||'';
 run.end=dayNo();run.change=capital()-run.capital;run.flow=s.cash-run.cash;run.growth=s.clients-run.clients;
 run.net=totalOf(h.stats.filter(x=>x.t>=run.month),x=>x.net);
 run.closings=s.t-run.month;
 run.events=h.events.filter(x=>x.day>=run.start).map(x=>catalogues.events[x.type]);
 if(run.stop)pauseClock();
 return dayNo()-from;
}
function clockReport(){
 const r=hub().run;
 if(!r?.end)return '';
 return panel('Informe de avance · '+when(r.start)+' — '+when(r.end),empty(esc(r.stop||'Días transcurridos · '+(r.end-r.start)))+
 line('Cierres',r.closings)+line('Resultado de los cierres',L(r.net))+line('Cambio patrimonial',L(r.change))+line('Flujo de caja',L(r.flow))+line('Variación de clientes',num(r.growth))+
 empty(esc(r.events.join(' · ')||'Sin eventos extraordinarios'))+link('Decisiones y sucesos',43)+link('Revisar informes',44));
}
