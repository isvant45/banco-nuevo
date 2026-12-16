// Una ficha puede reunir varias cuentas operativas, con una sola marcada principal.
const divisions=['Personas','Privada','PyME','Corporativa','Internacional'];
const bankView={tab:0,group:0,metric:0,unit:0,filter:null};
const certificate=a=>!!(a.certificate||termOf(a)||a.conditions?.kind>=26||a.p.category===5);
const operating=id=>accountsFor(id).filter(a=>!certificate(a));
const masked=id=>'•••• '+String(id).padStart(4,'0').slice(-4);
function primaryOf(id){
 const list=operating(id);
 const selected=list.filter(x=>x.primary);return list.length===1?list[0]:selected.length===1?selected[0]:null;
}
function choosePrimary(id){
 const a=bankAccount(id);
 ensure(a.client&&!certificate(a),'Elegí una cuenta operativa verificada.');
 for(const x of operating(a.client)){x.primary=x===a;x.additional=x!==a}
 for(const t of accountsFor(a.client).filter(certificate))t.parentAccount=a.id;
}
function archiveAccount(a){
 (hub().closedAccounts??=[]).push({...structuredClone(a),closed:dayNo(),term:structuredClone(termOf(a))});
}
function combineFiles(id,other){
 const x=holder(id),y=holder(other);
 ensure(id!==other&&x.taxNumber&&y.taxNumber&&identityKey(x)===identityKey(y)&&x.identity===y.identity&&x.identity===identityKey(x)&&!x.reviewRequired&&!y.reviewRequired&&[x,y].every(c=>c.validUntil>=dayNo()),'Identidad sin verificar. No alcanza el nombre.');
 (x.previousFiles??=[]).push(structuredClone(y));
 for(const list of [s.retail.accounts,s.loans,s.audit,s.pending,s.plastic.accounts,s.plastic.queue,hub().queue,hub().merchants,hub().plastic,hub().closedAccounts||[]]){
  for(const a of list)if(a.client===other){a.client=a.clienteId=id}
 }
 for(const a of operating(id))delete a.primary;
 hub().people.splice(hub().people.indexOf(y),1);s.clients=Math.max(hub().people.length,s.clients-1);
}
function registerContract(id,p,additional=false){
 const term=p.kind>=26;
 if(!term&&operating(id).length&&!additional)return primaryOf(id);
 if(additional)ensure(primaryOf(id),'Elegí la principal antes de contratar otro producto.');
 const a=openContract(id,p);
 if(term)a.parentAccount=primaryOf(id)?.id??null;
 if(!term)a.rules={...promotionRules()};
 if(!term&&!additional)choosePrimary(a.id);
 return a;
}
function modelAccount(id,index,balance,additional=false,currency=0,days=90){
 const plan=s.retail.plans[index];
 ensure(plan&&!plan.retired,'Producto retirado');
 const fixed=plan.category===5;
 if(!fixed&&operating(id).length&&!additional)return primaryOf(id);
 ensure(!accountsFor(id).some(x=>!fixed&&x.p.name===plan.name),'Ya contrató este producto.');
 const a=registerContract(id,{kind:fixed?allDeposits.length-1:plan.category===8?23:plan.category===1?17:0,days,
 balance,physical:+!!currency,currency,minimum:plan.minimum,top:coreMaxHNL(),base:0,tax:0,renew:0,fee:0,free:1,withdraw:0,penalty:1,
 mode:0,rate:plan.rate,ref:2,delta:0,min:0,max:100,every:1,speed:100,limit:100,delay:1,manual:0},additional);
 ensure(a.balance>=plan.open,'Depósito inferior al mínimo del producto.');
 a.p={...plan};a.conditions.name=plan.name;a.payroll=plan.category===8;
 if(a.payroll)a.recurring=holder(id).income;
 if(plan.category===9)a.current=Math.min(plan.top,plan.rate);
 return a;
}
function changeModel(id,index){
 const a=bankAccount(id),p=s.retail.plans[index];
 if(a.client)checkPerson(holder(a.client));
 ensure(!certificate(a)&&p&&!p.retired&&p.category!==5&&a.p.name!==p.name,'Elegí otra categoría operativa vigente.');
 const prior=structuredClone(a.p);
 (a.transitions??=[]).push({day:dayNo(),from:prior.name,to:p.name,contract:structuredClone(a.conditions),prior});
 a.payroll=!!(a.payroll||prior.category===8||a.conditions?.kind===23||p.category===8);

 if(p.category===8&&!a.recurring&&a.client)a.recurring=holder(a.client).income;
 a.p={...p};delete a.levelName;a.current=p.peg?Math.min(p.rate,p.top):p.rate;
 if(a.conditions)Object.assign(a.conditions,{name:p.name,minimum:p.minimum,rate:a.current,mode:0,signedRate:a.current,signedDay:dayNo(),kind:p.category===8?23:p.category===1?17:0});
}
function accountStats(unit=0){
 const rows=[],groups=new Map(),people=new Map(hub().people.map(x=>[x.id,x]));
 const counts=new Map();
 let fixed=0;
 for(const a of s.retail.accounts){
  const cc=a.conditions?.currency||0;
  if(unit&&cc!==unit-1)continue;
  const v=cents(unit? a.balance/hub().money[cc].spot:a.balance);
  if(certificate(a)){fixed+=v;continue}
  const c=people.get(a.client),div=c?divisions[c.division??0]:'Sin verificar',product=a.p.name+(a.levelName?' · '+a.levelName:'');
  const row={a,v,div,product,c};rows.push(row);
  if(c){const set=counts.get(c.id)||[];set.push(a);counts.set(c.id,set)}
  const k=JSON.stringify([product,div]);
  if(!groups.has(k))groups.set(k,{product,div,n:0,total:0,max:0});
  const g=groups.get(k);g.n++;g.total+=v;g.max=Math.max(g.max,v);
 }
 function aggregate(field){
  const items=new Map();
  for(const r of rows){
   const k=r[field],g=items.get(k)||{name:k,n:0,total:0};
   g.n++;g.total+=r.v;items.set(k,g);
  }
  return [...items.values()];
 }
 const products=aggregate('product');
 const leader=(items,k)=>items.reduce((x,y)=>!x||y[k]>x[k]?y:x,null);
 return {rows,groups:[...groups.values()],products,byDivision:aggregate('div'),fixed,total:totalOf(rows,r=>r.v),
  main:[...counts.values()].filter(a=>a.length===1?primaryOf(a[0].client)===a[0]:a.some(x=>x.primary)).length,
  popular:leader(products,'n'),rich:leader(products,'total'),highest:leader(rows,'v')};
}
workflows.findOwner=()=>form('Buscar por ID de cliente',{id:integerField('ID del registro único',hub().people[0]?.id||1,1,1e9)},({id})=>{
 holder(id);return ()=>ownerSheet(id);
},empty('Seleccioná un cliente existente. Si ya tiene una principal, podés cambiar su categoría.')+
 '<div class="row">'+command('Registrar titular','newOwner')+'</div>'+rowsOf('ID|Titular|Selección',hub().people,c=>[c.id,esc(c.name),btn('Seleccionar','ownerSheet('+c.id+')')]));
