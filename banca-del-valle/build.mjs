import { readFileSync, writeFileSync } from 'node:fs';
const read = f => readFileSync(new URL('./src/'+f,import.meta.url),'utf8');
const modules=['core','platform','economy','clients','credit','treasury','operations','enterprise','reports','control','desks','mandates','studio','audit','expert','expertUI','accounts','market','dios','app'];
const code=modules.map(name=>'// '+name+'\n'+read(name+'.js')).join('\n');
new Function(code);
const html=read('layout.html').replace('/* MOTOR */',()=>code);
const out=new URL('index.html',import.meta.url);
if(process.argv.includes('--check')){
 if(readFileSync(out,'utf8')!==html)throw Error('Regenerá el HTML con node build.mjs');
}else writeFileSync(out,html);
