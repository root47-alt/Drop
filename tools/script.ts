// Prints a content file as a readable script: node tools/script.ts <night0 … night7 | endings | evenings | insomnia | dares | truths | relight | habits> [en|es]
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [f, l = 'en'] = process.argv.slice(2), root = resolve(import.meta.dirname, '..'); const m = await import(pathToFileURL(`${root}/src/content/${f}.ts`).href);
const T = (x: any) => (x && typeof x === 'object' && 'en' in x ? x[l] : undefined); const out: string[] = [];
const small = (o: any): string => { if (o == null) return ''; if (typeof o !== 'object') return String(o); if (T(o) !== undefined) return `“${T(o)}”`; if (Array.isArray(o)) return `[${o.map(small).join(',')}]`; return Object.entries(o).map(([k, v]) => `${k}:${small(v)}`).join(' '); };
const isT = (x: any) => T(x) !== undefined;
const beat = (b: any, ind: string) => { if (b == null) return; const { say, write, tell, paper, ask, then, else: el, pose, ...rest } = b; const p = pose ? ` {${small(pose)}}` : '', r = Object.keys(rest).length ? ` <${small(rest)}>` : '';
  for (const [k, v] of Object.entries({ SAY: say, write, tell, paper })) if (v) out.push(`${ind}${k} ${T(v) ?? small(v)}${p}${r}`); if (!say && !write && !tell && !paper && !ask) out.push(`${ind}·${p}${r}`);
  if (ask) for (const c of ask) { const { t, then: th, ...o } = c; out.push(`${ind}  > ${T(t)}${Object.keys(o).length ? ` <${small(o)}>` : ''}`); (th ?? []).forEach((x: any) => beat(x, ind + '      ')); }
  if (then) then.forEach((x: any) => beat(x, ind + '  ? ')); if (el) el.forEach((x: any) => beat(x, ind + '  : ')); };
const any = (o: any, name: string, ind: string) => { if (o == null) { out.push(`${ind}${name}: -`); return; } if (isT(o)) { out.push(`${ind}${name}: ${T(o)}`); return; } if (typeof o !== 'object') { out.push(`${ind}${name}: ${o}`); return; }
  if (Array.isArray(o)) { if (o.length && o.every((x) => x && typeof x === 'object' && !isT(x) && ['say', 'write', 'tell', 'paper', 'ask', 'fx', 'pose', 'if', 'cut', 'wait', 'then'].some((k) => k in x))) { out.push(`${ind}${name}:`); o.forEach((b) => beat(b, ind + '  ')); return; } out.push(`${ind}${name}:`); o.forEach((x, i) => any(x, String(i), ind + '  ')); return; }
  const flat = small(o); if (flat.length < 230) { out.push(`${ind}${name}: ${flat}`); return; } out.push(`${ind}${name}:`); for (const [k, v] of Object.entries(o)) any(v, k, ind + '  '); };
for (const [k, v] of Object.entries(m)) if (typeof v !== 'function') any(v, k, ''); console.log(out.join('\n'));