workflows.openClient=id=>ownerSheet(id);
function ownerSheet(id){
 const c=holder(id),list=operating(id),main=primaryOf(id);
 modal('Ficha #'+id+' · '+esc(c.name),line('División',divisions[c.division||0])+command('Asignar división','division',id)+
 (list.length&&!main?empty('Revisión de cuenta principal'):command(main?'Contratar cuenta adicional':'Elegir producto','model',id,'primary')+command('Contrato personalizado o a plazo','contractDetails',id))+
 rowsOf('Número|Producto|Relación|Saldo|Acciones',accountsFor(id),a=>[masked(a.id),esc(a.p.name),certificate(a)?(main?'Certificado de '+masked(main.id):'Certificado sin principal'):main===a?'Principal':main?'Adicional':'Revisión',L(a.balance),
 command('Controles','controlAccount',a.id)+(certificate(a)?'':command('Cambiar categoría','changeModel',a.id)+command('Progreso','progress',a.id)+(main===a?'':command('Elegir principal','primary',a.id)))])+
 line('Préstamos',loansFor(id).length)+command('Evaluar crédito','flowCredit',id)+command('Solicitar tarjeta','linkedCard',id)+
 rowsOf('Tarjeta|Nivel|Puntos|Acción',s.plastic.accounts.filter(a=>a.client===id),a=>[masked(a.id),esc(a.rank||s.plastic.plans[a.plan].tier),a.points,command('Revisar nivel','cardProgress',a.id)])+
 rowsOf('Día|Desde|Hacia',list.flatMap(a=>a.transitions||[]),t=>[when(t.day),esc(t.from),esc(t.to)])+rowsOf('Contrato|Saldo|Cuotas restantes',loansFor(id),x=>['CR-'+x.folio,L(x.amount),x.term]));
}
workflows.primary=id=>confirmValley('Elegir cuenta principal',()=>choosePrimary(id),'No se modifican saldos ni contratos.');
workflows.division=id=>form('Responsable y división',{division:choice('División',divisions,holder(id).division||0),manager:inputText('Gestor',holder(id).manager||s.ceo)},p=>{Object.assign(holder(id),p)});
workflows.model=id=>{
 const more=!!primaryOf(id),plans=s.retail.plans.filter(p=>!p.retired);
 form('Seleccionar producto',{product:choice('Catálogo',plans.map(p=>p.name+' · mínimo '+L(p.open))),balance:amountField('Depósito en moneda elegida',10000,.01),currency:choice('Moneda',['HNL','USD']),days:integerField('Días si es plazo fijo',90,1,3650),flow:amountField('Aporte mensual programado o remesa en USD',0)},p=>{
  const a=modelAccount(id,s.retail.plans.indexOf(plans[p.product]),p.balance,more,p.currency,p.days);
  if([4,7].includes(a.p.category))a.recurring=p.flow;
  return ()=>ownerSheet(id);
 });
};
workflows.changeModel=id=>{
 const a=bankAccount(id),plans=s.retail.plans.filter(p=>!p.retired&&p.category!==5&&p.name!==a.p.name);
 form('Aceptar cambio de categoría',{product:choice('Nuevo contrato',plans.map(p=>p.name+' · '+pct(p.rate)+' · mínimo '+L(p.minimum)))},p=>{
 changeModel(id,s.retail.plans.indexOf(plans[p.product]));return ()=>ownerSheet(a.client);
 },empty('Se conservan número, saldo, antigüedad, movimientos y beneficios de planilla. La tarjeta se revisa por separado.'));
};
workflows.combine=id=>{
 const a=holder(id),others=hub().people.filter(x=>x!==a&&a.taxNumber&&x.taxNumber&&identityKey(a)===identityKey(x));
 form('Verificar fichas',{other:choice('Integrar en #'+id,others.map(x=>'#'+x.id+' '+x.name))},p=>combineFiles(id,others[p.other].id),empty('Se conserva una copia íntegra de la ficha anterior. Solo se admite identidad documentada y vigente.'));
};
function unifiedAccounts(){
 const v=bankView,all=accountStats(),a=v.unit?accountStats(v.unit):all;
 const change=(k,label,opts)=>select(label,'view'+k,opts,v[k]).replace('<select ','<select onchange="bankView.'+k+'=this.selectedIndex;bankView.filter=null;render()" ');
 const tabs=['Resumen','Catálogo y operaciones','Disponibilidad y plazos','Historial'];
 const header=panel('Captación del banco','<div class="row">'+command('Abrir cuenta','findOwner',0,'primary')+btn('Agregar producto','accountEditor('+s.retail.plans.length+')')+link('Registro de clientes',29)+'</div>'+
 group([line('Principales abiertas',all.main),line('Cuentas operativas',all.rows.length),line('Clientes registrados',hub().people.length)],'trio')+
 line('Cuentas registradas · saldo operativo',L(all.total/100))+line('Certificados separados',L(all.fixed/100))+line('Subtotal de contratos registrados',L((all.total+all.fixed)/100))+line('Captación simulada sin titulares',L(sum(s.dep)))+line('Depósitos totales',L(totalDeposits()))+
 empty('Equivalente HNL · 1 USD = '+L(s.fx)+' · '+when(dayNo()))+
 '<div class="row">'+tabs.map((t,i)=>btn(t,'bankView.tab='+i+';render()',v.tab===i?'primary':'')).join('')+'</div>');
 if(v.tab===1)return header+catalog();
 if(v.tab===2)return header+controlPanel()+panel('Certificados',rowsOf('Cuenta|Vencimiento|Tasa|Saldo',hub().terms,t=>[masked(t.account),when(t.until),pct(bankAccount(t.account).current),L(bankAccount(t.account).balance)]));
 if(v.tab===3)return header+panel('Cuentas cerradas',rowsOf('Número|Titular|Categoría|Fecha|Saldo al cierre',hub().closedAccounts||[],x=>[masked(x.id),esc(x.holder),esc(x.p.name),when(x.closed),L(x.balance)]));
 const bars=v.group?a.byDivision:a.products,k=v.metric?'total':'n',max=Math.max(1,...bars.map(x=>x[k]));
 const unit=v.unit?currencyList()[v.unit-1]:'HNL',money=x=>unit+' '+num(x/100,2);
 const visible=x=>v.filter===null||x[v.group?'div':'product']===bars[v.filter]?.name;
 if(v.filter!==null&&!bars[v.filter])v.filter=null;
 const rows=a.rows.filter(visible);
 const identities=new Map(),names=new Map();
 for(const c of hub().people){
  const name=c.name.trim().toLowerCase();names.set(name,(names.get(name)||0)+1);
  if(c.taxNumber)identities.set(identityKey(c),(identities.get(identityKey(c))||0)+1);
 }
 const repeated=hub().people.filter(c=>names.get(c.name.trim().toLowerCase())>1||c.taxNumber&&identities.get(identityKey(c))>1);
 const review=hub().people.filter(c=>operating(c.id).length>1&&!primaryOf(c.id));
 return header+(review.length?panel('Revisión de cuenta principal',review.map(c=>btn('#'+c.id+' '+esc(c.name),'ownerSheet('+c.id+')')).join('')):'')+
 (repeated.length?panel('Revisión de identidad',repeated.map(c=>line('#'+c.id,esc(c.name))+ (c.taxNumber&&identities.get(identityKey(c))>1?command('Unificar fichas verificadas','combine',c.id):empty('Coincidencia de nombre. Conservar por separado.'))).join('')):'')+
 panel('Distribución de cuentas',group([change('unit','Moneda',['Equivalente HNL',...currencyList()]),change('group','Agrupar',['Producto','División']),change('metric','Medida',['Cantidad de cuentas','Saldo'])],'trio')+
 group([card('Producto con más cuentas',a.popular?esc(a.popular.name)+' · '+a.popular.n:'—'),card('Producto con mayor saldo acumulado',a.rich?esc(a.rich.name)+' · '+money(a.rich.total):'—'),card('Cuenta individual con mayor saldo',a.highest?masked(a.highest.a.id)+' · '+esc(a.highest.product)+' · '+money(a.highest.v):'—')],'trio')+
 bars.map((b,i)=>'<button class="depositBar" onclick="bankView.filter='+i+';render()"><span>'+esc(b.name)+'</span><span style="background:#91bdba44"><i style="display:block;background:#168875;height:14px;width:'+100*b[k]/max+'%"></i></span><strong>'+(v.metric?money(b.total):b.n)+'</strong></button>').join('')+
 line('Subtotal filtrado · '+rows.length+' de '+a.rows.length,money(totalOf(rows,x=>x.v)))+btn('Quitar filtro','bankView.filter=null;render()')+
 rowsOf('Producto/categoría|División|Número de cuentas|% de cuentas|Saldo total|Saldo promedio|Saldo individual más alto',a.groups.filter(visible),g=>[esc(g.product),g.div,g.n,pct(100*g.n/a.rows.length),money(g.total),money(g.total/g.n),money(g.max)]))+
 panel('Detalle de cuentas',rowsOf('Número|Cliente|Producto|División|Saldo|Gestión',rows,r=>[masked(r.a.id),esc(r.a.holder),esc(r.product),r.div,money(r.v),r.c?btn('Ficha #'+r.c.id,'ownerSheet('+r.c.id+')'):empty('Revisión de identidad')]));
}
