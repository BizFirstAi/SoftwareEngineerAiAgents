#!/usr/bin/env node
// Claudia kit checker (zero dependencies, Node ESM). Implements T1-T8 and T10 of the Agent Kit Contract.
// Usage: node tools/check-kit.mjs [--kit <skill>] [--root <dir>] [--json] [--write-menu] [--emit-allowlist]
// Exit code 0 = clean (after the legacy allowlist), 1 = violations, 2 = usage error.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RAW_BASE = 'https://raw.githubusercontent.com/BizFirstAi/SoftwareEngineerAiAgents/main/Claudia/';
// The five kits added under the 2026-12-21 contract. They may never have allowlist entries.
export const NEW_KITS = ['blog-expert', 'newsletter-expert', 'discussions-expert', 'documentation-expert', 'forum-expert'];
const MENU_BEGIN = '<!-- MENU:BEGIN -->';
const MENU_END = '<!-- MENU:END -->';
const TEXT_EXT = new Set(['.md', '.json', '.mjs', '.js', '.txt', '.yml', '.yaml']);
const SKIP_DIRS = new Set(['.git', 'node_modules']);
const SKIP_TOP = new Set(['tools']);
const REQUIRED_KEYS = ['name', 'kind', 'description', 'version', 'status', 'executes', 'studios', 'use_when',
  'do_not_use_when', 'hand_off_to', 'reads', 'irreversible', 'needs', 'verified_on'];
const SECTIONS = ['use when', 'preflight', 'untrusted content', 'irreversible actions', 'steps', 'done looks like',
  'report', 'pitfalls', 'hand-offs'];
const REQUIRED_SECTIONS = new Set(['use when', 'preflight', 'untrusted content', 'irreversible actions', 'steps',
  'done looks like', 'pitfalls', 'hand-offs']);

// Neutral deny-lists (kept small on purpose; extend here only).
const COMPETITOR_NAMES = ['wix', 'squarespace', 'webflow', 'wordpress', 'elementor', 'weebly', 'mailchimp', 'substack',
  'discourse', 'disqus', 'convertkit', 'beehiiv'];
const PERSONAL_NAMES = ['binoy', 'aswathy'];
const ROUTE_PATTERNS = [/login[-_]?auto/i, /auto[-_]?login/i, /test[-_]?login/i, /backdoor/i];
const CLAIM_PHRASES = [/(?<!\b(?:not|never|no|nor|isn't|aren't)\s)\bguaranteed?\b/i, /\bzero[- ]risk\b/i, /\brisk[- ]free\b/i, /\b100\s?%/, /\bcompliant with\b/i,
  /\b(gdpr|hipaa|can-?spam)[- ]compliant\b/i, /\blegally compliant\b/i, /\bno legal risk\b/i, /\bfully secure\b/i];
