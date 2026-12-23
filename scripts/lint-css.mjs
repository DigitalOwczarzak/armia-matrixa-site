// Wypisuje klasy użyte w komponentach, których nie ma w arkuszach stylów.
import { readFileSync, readdirSync, statSync } from 'node:fs';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = d + '/' + f; return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk('src');
const css = files.filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
const defs = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
const miss = {};
for (const f of files.filter((x) => x.endsWith('.tsx'))) {
  const t = readFileSync(f, 'utf8');
  for (const m of t.matchAll(/className=(?:"([^"]+)"|\{([^\n]*?)\}[\s>])/g)) {
    const lits = m[1] ? [m[1]] : [...m[2].matchAll(/'([^']*)'|`([^`]*)`/g)].map((x) => (x[1] ?? x[2]).replace(/\$\{[^}]*\}/g, ' '));
    for (const c of lits.join(' ').split(/\s+/)) if (/^[a-z][\w-]*[a-z0-9]$/i.test(c) && !defs.has(c)) (miss[c] ??= new Set()).add(f.split('/').pop());
  }
}
for (const [c, s] of Object.entries(miss)) console.log(c, [...s].join(','));
