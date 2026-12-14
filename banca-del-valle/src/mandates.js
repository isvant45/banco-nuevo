// Evaluación pura. La aprobación y la liquidación se registran por separado.
const policyModes=['Manual','Asistido','Automático'];
const triggers=['Al recibir','Día hábil','Al cierre','Ejecución manual'];
const officials=[...catalogues.levels.slice(1,11),'Dirección'];
const policyBase=()=>({mode:0,trigger:0,hour:9,start:dayNo(),end:999999,daily:1000000,currency:0,escalate:11,priority:1,wait:0,documents:1});
function activePolicy(x,today=dayNo()){
 return x.active&&x.schema===2&&today>=x.start&&today<=x.end;
}
function overlaps(x,p){
 return x.kind===p.kind&&(!x.segment||!p.segment||x.segment===p.segment)&&x.currency===p.currency&&
 p.start<=x.end&&p.end>=x.start&&p.min<=x.max&&p.max>=x.min&&p.low<=x.high&&p.high>=x.low;
}
function validateMandate(p,skip=0){
 ensure(['kind','segment','level','action','min','max','low','high','term','dti','ltv','exposure','risk','returnMin',...Object.keys(policyBase())].every(k=>Number.isFinite(p[k])),'No evaluable · faltan datos de la política.');
 ensure(catalogues.loans[p.kind]&&!isEducation(p.kind)&&policyModes[p.mode]&&triggers[p.trigger]&&catalogues.levels[p.level]&&catalogues.actions[p.action]&&officials[p.escalate-1]&&hub().money[p.currency],'Producto, moneda o autoridad incompatible.');
 ensure(p.mode===2||p.level>0,'Manual y asistido requieren un responsable humano.');
 ensure(p.start<=p.end&&p.low<=p.high&&p.min<=p.max&&p.low>=0&&p.high<=100&&p.min>=0&&p.daily>=0&&p.hour>=0&&p.hour<24,'Intervalo inválido.');
 const other=hub().policies.find(x=>x.active&&x.schema===2&&x.id!==skip&&overlaps(x,p));
 ensure(!other,'Conflicto con la política #'+other?.id+' · se superponen vigencia, puntaje e importe.');
}
function publishMandate(data,previous=0,draft=false){
 const old=previous?byId(hub().policies,previous):null;
 const root=old?.root||previous;
 if(!draft)validateMandate(data,previous);
 const version=root?1+Math.max(...hub().policies.filter(x=>(x.root||x.id)===root).map(x=>x.version||1)):1;
 const id=idNext(),p={...data,id,root:root||id,version,schema:2,active:!draft,draft,previous};
 if(old&&!draft){old.active=false;old.replaced=id}
 hub().policies.push(p);return p;
}
function registerRule(p){
 const {id,root,version,active,previous,...data}=p;
 return publishMandate({...policyBase(),mode:2,documents:0,...data});
}
const policyUsage=(x,day=dayNo())=>totalOf(hub().queue,q=>q.chargedDay===day&&q.chargedRoot===(x.root||x.id)?cents(q.amount):0);
function assess(c,q,r,candidates=hub().policies){
 const metrics={score:r.score,dti:100*(r.due+payment(q.amount,q.rate,q.term-q.grace))/(c.income+c.other),
 coverage:100*q.pledge/q.amount,exposure:r.ead+q.amount,pd:r.pd*100,raroc:r.raroc*100};
 const fail=why=>({why,metrics});
 if(![c.income,c.other,q.amount,q.term,q.rate,q.grace,q.pledge,...Object.values(metrics)].every(Number.isFinite))return fail('No evaluable · datos incompletos');
 const scope=candidates.filter(x=>activePolicy(x)&&x.kind===q.kind&&(!x.segment||x.segment===c.segment+1)&&x.currency===q.currency&&
 cents(x.min)<=cents(q.amount)&&cents(q.amount)<=cents(x.max)&&r.score>=x.low&&r.score<=x.high).sort((a,b)=>a.priority-b.priority||a.id-b.id);
 if(scope.length!==1)return fail(scope.length?'Conflicto entre facultades':'Sin facultad para importe, moneda, segmento o puntaje');
 const x=scope[0],blocked=[];
 if(q.term>x.term)blocked.push('plazo');
 if(metrics.dti>x.dti)blocked.push('endeudamiento');
 if(metrics.coverage<x.ltv)blocked.push('cobertura');
 if(metrics.exposure>x.exposure)blocked.push('exposición');
 if(metrics.pd>x.risk)blocked.push('PD');
 if(metrics.raroc<x.returnMin)blocked.push('RAROC');
 if(x.documents&&!q.documents)blocked.push('documentación pendiente');
 if(!q.chargedRoot&&policyUsage(x)+cents(q.amount)>cents(x.daily))blocked.push('cupo diario');
 try{checkPerson(c);assertCoreLimit(q.amount);checkTerms(q,c,r,q.offer||currentOffer(q.kind))}catch(e){blocked.push(e.message)}
 return {match:x,metrics,why:blocked.join(' · ')};
}
function currentOffer(kind){
 const current=(hub().offers||[]).filter(x=>x.kind===kind&&x.start<=dayNo()).sort((a,b)=>b.start-a.start||b.id-a.id)[0];
 return {...loanOfferDefaults,...(current||hub().settings['offer'+kind])};
}
function creditTrace(q,text,actor='Motor'){
 (q.events??=[]).push({day:dayNo(),hour:s.desk.hour,text,actor,policy:q.rule,seq:s.book.seq});
 q.reason=text;coreRoleRecord(0,q.state,actor+' · '+text,'Exp. '+q.id);
}
function chargeMandate(q,x){
 ensure(activePolicy(x),'Política pausada o vencida.');
 ensure(!q.chargedRoot&&policyUsage(x)+cents(q.amount)<=cents(x.daily),'Límite diario agotado.');
 q.chargedDay=dayNo();q.chargedRoot=x.root;q.rule=x.id;q.policyVersion=x.version;
}
function evaluateDeskCredit(q,risk,event=3,hour=s.desk.hour){
 if(q.state!=='Pendiente'||hub().paused)return false;
 const c=holder(q.client),r=risk||rating(c,q.kind,q.amount,q.pledge,q.rate,q.term);
 const {match:x,why,metrics}=assess(c,q,r);
 const prev=hub().policies.find(p=>p.id===q.rule);
 if(!x&&prev&&!activePolicy(prev)){
  if(q.reason!=='Facultad pausada o vencida')creditTrace(q,'Facultad pausada o vencida');
  return false;
 }
 if(event!==3&&event!==0&&x?.trigger!==event)return false;
 if(event===1&&(workingDay(dayNo())!==dayNo()||hour<x.hour))return false;
 const waiting=x&&event!==3&&event!==x.trigger;
 const key=[x?.id||0,q.id,event,dayNo(),q.documents||0].join('/');
 if(q.evaluations?.[key])return false;
 if(!waiting&&q.lastReview!==undefined&&dayNo()-q.lastReview<(x?.wait||0))return false;
 (q.evaluations??={})[key]=true;
 if(!waiting)q.lastReview=dayNo();
 Object.assign(q,{metrics,score:r.score,rule:x?.id||0,level:x?.level??11,action:x?.action??10});
 delete q.proposal;
 if(x?.action===4)q.proposal={amount:round2(q.amount*.8)};
 if(x?.action===5)q.proposal={term:Math.min(360,q.term+12)};
 if(x?.action===6)q.proposal={rate:Math.min(45,q.rate+1)};
 let text=why?'Pendiente de '+(officials[x?.escalate-1]||'Dirección')+' · '+why:
 waiting?'En agenda · '+triggers[x.trigger]:x.mode===0?'Decisión manual · '+officials[x.level-1]:
 'Recomendación · '+catalogues.actions[x.action]+' · '+catalogues.levels[x.level];
 if(!why&&!waiting&&x.mode===2&&x.level<8&&x.action<2){
  if(x.action===1){q.state='Rechazada';text='Rechazada por motor según política #'+x.id}
  else{
   chargeMandate(q,x);sanction(q);q.approver='Motor · #'+x.id;
   text='Aprobada por motor según política #'+x.id+' v'+x.version;
   if(!q.deferred){
    let ready=true;
    try{checkDisbursement(q)}catch(e){ready=false;text+=' · '+e.message}
    if(ready){decideLoan(q,true);text+=' · Liquidada'}
   }
  }
 }
 if(text!==q.coreReview){q.coreReview=text;creditTrace(q,text)}
 return true;
}
function humanDecision(q,approve,actor,document,reason=''){
 ensure(q.state==='Pendiente','Ya resuelta.');
 const x=hub().policies.find(p=>p.id===q.rule);
 if(x)ensure(activePolicy(x)&&!hub().paused,'Política pausada o vencida. Reasigná el expediente.');
 const c=holder(q.client),r=rating(c,q.kind,q.amount,q.pledge,q.rate,q.term);
 const result=assess(c,{...q,documents:document},r);
 ensure(result.match===x,'La política cambió. Volvé a evaluar.');
 ensure(!result.why?.startsWith('No evaluable')&&!result.why?.startsWith('Conflicto'),'No evaluable o conflicto de políticas.');
 const expected=x?(approve&&x.action===1?11:result.why||!x.level?x.escalate:x.level):11;
 ensure(actor===expected&&officials[actor-1]&&officials[actor-1]!==q.maker,'Sin permisos para resolver este expediente.');
 if(approve){
  ensure(document,'Verificá la documentación y las garantías.');
  checkPerson(c);checkTerms(q,c,r,q.offer);assertCoreLimit(q.amount);
  if(x){
   ensure(!result.why,'Control pendiente · '+result.why);
   if(x.action===1)ensure(actor===11&&reason.trim().length>=8,'La excepción exige justificación de Dirección.');
   chargeMandate(q,x);
  }
  q.documents=1;sanction(q);q.approver=officials[actor-1];
 }else q.state='Rechazada';
 creditTrace(q,(approve?'Autorizada por ':'Rechazada por ')+officials[actor-1]+(reason?' · '+reason:''),officials[actor-1]);
}
function verifyMandate(q){
 const person=holder(q.client);
 if(q.offer)checkTerms(q,person,rating(person,q.kind,q.amount,q.pledge,q.rate,q.term),q.offer);
 if(q.chargedRoot){
  const x=byId(hub().policies,q.rule);
  ensure(activePolicy(x)&&!hub().paused,'Facultad pausada o vencida.');
  const c=holder(q.client),r=rating(c,q.kind,q.amount,q.pledge,q.rate,q.term);
  const a=assess(c,q,r);ensure(a.match===x&&!a.why,'Revisión obligatoria · '+(a.why||'cambio de regla'));
 }
}
function inPreview(fn){
 const state=s,buffer=archiveQueue;
 s=structuredClone(state);archiveQueue=[];
 try{return fn()}finally{s=state;archiveQueue=buffer}
}
function scheduledCredit(hour){
 if(!hub().paused&&hub().policies.some(x=>activePolicy(x)&&x.trigger===1&&x.hour<=hour))runCoreRole(0,dayNo(),1,hour);
}