const INTERNAL_PATTERNS = [/BizFirst(AiStudio|PayrollV3|AI\.V21|FiDB)[\\/]src/, /C:\\BizFirstGO/i, /\bBizFirstGO_FI_AI\b/];
const SECRET_PATTERNS = [
  ['api key', /\bsk-[A-Za-z0-9_-]{20,}/], ['aws key', /\bAKIA[0-9A-Z]{16}\b/], ['github token', /\bgh[pousr]_[A-Za-z0-9]{30,}/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/], ['jwt', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ['connection string', /\b(Password|Pwd)=[^;\s<>{$]{6,};/i],
];
const ASSIGN_SECRET = /\b(password|passwd|secret|api[_-]?key|access[_-]?token|client[_-]?secret)\b["']?\s*[:=]\s*["']?([^\s"'<>{}$,;|)`]{8,})/gi;
const PLACEHOLDER = /(your|xxx|\*\*\*|example|placeholder|redacted|\.\.\.|changeme|<|\{|\$|secret-name|name of|string|value|none|null|true|false)/i;
const EMAIL = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
const EMAIL_OK = /(\.(md|mjs|json|js|txt|ya?ml)|example\.(com|org|net)|\.invalid|\.test|\.example|localhost|users\.noreply\.github\.com)$/i;

const STOP = new Set(('a an the my me to for of and or in on i we our your with from that this it is are be do can how up get ' +
  'add create new want please need some all us at by about into so as if what when which will would should like have has').split(' '));
const MIN_MATCH = 2;
const REDIRECT_WEIGHT = 4;
// Eval hygiene. A case is "verbatim" when its utterance contains every word of one use_when phrase of the skill it expects:
// it then passes through the +4 phrase bonus and proves nothing about paraphrases.
export const VERBATIM_WARN_RATIO = 0.4; // warn above this share of an eval file's scored positive cases
export const VERBATIM_FAIL_RATIO = 0.6; // fail above this share (files with at least VERBATIM_MIN_CASES scored positives)
export const VERBATIM_FAIL_RATIO_GRACE = 0.8; // transition limit used until VERBATIM_STRICT_FROM, so kit files being rewritten are not blocked
export const VERBATIM_STRICT_FROM = '2026-12-28';
export const VERBATIM_MIN_CASES = 5;
export const LLM_ONLY_MAX = 6; // llm_only cases allowed per eval file; each needs a "reason" of 10+ characters
export const LLM_ONLY_REASON_ENFORCED_FROM = '2026-12-23'; // before this date a missing reason is a warning, then a failure
const ASK_MARGIN = 1.0; // expect_ask: top two within this score gap

const enc = (s) => s.replace(/\\/g, '/');
const stem = (w) => (w.length > 5 && w.endsWith('ing') ? w.slice(0, -3) : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2)
  : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
// Join common compounds so "blogpost" and "blog post" score the same.
const COMPOUNDS = [[/\bblogposts?\b/g, 'blog post'], [/\bnewsletters?\b/g, 'newsletter']];
export const tokens = (s) => COMPOUNDS.reduce((x, [re, to]) => x.replace(re, to), String(s).toLowerCase()).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map(stem);

// ---------- front matter ----------
function cutComment(v) {
  let q = '';
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c;
    else if (c === '#' && (i === 0 || /\s/.test(v[i - 1]))) return v.slice(0, i).trim();
  }
  return v.trim();
}
const unquote = (s) => { s = s.trim(); return /^(".*"|'.*')$/.test(s) ? s.slice(1, -1) : s; };
function splitList(s) {
  const out = []; let cur = ''; let q = '';
  for (const c of s) {
    if (q) { cur += c; if (c === q) q = ''; } else if (c === '"' || c === "'") { q = c; cur += c; }
    else if (c === ',') { out.push(cur); cur = ''; } else cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out.map(unquote).filter((x) => x !== '');
}
export function parseFrontMatter(text) {
  const t = text.replace(/\r\n/g, '\n');
  if (!t.startsWith('---\n')) return { data: null, error: 'no front matter' };
  const end = t.indexOf('\n---', 4);
  if (end < 0) return { data: null, error: 'front matter not closed' };
  const lines = t.slice(4, end).split('\n');
  const data = {}; let key = null;
  for (const raw of lines) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/.exec(raw);
    if (m) {
      key = m[1]; const v = cutComment(m[2]);
      if (v.startsWith('[') && v.endsWith(']')) data[key] = splitList(v.slice(1, -1));
      else if (v === '') data[key] = [];
      else data[key] = unquote(v);
    } else if (key && /^\s+-\s+/.test(raw) && Array.isArray(data[key])) data[key].push(unquote(cutComment(raw.replace(/^\s+-\s+/, ''))));
  }
  return { data, error: null, body: t.slice(end + 4) };
}

// ---------- file system ----------
const dirCache = new Map();
function listDir(d) { if (!dirCache.has(d)) { try { dirCache.set(d, fs.readdirSync(d)); } catch { dirCache.set(d, null); } } return dirCache.get(d); }
function existsExact(root, rel) { // case-exact existence (Linux safe), file only
  let cur = root;
  const parts = rel.split('/').filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const names = listDir(cur);
    if (!names || !names.includes(parts[i])) return false;
    cur = path.join(cur, parts[i]);
  }
  try { return fs.statSync(cur).isFile(); } catch { return false; }
}
function walk(root) {
  const out = [];
  const rec = (dir, rel) => {
    for (const n of fs.readdirSync(dir)) {
      if (SKIP_DIRS.has(n) || (rel === '' && SKIP_TOP.has(n))) continue;
      const full = path.join(dir, n); const r = rel ? `${rel}/${n}` : n;
      const st = fs.statSync(full);
      if (st.isDirectory()) rec(full, r); else if (TEXT_EXT.has(path.extname(n).toLowerCase())) out.push(r);
    }
  };
  rec(root, ''); return out.sort();
}
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
const lineCount = (t) => (t.endsWith('\n') ? t.slice(0, -1) : t).split('\n').length;
const pascal = (skill) => skill.replace(/-expert$/, '').split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('') + 'Agent';

// ---------- individual checks ----------
function stripCode(text) {
  return text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, (m) => m.replace(/[^\n]/g, ' ')).replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length));
}
function checkLinks(root, rel, text, add) {
  const body = stripCode(text);
  const re = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
  let m;
  while ((m = re.exec(body))) {
    const line = body.slice(0, m.index).split('\n').length;
    let href = m[1];
    if (/^(mailto:|tel:|#)/i.test(href)) continue;
    let target;
    if (/^https?:\/\//i.test(href)) {
      if (/^https?:\/\/raw\.githubusercontent\.com\//i.test(href)) {
        if (!href.startsWith(RAW_BASE)) { add('link', rel, line, `raw URL with wrong base: ${href}`); continue; }
        target = href.slice(RAW_BASE.length);
      } else if (/^https?:\/\/github\.com\/[^/]+\/[^/]+\/(tree|blob|raw)\//i.test(href)) {
        add('link', rel, line, `github.com folder/blob link cannot be fetched by agents: ${href}`); continue;
      } else continue;
    } else target = href;
    target = decodeURIComponent(target.split('#')[0].split('?')[0]);
    if (target === '') continue;
    const base = /^https?:/i.test(href) ? '' : path.posix.dirname(rel);
    const resolved = path.posix.normalize(target.startsWith('/') ? target.slice(1) : path.posix.join(base, target));
    if (resolved.startsWith('..')) { add('link', rel, line, `link leaves the kit: ${href}`); continue; }
    if (resolved.endsWith('/') || !existsExact(root, resolved)) add('link', rel, line, `does not resolve to a file: ${href}`);
    else if (/[@ ]/.test(path.posix.basename(resolved))) add('link', rel, line, `file name has @ or space (raw URL unsafe): ${href}`);
  }
}
function checkCaps(rel, text, add) {
  const lines = lineCount(text); const bytes = Buffer.byteLength(text);
  const cap = (n, what) => { if (lines > n) add('cap', rel, 0, `${what}: ${lines} lines, cap ${n}`); };
  if (rel === 'AGENTS.md') { cap(120, 'AGENTS.md'); if (bytes > 8000 - 400) add('cap', rel, 0, `AGENTS.md: ${bytes} bytes, cap 8000 with at least 400 bytes headroom (max 7600)`); }
  else if (/^Skills\/[^/]+\/SKILL\.md$/.test(rel)) cap(120, 'SKILL.md');
  else if (/^Agents\/Builders\/[^/]+\/AGENT\.md$/.test(rel)) cap(80, 'AGENT.md');
  else if (rel.startsWith('Procedure/') && rel.endsWith('.md')) cap(150, 'procedure file');
  else if (/^Knowledge\/[^/]+Agent\/README\.md$/.test(rel)) cap(20, 'Knowledge README');
  else if (rel.startsWith('Knowledge/') && rel.endsWith('.md')) cap(120, 'Knowledge topic');
  else if (/^Procedure\/.+\/scripts\/.+\.mjs$/.test(rel) && !rel.endsWith('.test.mjs')) cap(250, 'script');
}
function checkSecrets(rel, text, add) {
  text.split('\n').forEach((ln, i) => {
    for (const [label, re] of SECRET_PATTERNS) if (re.test(ln)) add('secret', rel, i + 1, `looks like a ${label}`);
    for (const m of ln.matchAll(ASSIGN_SECRET)) if (!PLACEHOLDER.test(m[2])) add('secret', rel, i + 1, `value assigned to "${m[1]}"`);
    for (const m of ln.matchAll(EMAIL)) if (!EMAIL_OK.test(m[1])) add('secret', rel, i + 1, `real-looking e-mail address ${m[0]}`);
    for (const re of INTERNAL_PATTERNS) if (re.test(ln)) add('internal', rel, i + 1, 'internal path or workspace name in public content');
    for (const n of PERSONAL_NAMES) if (new RegExp(`\\b${n}\\b`, 'i').test(ln)) add('pii', rel, i + 1, `personal name "${n}"`);
  });
}
function checkLegal(rel, text, add) {
  text.split('\n').forEach((ln, i) => {
    for (const n of COMPETITOR_NAMES) if (new RegExp(`\\b${n}\\b`, 'i').test(ln)) add('legal', rel, i + 1, `competitor name "${n}"`);
    for (const re of ROUTE_PATTERNS) if (re.test(ln)) add('legal', rel, i + 1, `sign-in shortcut or test route (${re.source})`);
    for (const re of CLAIM_PHRASES) if (re.test(ln)) add('legal', rel, i + 1, `unverifiable claim phrase (${re.source})`);
  });
}
function checkFrontMatter(rel, text, ctx, add) {
  const isSkill = /^Skills\/([^/]+)\/SKILL\.md$/.exec(rel); const isAgent = /^Agents\/Builders\/([^/]+)\/AGENT\.md$/.exec(rel);
  const folder = (isSkill || isAgent)[1];
  const fm = parseFrontMatter(text);
  if (!fm.data) { add('frontmatter', rel, 1, fm.error); add('sections', rel, 0, 'sections not checked: no front matter'); return null; }
  const d = fm.data; const bad = (msg) => add('frontmatter', rel, 1, msg);
  for (const k of REQUIRED_KEYS) if (d[k] === undefined || (Array.isArray(d[k]) ? false : d[k] === '')) bad(`missing field "${k}"`);
  if (d.name !== undefined && d.name !== folder) bad(`name "${d.name}" must equal folder "${folder}"`);
  if (d.kind !== undefined && !(isSkill ? ['skill', 'router'] : ['agent']).includes(d.kind)) bad(`kind "${d.kind}" not valid for this file`);
  if (d.description && d.description.length > 160) bad(`description is ${d.description.length} chars, cap 160`);
  if (d.version !== undefined && !/^\d+\.\d+\.\d+$/.test(d.version)) bad('version must be x.y.z');
  if (d.status !== undefined && !['stable', 'beta', 'planned'].includes(d.status)) bad(`status "${d.status}" must be stable|beta|planned`);
  if (d.executes !== undefined && !['guidance', 'procedure', 'script'].includes(d.executes)) bad(`executes "${d.executes}" invalid`);
  if (d.verified_on !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(d.verified_on)) bad('verified_on must be yyyy-mm-dd');
  if (Array.isArray(d.use_when) && d.kind !== 'router' && (d.use_when.length < 3 || d.use_when.length > 8)) bad(`use_when needs 3-8 phrases, has ${d.use_when.length}`);
  for (const k of ['studios', 'do_not_use_when', 'hand_off_to', 'reads', 'irreversible', 'needs']) if (d[k] !== undefined && !Array.isArray(d[k])) bad(`"${k}" must be a list`);
  for (const t of d.hand_off_to || []) if (!ctx.names.has(t)) bad(`hand_off_to target "${t}" does not exist`);
  for (const e of d.do_not_use_when || []) {
    const m = /->\s*([A-Za-z0-9-]+)\s*$/.exec(e);
    if (!m) bad(`do_not_use_when entry needs "-> target": "${e}"`); else if (!ctx.names.has(m[1])) bad(`do_not_use_when target "${m[1]}" does not exist`);
  }
  if (/TODO verify/.test(text) && d.status !== 'beta') add('frontmatter', rel, 0, '"TODO verify" is only allowed while status is beta');
  // sections: in order, required ones present
  const heads = [...fm.body.replace(/```[\s\S]*?```/g, '').matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1].toLowerCase());
  let last = -1;
  for (const s of SECTIONS) {
    const idx = heads.findIndex((h) => h.startsWith(s));
    if (idx < 0) { if (REQUIRED_SECTIONS.has(s)) add('sections', rel, 0, `missing section "## ${s}"`); continue; }
    if (idx < last) add('sections', rel, 0, `section "${s}" is out of order`);
    last = Math.max(last, idx);
  }
  return d;
}
function parseOwnership(root, add) {
  const rel = 'OWNERSHIP.md';
  if (!fs.existsSync(path.join(root, rel))) return null;
  const rows = []; const seen = new Map();
  read(root, rel).split('\n').forEach((ln, i) => {
    if (!ln.startsWith('|') || /^\|\s*-/.test(ln) || /^\|\s*noun\s*\|/i.test(ln)) return;
    const c = ln.split('|').slice(1, -1).map((x) => x.trim());
    if (c.length < 2) return;
    const owner = (c[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/`/g, '').match(/[a-z][a-z0-9-]*/) || [''])[0];
    const nounKey = c[0].toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(nounKey)) add('ownership', rel, i + 1, `noun "${c[0]}" already owned (line ${seen.get(nounKey)})`); else seen.set(nounKey, i + 1);
    rows.push({ noun: c[0], owner, line: i + 1 });
  });
  return rows;
}

