import { createScene, ANCHORS } from './scene.js';
import { WORDS, PHRASES, READING, STATIONS, SYMBOLS, PATTERNS, SPEAKING, FINAL, HANDBOOK, TIMES } from './data.js';
import { installPanel } from './pwa.js';

const $ = s => document.querySelector(s);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ICON = {
  l: 'M15 5l-7 7 7 7', r: 'M9 5l7 7-7 7', d: 'M6 9l6 6 6-6', x: 'M6 6l12 12M18 6L6 18', size: 'M8 10l4-4 4 4M8 14l4 4 4-4', ok: 'M5 12.5l4.5 4.5L19 7.5', play: 'M8 5.5v13l10.5-6.5z',
  menu: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5', snd: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11', mic: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5.5 11a6.5 6.5 0 0013 0M12 17.5V21',
  book: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13', card: 'M8 4h11v13H8zM5 7.5V20h10.5', pen: 'M4 20l1-4.5L16 4.5l3.5 3.5-11 11z', star: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7 9.6 9z', quiz: 'M9 9a3 3 0 115 2.2c-1.2.9-2 1.5-2 2.8M12 17.8v.2M12 3a9 9 0 100 18 9 9 0 000-18z', info: 'M4 5h16v14H4zM8 9h8M8 12.5h8M8 16h5', medal: 'M12 3a6 6 0 100 12 6 6 0 000-12zM8.5 14L7 21l5-2.5 5 2.5-1.5-7', eye: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
};
const ic = (n, f) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${f ? ' style="fill:currentColor"' : ''}><path d="${ICON[n]}"/></svg>`;
const em = s => s.replace(/\*(.+?)\*/g, '<em>$1</em>');
const plain = s => s.replace(/\*/g, '').replace(/\{(.+?)\|.+?\}/g, '$1').replace(/\s*\/\s*/g, ' ');
const wordOf = k => WORDS.find(w => w.en === k) || PHRASES.find(p => p.en === k);

/* ---------- 進度 ---------- */
const KEY = 'bff-mobile-v1';
const S = Object.assign({ cur: 0, tasks: STATIONS.map(() => ({ listen: 0, words: [], speak: 0, quiz: 0 })), seen: [], known: [], sym: [], speak: 0, best: null, name: '', lang: 'tap', slow: false, freeNav: false, phone: false, games: [] }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } paintHud(); };
const parts = i => { const t = S.tasks[i]; return [!!t.listen, STATIONS[i].words.every(w => t.words.includes(w)), !!t.speak, !!t.quiz]; };
const stamped = i => parts(i).every(Boolean);
const stamps = () => STATIONS.filter((_, i) => stamped(i)).length;
const stars = () => stamps() * 3 + S.sym.length + S.games.length + (S.best || 0);
const reachable = i => S.freeNav || i <= 0 || stamped(i) || stamped(i - 1);

/* ---------- 3D ---------- */
const stage = $('#stage');
let G;
try { G = createScene($('#gl')); } catch (e) { console.error(e); $('#intro p').textContent = '這台裝置無法顯示 3D（WebGL 未啟用），教材仍可正常使用。'; const no = () => { }; G = { flyTo: no, setTime: no, setYear: no, unveil: d => d && d(), isShow: () => false, stopShow: no, sail: d => d && d(), stopSail: no, torch: () => true, measure: () => false, setInset: no, setCalm: no, onFrame: no, time: () => 'noon', view: () => '', resize: no, project: () => ({ ok: false }), moving: () => false }; }
// RWD：橫式（寬大於高，且至少 560px）把教材放右側，其餘用底部抽屜
let side = false;
const framePhone = () => document.documentElement.classList.toggle('phone', S.phone);
framePhone();
new ResizeObserver(() => {
  const w = stage.clientWidth, h = stage.clientHeight, was = side; side = w >= 560 && w > h;
  stage.classList.toggle('side', side); G.resize(w, h); if (size) setSize(size); else applyInset();
  if (was !== side && G.view() && !G.sailing?.()) G.flyTo(G.view(), 0);
}).observe(stage);

const spots = Object.keys(ANCHORS).map(k => {
  const b = el(`<button class="spot" aria-label="${SYMBOLS[k].zh} ${SYMBOLS[k].en}"></button>`);
  b.onclick = () => showSymbol(k); $('#spots').append(b); return { k, b };
});
const tags = [['151 ft = 46 m', [15, 72, 4]], ['305 ft = 93 m', [-25, 34, 4]]].map(([t, a]) => { const e = el(`<span class="tag" hidden>${t}</span>`); $('#spots').append(e); return { e, a }; });
let activeSpot = null, showTags = false;
G.onFrame(() => {
  const limit = stage.clientHeight - coverPx() - 8, right = stage.clientWidth - coverRight() - 8;
  for (const { k, b } of spots) { const p = G.project(ANCHORS[k]); b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; b.classList.toggle('off', !p.ok || k === activeSpot || p.y > limit || p.y < 60 || p.x > right || G.isShow()); }
  for (const { e, a } of tags) { e.hidden = !showTags; if (showTags) { const p = G.project(a); e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; } }
});

/* ---------- 語音 ---------- */
const synth = window.speechSynthesis; let voice = null, token = 0;
const pickVoice = () => { const v = synth ? synth.getVoices().filter(x => /^en[-_]US/i.test(x.lang)) : []; voice = v.find(x => /guy|andrew|brian|christopher|eric|male(?!.*fe)|aaron|alex|evan|nathan|tom/i.test(x.name) && !/female/i.test(x.name)) || v[0] || null; };
if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); }
const hush = () => { token++; synth?.cancel(); document.querySelectorAll('.s.now').forEach(n => n.classList.remove('now')); };
/** 依序朗讀；items: [{text,node}] */
function say(items, done) {
  hush(); if (typeof items === 'string') items = [{ text: items }];
  if (!synth) { toast('這個瀏覽器沒有語音朗讀功能'); done && done(); return; }
  const me = token; let i = 0;
  const next = () => {
    if (me !== token) return; items[i - 1]?.node?.classList.remove('now');
    if (i >= items.length) { done && done(); return; }
    const it = items[i++]; it.node?.classList.add('now');
    const u = new SpeechSynthesisUtterance(plain(it.text).replace(/___/g, 'blank')); u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = S.slow ? .68 : .95;
    u.onend = next; u.onerror = e => { if (me === token && e.error !== 'interrupted' && e.error !== 'canceled') { it.node?.classList.remove('now'); toast('語音無法播放，請確認裝置音量與語音設定'); } }; synth.speak(u);
  }; next();
}
let amb = null;
function ambient(on) {
  if (!on) { amb?.close(); amb = null; return; }
  const A = new (window.AudioContext || window.webkitAudioContext)(), b = A.createBuffer(1, A.sampleRate * 4, A.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 5; }
  const s = A.createBufferSource(); s.buffer = b; s.loop = true; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 620; const g = A.createGain(); g.gain.value = .1; const o = A.createOscillator(), og = A.createGain(); o.frequency.value = .13; og.gain.value = .06; o.connect(og).connect(g.gain); s.connect(f).connect(g).connect(A.destination); s.start(); o.start(); amb = A;
}

/* ---------- 共用介面 ---------- */
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
const peek = $('#peek'), sheet = $('#sheet'), body = $('#body');
let size = 0; // 抽屜高度比例
const coverPx = () => side ? 0 : sheet.classList.contains('on') ? stage.clientHeight * size : peek.classList.contains('on') ? peek.offsetHeight + 80 : 70;
const coverRight = () => !side ? 0 : sheet.classList.contains('on') ? sheet.offsetWidth : peek.classList.contains('on') ? peek.offsetWidth + 16 : 0;
function applyInset() { const c = coverPx(); if (side) { G.setInset(0, document.body.classList.contains('intro') ? -stage.clientWidth * .2 : coverRight()); return; } G.setInset(size > .8 && sheet.classList.contains('on') ? stage.clientHeight * .56 : Math.max(0, c - 70)); }
function setSize(v) { size = v; sheet.style.height = v * 100 + '%'; document.body.classList.toggle('full', !side && sheet.classList.contains('on') && v > .8); applyInset(); }
let opener = null;
function open(title, sub, build, o = {}) {
  hidePeek(true); hush(); stopRec(); if (!sheet.classList.contains('on')) opener = document.activeElement;
  $('#sh').innerHTML = `${title}${sub ? `<small lang="en">${sub}</small>` : ''}`; body.replaceChildren(); build(body); body.scrollTop = 0;
  sheet.classList.add('on'); G.setCalm(true); document.body.classList.add('sheet'); setSize(o.full ? .93 : o.h || .56); $('#sh').focus({ preventScroll: true });
}
function close() { if (!sheet.classList.contains('on')) return; hush(); stopRec(); G.setCalm(false); sheet.classList.remove('on'); document.body.classList.remove('sheet', 'full'); applyInset(); opener?.focus?.({ preventScroll: true }); }
const hidePeek = keep => { peek.classList.remove('on'); if (!keep) hush(); activeSpot = null; applyInset(); };
function showPeek({ tag, en, zh, more, moreLabel, spot, onListen }) {
  close(); activeSpot = spot || null;
  peek.innerHTML = `<header><span>${tag}</span><button class="x" aria-label="關閉">${ic('x')}</button></header><p lang="en">${em(en)}</p><p class="zh" hidden>${zh}</p><div class="row"><button class="b" data-a="say">${ic('snd')}聽</button><button class="b" data-a="zh">中文</button><button class="b g" data-a="more">${moreLabel}</button></div>`;
  peek.querySelector('.x').onclick = () => hidePeek();
  peek.querySelector('[data-a=say]').onclick = () => { say(en); onListen && onListen(); };
  const z = peek.querySelector('.zh'), zb = peek.querySelector('[data-a=zh]'); if (S.lang === 'both') { z.hidden = false; zb.hidden = true; }
  zb.onclick = () => { z.hidden = !z.hidden; applyInset(); };
  peek.querySelector('[data-a=more]').onclick = more; peek.classList.add('on'); applyInset();
}
/** 手風琴：內容在展開時才產生 */
function acc(label, small, build, o = {}) {
  const n = el(`<div class="acc${o.done ? ' done' : ''}"><button aria-expanded="false">${o.tick ? `<i class="tick">${ic('ok')}</i>` : ''}<span${o.en ? ' lang="en"' : ''}>${label}${small ? `<small>${small}</small>` : ''}</span><span class="chev" style="flex:none;display:grid">${ic('d')}</span></button></div>`), b = n.firstElementChild;
  b.onclick = () => {
    const was = n.classList.contains('open');
    if (o.solo !== false) n.parentElement.querySelectorAll(':scope>.acc.open').forEach(shut); if (was) { shut(n); return; }
    n.classList.add('open'); b.setAttribute('aria-expanded', 'true'); const inn = el('<div class="in"></div>'); n.append(inn); build(inn, n);
    requestAnimationFrame(() => { const r = n.getBoundingClientRect(), B = body.getBoundingClientRect(); if (r.bottom > B.bottom || r.top < B.top) body.scrollBy({ top: r.top - B.top - 8, behavior: 'smooth' }); });
  };
  const shut = m => { m.classList.remove('open'); m.firstElementChild.setAttribute('aria-expanded', 'false'); m.querySelector(':scope>.in')?.remove(); };
  n.shut = () => shut(n); return n;
}
const btn = (label, fn, cls = '') => { const b = el(`<button class="b ${cls}">${label}</button>`); b.onclick = () => fn(b); return b; };
const row = (...k) => { const r = el('<div class="row"></div>'); r.append(...k.filter(Boolean)); return r; };

function learn(w) { if (!S.seen.includes(w) && WORDS.some(x => x.en === w)) S.seen.push(w); STATIONS.forEach((s, i) => { if (s.words.includes(w) && i === S.cur && !S.tasks[i].words.includes(w)) S.tasks[i].words.push(w); }); save(); }
function wcard(k) {
  const w = wordOf(k), c = el(`<div class="wcard"><b lang="en">${w.en}</b> ${w.ipa ? `<span lang="en">${w.ipa}</span> ${w.pos}` : ''} <strong>${w.zh}</strong><div lang="en">${w.ex}</div></div>`);
  c.append(row(btn(ic('snd') + '單字與例句', () => say([{ text: w.en }, { text: w.ex }])))); say(w.en); learn(w.en); return c;
}
/** 一句：點播放聽，點句子看中文，點標記字看單字 */
function sentence(s, onPlay) {
  const a2 = S.lang === 'a2', html = a2 ? s.a2 : s.en.replace(/\{(.+?)\|(.+?)\}/g, '<button class="wd" data-w="$2">$1</button>');
  const n = el(`<div class="s"><button class="play" aria-label="播放">${ic('play', 1)}</button><div class="t"><div lang="en">${html}</div><div class="zh"${S.lang === 'both' ? '' : ' hidden'}>${s.zh}</div></div></div>`);
  n.item = { text: a2 ? s.a2 : s.en, node: n };
  n.querySelector('.play').onclick = () => { say([n.item]); onPlay && onPlay(); };
  n.querySelector('.t').onclick = e => {
    const w = e.target.closest('[data-w]'); if (e.target.closest('.wcard')) return;
    if (w) { const old = n.querySelector('.wcard'), same = old?.dataset.k === w.dataset.w; old?.remove(); if (!same) { const c = wcard(w.dataset.w); c.dataset.k = w.dataset.w; n.querySelector('.t').append(c); } return; }
    const z = n.querySelector('.zh'); z.hidden = !z.hidden;
  }; return n;
}
function passage(box, lines, onPlay) {
  const ns = lines.map(l => sentence(l, onPlay)); box.append(row(btn(ic('snd') + '整段朗讀', () => { say(ns.map(n => n.item)); onPlay && onPlay(); }, 'p')), el(`<p class="mute">${S.lang === 'both' ? '點標記字看單字。' : S.lang === 'a2' ? 'A2 簡化版。點句子看中文。' : '點句子看中文，點標記字看單字。'}</p>`), ...ns);
}
function quiz(box, q, onRight) {
  box.append(el(`<h3 lang="en">${q.q}</h3>`)); const w = el('<div></div>'), fb = el('<p class="fb" role="status" hidden></p>');
  q.o.forEach((t, i) => { const b = el(`<button class="opt" lang="en">${t}</button>`); b.onclick = () => { const ok = i === q.a; b.classList.add(ok ? 'ok' : 'no'); fb.hidden = false; fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '答對了！' + (q.why || '') : '再想想看，換一個答案。'; if (ok) { w.querySelectorAll('button').forEach(x => x.disabled = true); onRight && onRight(); } else b.disabled = true; }; w.append(b); });
  box.append(w, fb);
}

/* ---------- 錄音與辨識 ---------- */
let rec = null, sr = null;
function stopRec() { if (rec?.state === 'recording') rec.stop(); try { sr?.abort(); } catch { } sr = null; }
function practice(box, text, zh, onDone) {
  const full = plain(text), fb = el('<p class="fb" role="status" hidden></p>'), say2 = (m, ok) => { fb.hidden = false; fb.className = 'fb ' + (ok === undefined ? '' : ok ? 'ok' : 'no'); fb.textContent = m; };
  const mark = () => { S.speak++; onDone && onDone(); save(); };
  const z = el(`<p class="mute"${S.lang === 'both' ? '' : ' hidden'}>${zh}</p>`), q = el(`<p class="quote" lang="en">${em(text)}</p>`);
  const noMic = !navigator.mediaDevices || (document.featurePolicy || document.permissionsPolicy)?.allowsFeature?.('microphone') === false;
  const R = !noMic && btn(ic('mic') + '錄音', async b => {
    if (rec?.state === 'recording') { rec.stop(); return; }
    try {
      hush(); const st = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = []; rec = new MediaRecorder(st); rec.ondataavailable = e => ch.push(e.data);
      rec.onstop = () => { st.getTracks().forEach(t => t.stop()); b.innerHTML = ic('mic') + '重錄'; b.classList.remove('g'); box.querySelector('audio')?.remove(); const a = el('<audio controls style="width:100%"></audio>'); a.src = URL.createObjectURL(new Blob(ch, { type: rec.mimeType })); fb.after(a); say2('錄好了，播放聽聽自己的聲音。', true); mark(); };
      rec.start(); b.innerHTML = ic('mic') + '停止錄音'; b.classList.add('g'); say2('錄音中……');
    } catch { say2('無法使用麥克風。請允許麥克風權限，或開口唸完後按「我唸完了」。', false); }
  });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const C = SR && !noMic && btn('檢查發音', () => {
    hush(); stopRec(); sr = new SR(); sr.lang = 'en-US'; sr.interimResults = false; say2('請開口唸……'); const N = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
    sr.onresult = e => { const h = N(e.results[0][0].transcript), w = N(full), hit = w.filter(x => h.includes(x)).length, p = Math.round(hit / w.length * 100), miss = [...new Set(w.filter(x => !h.includes(x)))].slice(0, 5); say2(`辨識到 ${p}% 的字。` + (miss.length ? `再練：${miss.join(', ')}` : '全部清楚！'), p >= 60); if (p >= 60) mark(); };
    sr.onerror = e => { if (e.error !== 'aborted') say2('這次沒有聽清楚，或裝置不支援語音辨識。', false); }; try { sr.start(); } catch { say2('語音辨識無法啟動。', false); }
  });
  box.append(q, z, row(btn(ic('snd') + '聽示範', () => say(text), 'p'), S.lang !== 'both' && btn('中文', () => z.hidden = !z.hidden), R, C, btn('我唸完了', () => { say2('很好，繼續保持！', true); mark(); })), fb);
}

/* ---------- 導覽站 ---------- */
function paintHud() {
  $('#prog').innerHTML = `${ic('medal')}${stamps()}/6`; const i = S.cur, p = parts(i);
  $('#chip').innerHTML = `<b>第 ${i} 站 ${STATIONS[i].zh}</b><span class="pips">${p.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span>`;
  $('#chip').setAttribute('aria-label', `第 ${i} 站 ${STATIONS[i].zh}，完成 ${p.filter(Boolean).length}/4，開啟本站教材`);
  $('#prev').disabled = i === 0; $('#next').disabled = i === 5; spots.forEach(s => s.b.classList.toggle('done', S.sym.includes(s.k)));
}
function reset3D() { G.stopShow(); G.stopSail(); G.measure(false); showTags = false; }
function goStation(i, quiet) {
  if (!reachable(i)) { toast(`先完成第 ${i - 1} 站的四項任務`); openStation(S.cur); return; }
  reset3D(); S.cur = i; save(); const s = STATIONS[i]; G.flyTo(s.view); if (i === 3) G.torch(true);
  if (!quiet) showPeek({ tag: `第 ${i} 站，${s.place}`, en: s.mia, zh: s.miaZh, more: () => openStation(i), moreLabel: '本站任務', onListen: () => { } });
}
const ACT = {
  sail() { close(); hidePeek(); G.sail(() => { toast('抵達自由島！'); G.flyTo('overview', 2600); }); toast('渡輪啟航'); },
  unveil() { close(); hidePeek(); G.flyTo('plaza', 1200); G.unveil(() => toast('1886 年 10 月 28 日，揭幕完成')); say([{ text: READING[0].s[2].a2 }]); },
  measure() { const on = G.measure(); showTags = on; close(); if (on) G.flyTo('overview'); },
  torch() { const on = G.torch(); toast(on ? '火炬點亮' : '火炬熄滅'); close(); G.flyTo('torch'); },
  chains() { showSymbol('chains'); }, skyline() { close(); G.flyTo('skyline'); },
};
function openStation(i) {
  const s = STATIONS[i], t = S.tasks[i]; let before = stamped(i);
  open(`第 ${i} 站 ${s.zh}`, s.en, b => {
    const foot = el('<div></div>'), A = [];
    const upd = () => { save(); const p = parts(i); A.forEach((a, k) => a.classList.toggle('done', p[k])); foot.replaceChildren(); if (stamped(i)) { if (!before) { before = true; toast(`第 ${i} 站蓋章完成！`); } foot.append(i < 5 ? btn(`前往第 ${i + 1} 站` + ic('r'), () => goStation(i + 1), 'g w') : btn('領取導覽員證書', openResult, 'g w')); } else { const left = ['聽', '字', '說', '答'].filter((_, k) => !p[k]).length; foot.append(el(`<p class="mute">再完成 ${left} 項就能蓋章，前往下一站。</p>`)); } };
    A.push(acc('聽課文', s.para !== undefined ? `第 ${s.para + 1} 段，${READING[s.para].zh}` : '導覽員的歡迎詞', x => passage(x, s.para !== undefined ? READING[s.para].s : s.lines, () => { t.listen = 1; upd(); }), { tick: 1 }),
      acc('學單字', `${s.words.length} 個字`, x => { const slot = el('<div></div>'); x.append(row(...s.words.map(w => btn(w + (t.words.includes(w) ? ic('ok') : ''), bb => { slot.replaceChildren(wcard(w)); bb.innerHTML = w + ic('ok'); upd(); }))), slot); }, { tick: 1 }),
      acc('開口說', '跟讀 Mia 的一句話', x => practice(x, s.mia, s.miaZh, () => { t.speak = 1; upd(); }), { tick: 1 }),
      acc('小任務', '答對一題', x => quiz(x, s.quiz, () => { t.quiz = 1; upd(); }), { tick: 1 }));
    b.append(...A, row(btn(ic('eye') + s.action[1], ACT[s.action[0]])), foot); upd();
  });
}

/* ---------- 象徵 ---------- */
function showSymbol(k) {
  const s = SYMBOLS[k]; reset3D(); G.flyTo(s.view);
  showPeek({ tag: `${s.zh} <span lang="en">${s.en}</span>`, en: s.l.join(' '), zh: s.note, spot: k, moreLabel: '答一題', more: () => open(s.zh, s.en, b => quiz(b, s.quiz, () => { if (!S.sym.includes(k)) S.sym.push(k); save(); b.append(row(btn('繼續探索', close, 'p'))); })) });
}
function openSymbols() { open('部位象徵', 'Every Part Has a Meaning', b => { b.append(el('<p class="mute">選一個部位，鏡頭會飛過去。</p>')); const g = el('<div class="grid"></div>'); Object.entries(SYMBOLS).forEach(([k, s]) => { const n = el(`<button class="tile"><span>${s.zh}<small lang="en">${s.en}</small></span><i class="tick${S.sym.includes(k) ? ' on' : ''}">${ic('ok')}</i></button>`); n.onclick = () => showSymbol(k); g.append(n); }); b.append(g); }); }

/* ---------- 各單元 ---------- */
const langSeg = re => { const d = el('<div class="seg" role="group" aria-label="課文顯示方式"></div>');[['tap', '英文'], ['both', '中英對照'], ['a2', 'A2 簡化']].forEach(([k, t]) => { const b = el(`<button aria-pressed="${S.lang === k}">${t}</button>`); b.onclick = () => { S.lang = k; save(); re ? re() : d.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; d.append(b); }); return d; };
const openReading = () => open('課文朗讀', 'Built for Freedom: The Statue of Liberty', b => b.append(langSeg(openReading), ...READING.map((p, i) => acc(`第 ${i + 1} 段 ${p.zh}`, p.en, x => { passage(x, p.s); }))), { full: 1 });

function openWords() {
  open('17 個單字', 'Tap a word', b => {
    const inp = el('<input type="search" placeholder="搜尋英文或中文" aria-label="搜尋單字">'), list = el('<div></div>');
    const draw = () => { const q = inp.value.trim().toLowerCase(); list.replaceChildren(...WORDS.filter(w => !q || w.en.includes(q) || w.zh.includes(q)).map(w => { const a = acc(w.en, '', x => { x.append(wcard(w.en)); const kb = btn(S.known.includes(w.en) ? ic('ok') + '已記住' : '我記住了', bb => { S.known = S.known.includes(w.en) ? S.known.filter(y => y !== w.en) : [...S.known, w.en]; save(); bb.innerHTML = S.known.includes(w.en) ? ic('ok') + '已記住' : '我記住了'; a.classList.toggle('done', S.known.includes(w.en)); }); x.append(row(kb)); }, { tick: 1, done: S.known.includes(w.en), en: 1 }); return a; })); if (!list.children.length) list.append(el('<p class="mute">找不到這個字。</p>')); };
    inp.oninput = draw; draw(); b.append(row(btn('配對挑戰', openMatch, 'g'), btn('拼字挑戰', openSpell, 'n')), inp, list);
  }, { full: 1 });
}
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const win = k => { if (!S.games.includes(k)) S.games.push(k); save(); };
function openMatch() {
  open('配對挑戰', 'Matching', b => {
    const set = shuffle(WORDS).slice(0, 6), g = el('<div class="match"></div>'), L = shuffle(set), R = shuffle(set), fb = el('<p class="fb ok" role="status"></p>'); let sel = null, n = 0;
    const mk = (w, side) => { const x = el(`<button class="opt"${side ? '' : ' lang="en"'}>${side ? w.zh : w.en}</button>`); x.w = w; x.side = side; x.onclick = () => { if (!side) say(w.en); if (!sel || sel.side === side) { sel?.classList.remove('sel'); sel = x; x.classList.add('sel'); return; } const a = sel; sel = null; a.classList.remove('sel'); if (a.w === w) { [a, x].forEach(e => { e.classList.add('gone', 'ok'); e.disabled = true; }); learn(w.en); if (++n === 6) { fb.textContent = '六組全對！'; win('match'); } } else { [a, x].forEach(e => { e.classList.add('no'); setTimeout(() => e.classList.remove('no'), 500); }); } }; return x; };
    L.forEach((w, i) => g.append(mk(w, 0), mk(R[i], 1))); b.append(el('<p class="mute">點英文，再點正確中文。</p>'), g, fb, row(btn('換一組', openMatch), btn('回單字表', openWords)));
  }, { full: 1 });
}
function openSpell() {
  let order = shuffle(WORDS), k = 0, right = 0;
  open('拼字挑戰', 'Spelling', b => {
    const draw = () => {
      const w = order[k % order.length], re = new RegExp(w.en + '\\w*', 'i'); b.replaceChildren();
      const f = el(`<form><label class="f">拼出這個字<input type="text" autocomplete="off" autocapitalize="none" spellcheck="false" lang="en"></label></form>`), i = f.querySelector('input'), fb = el('<p class="fb" role="status"></p>');
      f.onsubmit = e => { e.preventDefault(); const ok = i.value.trim().toLowerCase() === w.en; fb.className = 'fb ' + (ok ? 'ok' : 'no'); if (ok) { right++; learn(w.en); fb.textContent = `正確！已答對 ${right} 題` + (right >= 3 ? '，完成挑戰。' : '，三題過關。'); if (right >= 3) win('spell'); say(w.ex); i.disabled = true; } else fb.textContent = `再試一次，開頭是 ${w.en.slice(0, 2)}，共 ${w.en.length} 個字母。`; };
      b.append(el(`<div class="quote"><strong>${w.zh}</strong>（${w.pos}）<div lang="en">${w.ex.replace(re, '_____')}</div></div>`), f, fb, row(btn(ic('snd') + '聽發音', () => say(w.en)), btn('檢查', () => f.requestSubmit(), 'p'), btn('下一題', () => { k++; draw(); })), row(btn('回單字表', openWords)));
    }; draw();
  }, { full: 1 });
}
const openLab = () => open('片語與句型', 'Phrases and Patterns', b => b.append(el('<h3>五個片語</h3>'), el('<div></div>'), el('<h3>句型練習</h3>'), el('<div></div>')) || (() => { const [p, q] = b.querySelectorAll(':scope>div'); p.append(...PHRASES.map(x => acc(x.en, '', n => { const z = el(`<p class="mute"${S.lang === 'both' ? '' : ' hidden'}>${x.exZh}</p>`); n.append(el(`<p><strong>${x.zh}</strong></p>`), el(`<p class="quote" lang="en">${x.ex}</p>`), z, row(btn(ic('snd') + '聽', () => say([{ text: x.en }, { text: x.ex }]), 'p'), S.lang !== 'both' && btn('中文', () => z.hidden = !z.hidden))); }, { en: 1 }))); q.append(...PATTERNS.map(x => acc(x.t, '', n => { n.append(el(`<p class="mute">${x.zh}</p>`)); if (!x.hideEx) n.append(el(`<p class="quote" lang="en">${em(x.ex)}</p>`)); n.append(row(btn(ic('snd') + '聽例句', () => say(x.ex)))); quiz(n, x); }))); })(), { full: 1 });
const openSpeak = () => open('口說導覽', 'Become a Liberty Guide', b => {
  b.append(el('<p class="mute">斜線是停頓，紅字是重音。</p>'), ...SPEAKING.map((s, i) => acc(`第 ${i + 1} 段`, plain(s.t).slice(0, 34) + '…', x => { G.flyTo(s.view); practice(x, s.t, s.zh); })), acc('寫自己的導覽句', '', x => { const t = el('<label class="f">英文句子<textarea rows="3" lang="en" placeholder="Welcome to Liberty Island!"></textarea></label>'), a = t.querySelector('textarea'); a.value = S.draft || ''; a.oninput = () => { S.draft = a.value; save(); }; x.append(t, row(btn(ic('snd') + '朗讀我的句子', () => a.value.trim() ? say(a.value) : toast('先寫一句英文'), 'p'))); }));
});
function openFinal() {
  let i = 0, score = 0; const miss = [];
  open('結業測驗', 'Are You a Liberty Guide?', b => {
    const draw = () => {
      b.replaceChildren(); if (i >= FINAL.length) {
        S.best = Math.max(S.best || 0, score); save(); b.append(el(`<div class="stat"><div><b>${score} / 8</b><span>這次成績</span></div><div><b>${S.best} / 8</b><span>最佳成績</span></div></div>`));
        if (miss.length) b.append(el('<h3>回頭看這幾題</h3>'), ...miss.map(q => acc(q.q, '', x => x.append(el(`<p class="quote" lang="en">${q.o[q.a]}</p>`), row(btn(`讀第 ${q.para + 1} 段`, openReading))), { en: 1 }))); b.append(row(btn('再測一次', openFinal, 'p'), btn('看學習成果', openResult))); return;
      }
      const q = FINAL[i]; b.append(el(`<p class="mute">第 ${i + 1} 題，共 8 題</p>`), el(`<h3 lang="en">${q.q}</h3>`)); const w = el('<div></div>'), nx = btn(i < 7 ? '下一題' : '看成績', () => { i++; draw(); }, 'g w'); nx.hidden = true;
      q.o.forEach((t, k) => { const o = el(`<button class="opt" lang="en">${t}</button>`); o.onclick = () => { w.querySelectorAll('button').forEach((x, y) => { x.disabled = true; if (y === q.a) x.classList.add('ok'); }); if (k === q.a) score++; else { o.classList.add('no'); miss.push(q); } nx.hidden = false; nx.focus(); }; w.append(o); }); b.append(w, nx);
    }; draw();
  });
}
const openBook = () => open('資料館', 'Liberty Island Handbook', b => b.append(
  acc('歷史時間軸', '1776 到今天', x => { const g = el('<div class="tl"></div>'); HANDBOOK.timeline.forEach(([y, t, s]) => g.append(el(`<b>${y}</b>`), el(`<p>${t}<span class="mute">（${s}）</span></p>`))); x.append(g); }),
  acc('人物小傳', '四位關鍵人物', x => x.append(...HANDBOOK.people.map(([n, t, s]) => el(`<p><strong>${n}</strong><span class="mute">（${s}）</span><br>${t}</p>`)))),
  ...HANDBOOK.faq.map(([q, a]) => acc(q, '', x => x.append(el(`<p>${a}</p>`)))),
  acc('真實照片對照', '看照片，再回 3D 找同一個角度', x => x.append(el('<p>先看真實照片，觀察星形堡壘、基座與銅綠，再切到 3D 的空拍角度比對。</p>'), row(el('<a class="b" style="text-decoration:none" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/Category:Statue_of_Liberty">開啟照片集</a>'), btn('3D 空拍角度', () => { close(); G.flyTo('air'); }, 'p'))))), { full: 1 });

let year = 1;
function openScene() {
  open('場景與設定', '', b => {
    const t = el('<div class="seg" role="group" aria-label="時段"></div>'), cap = el('<div></div>'), show = k => { const x = TIMES[k]; cap.replaceChildren(sentence({ en: x.en, zh: x.cn, a2: x.en })); };
    Object.entries(TIMES).forEach(([k, v]) => { const x = el(`<button aria-pressed="${G.time() === k}">${v.zh}</button>`); x.onclick = () => { G.setTime(k); t.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); show(k); }; t.append(x); });
    const yr = el(`<label class="f">銅的顏色：<output></output><input type="range" min="0" max="1" step=".01" value="${year}"></label>`), yi = yr.querySelector('input'), yo = yr.querySelector('output'), yl = () => yo.textContent = year < .12 ? '1886 紅棕色' : year > .9 ? '今天 綠色' : '逐漸氧化'; yi.oninput = () => { year = +yi.value; G.setYear(year); yl(); }; yl();
    const views = row(...[['全景', 'overview'], ['空拍', 'air'], ['渡輪', 'ferry'], ['天際線', 'skyline']].map(([n, v]) => btn(n, () => { close(); G.flyTo(v); })));
    const acts = row(btn('重演揭幕', ACT.unveil), btn('渡輪啟航', ACT.sail), btn('量高', ACT.measure), btn('開關火炬', () => toast(G.torch() ? '火炬點亮' : '火炬熄滅')));
    const tog = (n, on, fn) => { const x = el(`<button class="b" aria-pressed="${on}">${n}：${on ? '開' : '關'}</button>`); x.onclick = () => { on = !on; fn(on); x.textContent = `${n}：${on ? '開' : '關'}`; x.setAttribute('aria-pressed', on); }; return x; };
    b.append(t, cap, yr, el('<h3>視角</h3>'), views, el('<h3>演出</h3>'), acts, el('<h3>課文顯示</h3>'), langSeg(), el('<h3>聲音與導覽</h3>'), row(tog('慢速朗讀', S.slow, v => { S.slow = v; save(); }), tog('海浪聲', !!amb, ambient), tog('自由跳站', S.freeNav, v => { S.freeNav = v; save(); }), innerWidth > innerHeight * .62 ? tog('9:16 直式', S.phone, v => { S.phone = v; save(); framePhone(); }) : null),
      el('<h3>安裝與離線</h3>'), installPanel());
  });
}
function openResult() {
  open('學習成果', 'Tour Results', b => {
    b.append(el(`<div class="stat"><div><b>${stamps()} / 6</b><span>導覽站蓋章</span></div><div><b>${S.seen.length} / 17</b><span>學過單字</span></div><div><b>${S.speak}</b><span>開口次數</span></div><div><b>${S.best === null ? '未作答' : S.best + ' / 8'}</b><span>結業測驗</span></div></div>`),
      acc('各站進度', `${stars()} 顆星`, x => STATIONS.forEach((s, i) => x.append(btn(`第 ${i} 站 ${s.zh}${stamped(i) ? ic('ok') : ''}`, () => goStation(i), 'w')))));
    if (stamps() < 6) { b.append(el(`<p class="mute">再蓋 ${6 - stamps()} 個章，就能領取導覽員證書。</p>`)); }
    else { const l = el('<label class="f">證書上的名字<input type="text" maxlength="30"></label>'), i = l.querySelector('input'), slot = el('<div></div>'); i.value = S.name; b.append(l, row(btn('製作證書', () => { S.name = i.value.trim(); if (!S.name) { toast('先輸入名字'); i.focus(); return; } save(); slot.replaceChildren(cert(S.name)); const a = el('<a class="b p" style="margin-top:10px;text-decoration:none" download="Liberty-Guide.png">下載證書</a>'); a.href = slot.firstChild.src; slot.append(el('<p class="mute">長按圖片也能儲存。</p>'), a); setSize(.93); setTimeout(() => body.scrollTo({ top: slot.offsetTop - body.offsetTop - 10, behavior: 'smooth' }), 400); }, 'g')), slot); }
    const rs = btn('清除進度', x => { if (x.dataset.s) { try { localStorage.removeItem(KEY); } catch { } location.reload(); } else { x.dataset.s = 1; x.textContent = '再按一次，確定清除'; } }); b.append(row(rs));
  });
}
function cert(name) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1280; const x = c.getContext('2d'); x.fillStyle = '#0b2a3c'; x.fillRect(0, 0, 900, 1280); x.strokeStyle = '#f2b33d'; x.lineWidth = 6; x.strokeRect(44, 44, 812, 1192); x.textAlign = 'center';
  const T = (t, y, f, col) => { x.font = f; x.fillStyle = col; x.fillText(t, 450, y, 760); }; x.save(); x.translate(450, 300); x.fillStyle = '#74b7a1'; for (let i = 0; i < 7; i++) { x.save(); x.rotate((i - 3) * .42); x.beginPath(); x.moveTo(-15, -70); x.lineTo(0, -185); x.lineTo(15, -70); x.fill(); x.restore(); } x.beginPath(); x.arc(0, 0, 78, Math.PI, 0); x.fill(); x.fillRect(-92, 0, 184, 26); x.restore();
  T('Liberty Guide', 470, '700 84px Georgia,serif', '#fff'); T('自由島導覽員證書', 535, '500 34px "Noto Sans TC","Microsoft JhengHei",sans-serif', '#cfe0e4'); T(name, 720, '700 72px Georgia,"Noto Sans TC","Microsoft JhengHei",serif', '#f2b33d'); T('completed all six stops of the Liberty Island tour.', 800, 'italic 32px Georgia,serif', '#fff');
  T(`單字 ${S.seen.length}/17　開口 ${S.speak} 次　測驗 ${S.best === null ? '未作答' : S.best + '/8'}`, 930, '500 32px "Noto Sans TC","Microsoft JhengHei",sans-serif', '#cfe0e4'); T('Built for Freedom', 1110, '700 34px Georgia,serif', '#f2b33d'); T(new Date().toLocaleDateString('zh-TW'), 1160, '400 28px "Noto Sans TC","Microsoft JhengHei",sans-serif', '#cfe0e4'); const im = new Image(); im.id = 'cert'; im.alt = `${name} 的導覽員證書`; im.src = c.toDataURL('image/png'); return im;
}
function openMenu() {
  open('教材選單', '', b => {
    const g = el('<div class="grid"></div>');
    [['book', '課文朗讀', '五段課文', openReading], ['card', '17 個單字', `記住 ${S.known.length} 個`, openWords], ['pen', '片語與句型', '五片語、三句型', openLab], ['star', '部位象徵', `探索 ${S.sym.length}/6`, openSymbols], ['mic', '口說導覽', '四段跟讀', openSpeak], ['quiz', '結業測驗', S.best === null ? '八題' : `最佳 ${S.best}/8`, openFinal], ['info', '資料館', '歷史與人物', openBook], ['medal', '學習成果', `蓋章 ${stamps()}/6`, openResult]].forEach(([i, t, s, f]) => { const n = el(`<button class="tile">${ic(i)}<span>${t}<small>${s}</small></span></button>`); n.onclick = f; g.append(n); }); b.append(g);
  }, { h: Math.min(.74, 520 / stage.clientHeight) });
}

/* ---------- 事件 ---------- */
$('#prev').innerHTML = ic('l'); $('#next').innerHTML = ic('r'); $('#menuB').innerHTML = ic('menu'); $('#homeB').innerHTML = ic('home'); $('#sceneB').innerHTML = ic('sun'); $('#closeB').innerHTML = ic('x'); $('#sizeB').innerHTML = ic('size');
$('#prev').onclick = () => goStation(S.cur - 1); $('#next').onclick = () => goStation(S.cur + 1); $('#chip').onclick = () => openStation(S.cur); $('#menuB').onclick = openMenu; $('#sceneB').onclick = openScene; $('#prog').onclick = openResult;
$('#homeB').onclick = () => { close(); hidePeek(); reset3D(); G.flyTo('overview'); };
$('#closeB').onclick = close; $('#sizeB').onclick = () => setSize(size > .8 ? .56 : .93);
addEventListener('keydown', e => { if (e.key === 'Escape') { if (sheet.classList.contains('on')) close(); else hidePeek(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
{ // 拖曳抽屜
  const g = $('#grab'); let y0 = 0, h0 = 0, on = false, t0 = 0;
  g.addEventListener('pointerdown', e => { if (side || e.target.closest('button')) return; on = true; y0 = e.clientY; h0 = size; t0 = e.timeStamp; g.setPointerCapture(e.pointerId); sheet.classList.add('drag'); });
  g.addEventListener('pointermove', e => { if (on) sheet.style.height = Math.max(.1, Math.min(.95, h0 + (y0 - e.clientY) / stage.clientHeight)) * 100 + '%'; });
  const end = e => { if (!on) return; on = false; sheet.classList.remove('drag'); const d = (y0 - e.clientY) / stage.clientHeight, v = d / Math.max(1, e.timeStamp - t0) * 1000, h = h0 + d; if (e.type === 'pointercancel') setSize(h0); else if (v < -1.1 && h0 < .8 || h < .36) close(); else setSize(v > .8 || h > .74 ? .93 : .56); };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
}
{ // 點空白處收起
  let p = null; const c = $('#gl'); c.addEventListener('pointerdown', e => p = [e.clientX, e.clientY]); c.addEventListener('pointerup', e => { if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < 8) { close(); hidePeek(); } p = null; });
}
const start = () => { document.body.classList.remove('intro'); $('#intro').classList.add('off'); applyInset(); };
$('#go').onclick = () => { start(); goStation(reachable(S.cur) ? S.cur : 0); };
$('#free').onclick = () => { start(); G.flyTo('overview'); toast(matchMedia('(pointer:fine)').matches ? '拖曳旋轉，滾輪縮放，點光點看部位' : '單指旋轉，雙指縮放，點光點看部位'); };
paintHud();
window.__app = { G, S };
