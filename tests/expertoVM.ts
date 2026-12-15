import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const html = readFileSync(new URL('../banca-del-valle/index.html', import.meta.url), 'utf8');


// Ejecutar el mismo script y la misma ruta de guardado que la página portátil.
export function game(saved: string | null = null, source=html) {
  const script = source.split('<script>')[1].split('</script>')[0];
  const element = { close() {}, setAttribute() {} };
  const ctx = createContext({
    document: {
      getElementById: (id: string) => id === 'messages' ? null : element,
      querySelectorAll: () => [], querySelector: () => element, addEventListener() {}
    },
    localStorage: { getItem: () => saved, setItem: (_: string, v: string) => { saved = v; } },
    setInterval() {}, clearInterval() {}, setTimeout() {}, clearTimeout() {}, confirm: () => true, structuredClone
  });
  const run = (code: string) => runInContext(code, ctx);
  run('Math.random=()=>0.32');
  run(script);
  return {run, state: run('s'), snapshot: () => { run('save()'); return saved!; }};
}