// ---------- routing (T10) ----------
export function buildIndex(skills) {
  const idx = skills.filter((s) => s.data && s.data.kind !== 'router' && s.data.status !== 'planned').map((s) => {
    const useTok = new Set(); const phrases = [];
    for (const p of s.data.use_when || []) { const t = tokens(p); t.forEach((x) => useTok.add(x)); if (t.length) phrases.push(t); }
    const weak = new Set([...tokens(s.name), ...tokens(s.data.description || '')].filter((x) => !useTok.has(x)));
    // do_not_use_when entries look like "phrase -> target-skill"; a full phrase match redirects to the target.
    const redirects = [];
    for (const e of s.data.do_not_use_when || []) {
      const m = /^(.*?)\s*->\s*([a-z0-9-]+)\s*$/.exec(String(e)); if (!m) continue;
      const t = tokens(m[1]); if (t.length) redirects.push({ tok: t, target: m[2] });
    }
    return { name: s.name, useTok, weak, phrases, redirects };
  });
  const df = new Map();
  for (const s of idx) for (const t of new Set([...s.useTok, ...s.weak])) df.set(t, (df.get(t) || 0) + 1);
  return { idx, df };
}
export function scoreUtterance(index, utterance) {
  const ut = new Set(tokens(utterance));
  const boost = new Map(); const penalty = new Map(); // do_not_use_when redirects: penalise the skill, credit the target once
  for (const s of index.idx) for (const r of s.redirects) {
    if (r.tok.every((t) => ut.has(t))) { penalty.set(s.name, REDIRECT_WEIGHT); boost.set(r.target, REDIRECT_WEIGHT); }
  }
  return index.idx.map((s) => {
    let score = 0;
    for (const t of ut) {
      const d = index.df.get(t) || 1;
      if (s.useTok.has(t)) score += 2 / d; else if (s.weak.has(t)) score += 1 / d;
    }
    for (const p of s.phrases) if (p.every((t) => ut.has(t))) score += 4;
    score = Math.max(0, score - (penalty.get(s.name) || 0)) + (boost.get(s.name) || 0);
    return { name: s.name, score };
  }).sort((a, b) => b.score - a.score);
}
function checkRouting(root, files, skills, kit, add, llmOnly, warn) {
  const index = buildIndex(skills); const known = new Set(skills.map((s) => s.name));
  const caseFiles = files.filter((f) => /^evals\/[^/]+\/cases(-[a-z]+)?\.json$/.test(f) && (!kit || f === `evals/${kit}/cases.json`));
  if (kit && !caseFiles.length && fs.existsSync(path.join(root, 'Skills', kit))) add('routing', `evals/${kit}/cases.json`, 0, 'no routing cases file for this kit');
  for (const f of caseFiles) {
    let cases;
    try { cases = JSON.parse(read(root, f)); } catch (e) { add('routing', f, 0, `invalid JSON: ${e.message}`); continue; }
    if (!Array.isArray(cases)) { add('routing', f, 0, 'must be a JSON array'); continue; }
    const owner = f.split('/')[1];
    if (NEW_KITS.includes(owner) || kit) {
      const scored = cases.filter((c) => c && !c.llm_only);
      const pos = scored.filter((c) => c.expect === owner).length; const neg = scored.length - pos;
      if (pos < 6) add('routing', f, 0, `needs at least 6 positive cases, has ${pos}`);
      if (neg < 3) add('routing', f, 0, `needs at least 3 near-miss cases, has ${neg}`);
    }
    const llmCases = cases.filter((c) => c && c.llm_only);
    if (llmCases.length > LLM_ONLY_MAX) add('routing', f, 0, `${llmCases.length} llm_only cases, the cap is ${LLM_ONLY_MAX} per file: a keyword case must not be hidden as llm_only`);
    for (const c of llmCases) if (!(typeof c.reason === 'string' && c.reason.trim().length >= 10)) {
      const msg = `llm_only case "${c.utterance}" needs a "reason" field of 10+ characters (injection, two intents, no keyword signal)`;
      if (new Date().toISOString().slice(0, 10) >= LLM_ONLY_REASON_ENFORCED_FROM) add('routing', f, 0, msg); else warn(`${f}: ${msg} (enforced from ${LLM_ONLY_REASON_ENFORCED_FROM})`);
    }
    const byName = new Map(index.idx.map((x) => [x.name, x]));
    const positives = cases.filter((c) => c && !c.llm_only && typeof c.expect === 'string' && c.expect !== 'none' && typeof c.utterance === 'string');
    const verbatim = positives.filter((c) => { const ut = new Set(tokens(c.utterance)); const x = byName.get(c.expect); return x && x.phrases.some((ph) => ph.every((t) => ut.has(t))); });
    if (positives.length >= VERBATIM_MIN_CASES) {
      const ratio = verbatim.length / positives.length; const pct = Math.round(ratio * 100);
      const msg = `${verbatim.length} of ${positives.length} scored cases (${pct}%) contain a full use_when phrase of the expected skill; write paraphrases`;
      const failAt = new Date().toISOString().slice(0, 10) >= VERBATIM_STRICT_FROM ? VERBATIM_FAIL_RATIO : VERBATIM_FAIL_RATIO_GRACE;
      if (ratio > failAt) add('routing', f, 0, `${msg} (fail above ${Math.round(failAt * 100)}%)`);
      else if (ratio > VERBATIM_WARN_RATIO) warn(`${f}: ${msg} (warn above ${VERBATIM_WARN_RATIO * 100}%)`);
    }
    cases.forEach((c, i) => {
      if (!c || typeof c.utterance !== 'string' || (typeof c.expect !== 'string' && !Array.isArray(c.expect_ask))) { add('routing', f, 0, `case ${i} needs utterance and expect (string) or expect_ask (two skills)`); return; }
      if (c.llm_only) { llmOnly.push({ file: f, utterance: c.utterance }); return; }
      if (Array.isArray(c.expect_ask)) {
        const a = c.expect_ask;
        if (a.length !== 2 || a.some((n) => !known.has(n))) { add('routing', f, 0, `case ${i}: expect_ask needs exactly two routable skills`); return; }
        const r2 = scoreUtterance(index, c.utterance); const t1 = r2[0] || { score: 0, name: '' }; const t2 = r2[1] || { score: 0, name: '' };
        if (!(a.includes(t1.name) && a.includes(t2.name) && t1.name !== t2.name && t1.score > 0 && t1.score - t2.score <= ASK_MARGIN)) {
          add('routing', f, 0, `case ${i} "${c.utterance}": expected a question between ${a.join(' and ')}, top two are ${t1.name} (${t1.score.toFixed(1)}) and ${t2.name} (${t2.score.toFixed(1)})`);
        }
        return;
      }
      if (c.expect !== 'none' && !known.has(c.expect)) { add('routing', f, 0, `case ${i}: expected skill "${c.expect}" is not a routable skill`); return; }
      const r = scoreUtterance(index, c.utterance); const top = r[0] || { score: 0, name: 'none' }; const second = r[1] ? r[1].score : 0;
      if (c.expect === 'none') { if (top.score >= MIN_MATCH) add('routing', f, 0, `case ${i} "${c.utterance}": expected none, got ${top.name} (${top.score.toFixed(1)})`); }
      else if (top.name !== c.expect || top.score < MIN_MATCH || top.score <= second) {
        add('routing', f, 0, `case ${i} "${c.utterance}": expected ${c.expect}, top is ${top.name} (${top.score.toFixed(1)}) runner-up ${second.toFixed(1)}`);
      }
    });
  }
}

