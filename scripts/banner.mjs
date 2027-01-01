// Generates banner.svg + banner-dark.svg from your real GitHub contribution calendar.
// Run by .github/workflows/banner.yml (daily). Options via env: MODE=sweep|pulse|static, DUR=seconds
import { writeFileSync } from 'node:fs';

const USER = process.env.GH_USER || 'huongnnguyen';
const MODE = process.env.MODE || 'sweep';
const DUR = Number(process.env.DUR || 6);
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: `{ user(login:"${USER}") { contributionsCollection { contributionCalendar {
    totalContributions weeks { contributionDays { contributionLevel weekday } } } } } }` })
});
const cal = (await res.json()).data.user.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.map(w => w.contributionDays.map(d => ({ level: LEVEL[d.contributionLevel], weekday: d.weekday })));

export function buildSvg(weeks, { dark = false, mode = 'sweep', dur = 6, total } = {}) {
  const P = dark
    ? { bg: '#1c201b', t: '#ecebe4', s: '#9a9886', sun: '#f5c26b', g: ['#2a3027', '#0e4429', '#006d32', '#26a641', '#39d353'] }
    : { bg: '#fbf7ef', t: '#3b3a33', s: '#8a8574', sun: '#f5c26b', g: ['#efe6d6', '#9be9a8', '#40c463', '#30a14e', '#216e39'] };
  const cell = 11, gap = 3, W = 840, gw = weeks.length * (cell + gap) - gap, x0 = (W - gw) / 2, y0 = 128;
  const f = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  let cells = '';
  weeks.forEach((wk, c) => wk.forEach(d => {
    const fill = P.g[d.level], x = x0 + c * (cell + gap), y = y0 + d.weekday * (cell + gap);
    let anim = '';
    if (d.level && mode === 'sweep') {
      const begin = (c * (dur * 0.5 / weeks.length) + d.weekday * 0.03).toFixed(2);
      anim = `<animate attributeName="fill" values="${P.g[0]};${fill};${fill};${P.g[0]}" keyTimes="0;0.12;0.8;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
    } else if (d.level && mode === 'pulse') {
      const begin = (((c * 7 + d.weekday) * 37) % 100 / 100 * dur).toFixed(2);
      anim = `<animate attributeName="opacity" values="1;0.45;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
    }
    cells += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${d.level && mode === 'sweep' ? P.g[0] : fill}">${anim}</rect>`;
  }));
  const sub = total != null ? `${total} contributions in the last year` : 'portfolio · huongnnguyen.github.io';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 250" width="${W}" height="250">
<rect width="${W}" height="250" rx="16" fill="${P.bg}"/>
<circle cx="770" cy="50" r="14" fill="${P.sun}">${mode === 'static' ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="3s" repeatCount="indefinite"/>'}</circle>
<text x="${W / 2}" y="68" text-anchor="middle" fill="${P.t}" font-family="${f}" font-size="36" font-weight="700">Hello! I'm Huong</text>
<text x="${W / 2}" y="100" text-anchor="middle" fill="${P.s}" font-family="${f}" font-size="15">${sub}</text>
${cells}
</svg>`;
}

function buildCard({ dark = false, kind = 'corral' } = {}) {
  const P = dark
    ? { bg: '#1c201b', bd: '#2f362c', t: '#ecebe4', s: '#a9a796', tag: '#2a3027', tagT: '#9be9a8', fence: '#6b5a44', g: '#26a641', g2: '#006d32', g3: '#0e4429' }
    : { bg: '#fbf7ef', bd: '#eadfca', t: '#3b3a33', s: '#6f6a5a', tag: '#e9f5e1', tagT: '#2f7a3d', fence: '#c9a77c', g: '#40c463', g2: '#9be9a8', g3: '#d8efcf' };
  const f = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
  const C = kind === 'corral'
    ? { name: 'corral', w: 106, l1: 'A tiny container runtime, built from scratch.', l2: "There's an escape room inside. Can you break out?", corner: '→' }
    : { name: 'PintOS', w: 106, l1: 'Unix-like OS subsystems with scheduling, 13+ user', l2: 'syscalls, virtual memory, and a multi-level,', l3: 'multi-threaded file system. Built in a team of 3.', corner: 'private' };
  let art = '';
  if (kind === 'corral') {
    for (let i = 0; i < 9; i++) art += `<rect x="${600 + i * 22}" y="92" width="8" height="40" rx="2" fill="${P.fence}"/>`;
    art += `<rect x="596" y="102" width="192" height="6" rx="2" fill="${P.fence}"/><rect x="596" y="118" width="192" height="6" rx="2" fill="${P.fence}"/>`;
    const sprout = (x) => `<path d="M${x} 132 v-10 M${x} 124 q-7 -2 -8 -9 q7 1 8 9 M${x} 124 q7 -2 8 -9 q-7 1 -8 9" stroke="${P.g}" stroke-width="2" fill="${P.g}" stroke-linecap="round"/>`;
    art += sprout(700) + sprout(740);
  } else {
    art += `<rect x="580" y="78" width="224" height="62" rx="8" fill="none" stroke="${P.bd}" stroke-width="2"/>`;
    art += `<circle cx="594" cy="90" r="3" fill="${P.bd}"/><circle cx="604" cy="90" r="3" fill="${P.bd}"/><circle cx="614" cy="90" r="3" fill="${P.bd}"/>`;
    art += `<text x="592" y="112" fill="${P.s}" font-family="${f}" font-size="11">$ make check</text>`;
    art += `<text x="592" y="129" fill="${P.tagT}" font-family="${f}" font-size="11" font-weight="700">All tests passed.</text>`;
  }
  const tagX = 36 + C.w;
  const corner = C.corner === '→'
    ? `<text x="804" y="58" text-anchor="end" fill="${P.s}" font-family="${f}" font-size="20">→</text>`
    : `<rect x="726" y="38" width="78" height="24" rx="12" fill="none" stroke="${P.bd}" stroke-width="2"/><text x="765" y="55" text-anchor="middle" fill="${P.s}" font-family="${f}" font-size="12">private</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 160" width="840" height="160">
<rect x="1" y="1" width="838" height="158" rx="16" fill="${P.bg}" stroke="${P.bd}" stroke-width="2"/>
<text x="36" y="58" fill="${P.t}" font-family="${f}" font-size="26" font-weight="700">${C.name}</text>
<rect x="${tagX}" y="38" width="30" height="24" rx="12" fill="${P.tag}"/><text x="${tagX + 15}" y="55" text-anchor="middle" fill="${P.tagT}" font-family="${f}" font-size="13" font-weight="700">C</text>
${C.l3 ? `<text x="36" y="88" fill="${P.s}" font-family="${f}" font-size="15">${C.l1}</text><text x="36" y="110" fill="${P.s}" font-family="${f}" font-size="15">${C.l2}</text><text x="36" y="132" fill="${P.s}" font-family="${f}" font-size="15">${C.l3}</text>` : `<text x="36" y="94" fill="${P.s}" font-family="${f}" font-size="15">${C.l1}</text><text x="36" y="118" fill="${P.s}" font-family="${f}" font-size="15">${C.l2}</text>`}
${art}${corner}
</svg>`;
}

writeFileSync('corral.svg', buildCard());
writeFileSync('corral-dark.svg', buildCard({ dark: true }));
writeFileSync('pintos.svg', buildCard({ kind: 'pintos' }));
writeFileSync('pintos-dark.svg', buildCard({ dark: true, kind: 'pintos' }));
writeFileSync('banner.svg', buildSvg(weeks, { mode: MODE, dur: DUR, total: cal.totalContributions }));
writeFileSync('banner-dark.svg', buildSvg(weeks, { dark: true, mode: MODE, dur: DUR, total: cal.totalContributions }));
console.log(`banner updated · ${cal.totalContributions} contributions`);
