// Ejecución local de la misma batería con captura de entradas, comprobaciones y comprobantes.
import {readFileSync,writeFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
const path=resolve(process.argv[2]||'evidencia.jsonl');
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const file=readFileSync('tests/bancaDelValle.test.ts','utf8')
 .replace("import test from","import runTest from").replace("import assert from","import check from")
 .replace("../banca-del-valle/index.html","../../banca-del-valle/index.html")
 .replaceAll("'./fixtures/","'../fixtures/")
 .replace("function game(saved:",`import {appendFileSync} from 'node:fs';
let inputs=[],checks=[],games=[];
function compact(value){
 if(typeof value==='function')return value.toString();
 if(value===undefined)return 'undefined';
 if(value instanceof RegExp)return value.toString();
 const txt=JSON.stringify(value);
 return txt.length>500?txt.slice(0,500)+'…':value;
}
const assert=new Proxy(check,{get(t,k){
 const f=t[k];return (...args)=>{
  const item={tipo:k,observado:compact(args[0]),esperado:k==='ok'?true:compact(args[1])};
  if(k==='throws'){item.esperado=args[1]?String(args[1]):'excepción';item.entrada=item.observado}
  const v=f(...args);
  if(k==='throws')item.observado='excepción comprobada';
  checks.push(item);return v;
 };
}});
function test(name,fn){runTest(name,()=>{
 inputs=[];checks=[];games=[];
 let result='FALLO';
 try{fn();result='PASA'}finally{
 const books=games.map(get=>{const b=get();return {ultimo:b?.seq,asientos:b?.rows.slice(0,30).map(x=>[x.id,x.label,x.ref])}});
 appendFileSync(process.env.VALLE_RESULTS,JSON.stringify({commit:process.env.VALLE_COMMIT,caso:name,resultado:result,entradas:inputs,comprobaciones:checks,diariosFinales:books})+'\\n');
 }
})}
function game(saved:`)
 .replace("const run = (code: string) => runInContext(code, ctx);","const run=(code:string)=>{if(code!==script&&inputs.at(-1)!==code)inputs.push(code);return runInContext(code,ctx)};")
 .replace("  run(script);","  run(script);games.push(()=>runInContext('s.book',ctx));");
const dir=mkdtempSync('tests/.valle-'),source=dir+'/evidence.ts';
writeFileSync(source,file);writeFileSync(path,'');
try{
 execFileSync(process.execPath,['--import','tsx','--test',source],{env:{...process.env,VALLE_RESULTS:path,VALLE_COMMIT:commit},stdio:'inherit'});
}finally{unlinkSync(source);rmdirSync(dir)}