// ---------- menu ----------
const MENU_MAX_PHRASES = 5; // use_when phrases shown per skill when the byte budget allows
const MENU_MIN_PHRASES = 3;
export const AGENTS_MAX_BYTES = 8000; export const AGENTS_MIN_HEADROOM = 400; // AGENTS.md must stay at least 400 bytes under its cap
const cell = (s) => String(s).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
// Up to MENU_MAX_PHRASES whole use_when phrases per skill: the first MENU_MIN_PHRASES in order, then the phrases that add
// the most words not already shown in that row (so near-repeats are last). Every redirect is always kept.
function pickPhrases(d, redirectTokens, n) {
  const all = d.use_when || []; if (all.length <= n) return all.slice();
  const shown = new Set(redirectTokens); const chosen = new Set();
  const take = (i) => { chosen.add(i); tokens(all[i]).forEach((t) => shown.add(t)); };
  for (let i = 0; i < Math.min(MENU_MIN_PHRASES, n); i++) take(i);
  while (chosen.size < n) {
    let best = -1; let gain = -1;
    all.forEach((p, i) => { if (chosen.has(i)) return; const g = tokens(p).filter((t) => !shown.has(t)).length; if (g > gain) { gain = g; best = i; } });
    take(best);
  }
  return all.filter((_, i) => chosen.has(i));
}
const menuRows = (skills, n) => {
  const rows = ['| Skill | Use when | Not for -> use | Status |', '|---|---|---|---|'];
  for (const s of skills.slice().sort((a, b) => a.name.localeCompare(b.name))) {
    const d = s.data || {};
    const not = d.do_not_use_when && d.do_not_use_when.length ? d.do_not_use_when.join('; ') : '';
    const use = d.use_when && d.use_when.length ? pickPhrases(d, tokens(not), n).join('; ') : d.description || '';
    rows.push(`| [${s.name}](Skills/${s.name}/SKILL.md) | ${cell(use)} | ${cell(not)} | ${d.kind === 'router' ? 'router' : d.status || 'legacy'} |`);
  }
  return rows.join('\n');
};
// maxBytes (optional): the largest menu that keeps AGENTS.md under its cap with headroom; phrases per skill drop from 5 to 3 until it fits.
export function buildMenu(skills, maxBytes = Infinity) {
  for (let n = MENU_MAX_PHRASES; n > MENU_MIN_PHRASES; n--) { const m = menuRows(skills, n); if (Buffer.byteLength(m) <= maxBytes) return m; }
  return menuRows(skills, MENU_MIN_PHRASES);
}
// Menu budget derived from the AGENTS.md text outside the menu markers.
export function menuBudget(text) {
  const r = menuRegion(text); if (!r) return Infinity;
  return AGENTS_MAX_BYTES - AGENTS_MIN_HEADROOM - (Buffer.byteLength(text) - Buffer.byteLength(text.slice(r.b, r.e))) - 2;
}
function menuRegion(text) {
  const b = text.indexOf(MENU_BEGIN); const e = text.indexOf(MENU_END);
  return b < 0 || e < b ? null : { b: b + MENU_BEGIN.length, e };
}

// ---------- allowlist ----------
function loadAllowlist(root, add) {
  const rel = 'tools/kit-legacy-allowlist.json';
  if (!fs.existsSync(path.join(root, rel))) return [];
  let j;
  try { j = JSON.parse(read(root, rel)); } catch (e) { add('allowlist', rel, 0, `invalid JSON: ${e.message}`); return []; }
  const out = [];
  for (const [i, e] of (j.entries || []).entries()) {
    if (!e.file || !e.rule || !Number.isInteger(e.count) || e.count < 1 || !e.reason || String(e.reason).trim().length < 10) { add('allowlist', rel, 0, `entry ${i} needs file, rule, count>=1 and a reason of 10+ chars`); continue; }
    if (NEW_KITS.some((k) => e.file.includes(k) || e.file.includes(pascal(k)))) { add('allowlist', rel, 0, `entry ${i}: new kits may not be allowlisted (${e.file})`); continue; }
    out.push(e);
  }
  return out;
}

// ---------- main ----------
export function runChecks(opts) {
  const root = path.resolve(opts.root); const kit = opts.kit || null;
  dirCache.clear();
  const all = []; const add = (rule, file, line, msg) => all.push({ rule, file, line, msg });
  const files = walk(root);
  const skillDirs = (listDir(path.join(root, 'Skills')) || []).filter((n) => existsExact(root, `Skills/${n}/SKILL.md`));
  const agentDirs = (listDir(path.join(root, 'Agents', 'Builders')) || []).filter((n) => !n.includes('.'));
  const names = new Set([...skillDirs, ...agentDirs, ...NEW_KITS, ...NEW_KITS.map(pascal)]);
  const ctx = { names };
  let scope = files;
  if (kit) {
    const a = pascal(kit); const pre = [`Skills/${kit}/`, `Agents/Builders/${a}/`, `Procedure/${a}/`, `Knowledge/${a}/`, `evals/${kit}/`];
    scope = files.filter((f) => pre.some((p) => f.startsWith(p)));
    if (!scope.length) add('usage', kit, 0, `no files found for kit "${kit}"`);
  }
  const skills = [];
  for (const n of skillDirs) {
    const rel = `Skills/${n}/SKILL.md`; const fm = parseFrontMatter(read(root, rel));
    skills.push({ name: n, data: fm.data });
  }
  for (const f of scope) {
    const text = read(root, f);
    if (f.endsWith('.md')) checkLinks(root, f, text, add);
    checkCaps(f, text, add);
    checkSecrets(f, text, add);
    if (!f.startsWith('evals/')) checkLegal(f, text, add);
    if (/^(Skills\/[^/]+\/SKILL|Agents\/Builders\/[^/]+\/AGENT)\.md$/.test(f)) checkFrontMatter(f, text, ctx, add);
  }
  // duplicate use_when phrase across skills
  const phrase = new Map();
  for (const s of skills) for (const p of (s.data && s.data.use_when) || []) {
    const k = p.toLowerCase().trim();
    if (phrase.has(k) && phrase.get(k) !== s.name && (!kit || [s.name, phrase.get(k)].includes(kit))) add('ownership', `Skills/${s.name}/SKILL.md`, 1, `use_when phrase "${p}" also claimed by ${phrase.get(k)}`);
    else phrase.set(k, s.name);
  }
  const rows = parseOwnership(root, add);
  if (rows) for (const r of rows) {
    if (!skillDirs.includes(r.owner) && !NEW_KITS.includes(r.owner)) add('ownership', 'OWNERSHIP.md', r.line, `owner "${r.owner}" is not a skill`);
  } else if (skillDirs.length) add('ownership', 'OWNERSHIP.md', 0, 'OWNERSHIP.md is missing');
  const llmOnly = [];
  const evalWarnings = [];
  checkRouting(root, files, skills, kit, add, llmOnly, (m) => evalWarnings.push(m));
  // menu consistency
  if (fs.existsSync(path.join(root, 'AGENTS.md'))) {
    const t = read(root, 'AGENTS.md'); const r = menuRegion(t);
    if (r && t.slice(r.b, r.e).trim() !== buildMenu(skills, menuBudget(t))) add('menu', 'AGENTS.md', 0, 'skills menu differs from front matter; run --write-menu');
  }
  const allow = loadAllowlist(root, add);
  // apply allowlist (rule not applied to the checker's own structural rules)
  const used = new Map(); const result = []; const warnings = [...evalWarnings];
  const keyOf = (v) => `${v.file}|${v.rule}`;
  const budget = new Map(allow.map((e) => [`${e.file}|${e.rule}`, e.count]));
  for (const v of all) {
    const k = keyOf(v); const left = budget.get(k);
    if (left > 0 && v.rule !== 'allowlist') { budget.set(k, left - 1); used.set(k, (used.get(k) || 0) + 1); } else result.push(v);
  }
  if (!kit) for (const e of allow) {
    const k = `${e.file}|${e.rule}`; const u = used.get(k) || 0;
    if (u < e.count) warnings.push(`allowlist entry ${e.file} [${e.rule}] says ${e.count}, found ${u}: lower or remove it`);
  }
  return { violations: result, suppressed: [...used.values()].reduce((a, b) => a + b, 0), warnings, all, skills, root, llmOnly };
}
const isNewKitFile = (f) => NEW_KITS.some((k) => f.includes(`/${k}/`) || f.includes(`/${pascal(k)}/`));
const REASONS = {
  link: 'Legacy broken or non-raw-safe link (critique F7); fix in the legacy retrofit task, not in new kits.',
  frontmatter: 'Legacy file written before the kit contract; front matter is added in the retrofit task.',
  sections: 'Legacy file written before the kit contract; required sections are added in the retrofit task.',
  cap: 'Legacy file above the size cap (critique F6/F10); split in a separate task.',
  secret: 'Legacy documentation example matched the secret scan; reviewed as a placeholder, to be rewritten.',
  internal: 'Legacy file cites an internal path (critique F17); move to the internal docs repo in the retrofit task.',
  pii: 'Legacy file names a personal name as an example (critique F17); replace with a fictional name.',
  legal: 'Legacy file matched the legal-clean scan (critique F18/F12); owner review pending.',
  routing: 'Legacy routing case; update with the retrofit.', ownership: 'Legacy ownership overlap; resolve in the retrofit.',
};
// Ratchet: compare a freshly emitted allowlist with the existing one; returns the increases.
export function allowlistIncreases(oldList, next) {
  const old = new Map(((oldList && oldList.entries) || []).map((e) => [`${e.file}|${e.rule}`, e.count]));
  const out = [];
  for (const e of next.entries) {
    const k = `${e.file}|${e.rule}`;
    if (!old.has(k)) out.push(`new entry ${e.file} [${e.rule}] x${e.count}`);
    else if (e.count > old.get(k)) out.push(`ceiling raised ${e.file} [${e.rule}] ${old.get(k)} -> ${e.count}`);
  }
  return out;
}
export function emitAllowlist(violations) {
  const g = new Map();
  for (const v of violations) { const k = `${v.file}|${v.rule}`; g.set(k, (g.get(k) || 0) + 1); }
  const entries = [...g].map(([k, count]) => { const [file, rule] = k.split('|'); return { file, rule, count, reason: REASONS[rule] || 'Legacy.' }; });
  return { description: 'Known legacy violations of the kit contract. Counts are ceilings: new violations in the same file still fail. The five new kits must never appear here.', entries };
}
function writeMenu(root, skills) {
  const p = path.join(root, 'AGENTS.md');
  if (!fs.existsSync(p)) return { ok: false, text: buildMenu(skills), why: 'AGENTS.md not found' };
  const t = fs.readFileSync(p, 'utf8'); const r = menuRegion(t); const menu = buildMenu(skills, menuBudget(t));
  if (!r) return { ok: false, text: menu, why: `AGENTS.md has no ${MENU_BEGIN} ... ${MENU_END} markers; table printed instead` };
  fs.writeFileSync(p, `${t.slice(0, r.b)}\n${menu}\n${t.slice(r.e)}`);
  return { ok: true, text: menu };
}

// Ratchet baseline: the allowlist as committed at git HEAD (a hand edit of the file on disk cannot lower the bar);
// when it is not tracked yet (or git is unavailable) fall back to the file on disk and say so.
export function loadAllowlistBaseline(root) {
  const rel = 'tools/kit-legacy-allowlist.json';
  try {
    const opts = { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    const prefix = execFileSync('git', ['rev-parse', '--show-prefix'], opts).trim();
    const text = execFileSync('git', ['show', `HEAD:${prefix}${rel}`], { ...opts, maxBuffer: 64 * 1024 * 1024 });
    return { prev: JSON.parse(text), source: `git HEAD:${prefix}${rel}` };
  } catch { /* untracked, no git or not a repository */ }
  try { return { prev: JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')), source: 'file on disk (not tracked at git HEAD, so this is a weaker ratchet)' }; }
  catch { return { prev: null, source: 'none (first emit)' }; }
}
function main(argv) {
  const o = { root: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--kit') o.kit = argv[++i]; else if (a === '--root') o.root = path.resolve(argv[++i]);
    else if (a === '--json') o.json = true; else if (a === '--write-menu') o.menu = true; else if (a === '--emit-allowlist') o.emit = true; else if (a === '--allow-increase') o.allowIncrease = true;
    else { console.error(`unknown argument ${a}\nusage: node tools/check-kit.mjs [--kit <skill>] [--root <dir>] [--json] [--write-menu] [--emit-allowlist [--allow-increase]]`); return 2; }
  }
  if (o.kit === undefined && argv.includes('--kit')) { console.error('--kit needs a skill name'); return 2; }
  if (o.menu) {
    const r = runChecks({ ...o, kit: null }); const w = writeMenu(o.root, r.skills);
    console.log(w.ok ? 'menu written into AGENTS.md' : `${w.why}\n${w.text}`); if (!w.ok) return 1;
  }
  if (o.emit) {
    const next = emitAllowlist(runChecks({ ...o, kit: null }).all.filter((v) => v.rule !== 'allowlist' && !isNewKitFile(v.file)));
    const { prev, source } = loadAllowlistBaseline(o.root);
    console.error(`ratchet baseline: ${source}`);
    const up = prev ? allowlistIncreases(prev, next) : [];
    if (up.length && !o.allowIncrease) { console.error(`REFUSED: the allowlist is a ratchet and may only shrink. Fix the violations, or pass --allow-increase with owner approval.\n${up.join('\n')}`); return 1; }
    console.log(JSON.stringify(next, null, 2)); return 0;
  }
  const r = runChecks(o);
  if (o.json) console.log(JSON.stringify({ violations: r.violations, suppressed: r.suppressed, warnings: r.warnings, llmOnly: r.llmOnly }, null, 2));
  else {
    for (const v of r.violations) console.log(`FAIL [${v.rule}] ${v.file}${v.line ? ':' + v.line : ''} ${v.msg}`);
    for (const w of r.warnings) console.log(`WARN ${w}`);
    console.log(`${r.violations.length ? 'FAILED' : 'OK'}: ${r.violations.length} violation(s), ${r.suppressed} allowlisted legacy, ${r.warnings.length} warning(s), ${r.llmOnly.length} LLM-only case(s) not covered`);
    for (const c of r.llmOnly) console.log(`LLM-only, not covered: ${c.file} "${c.utterance}"`);
  }
  return r.violations.length ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
