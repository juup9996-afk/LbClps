import { STRINGS } from './i18n.js';
import { icon } from './icons.js';
import { Store, LS } from './store.js';

/* ================================================================ prefs (per device) */
const PREFS_KEY = 'fs.prefs';
const DEFAULT_PREFS = {
  theme: 'dark', accent: '#3b82f6', radius: 22, layout: 'stack', nav: 'bottom', density: 'normal',
  uiLang: 'de', videoLang: 'en',
  showOverlay: true, defaultPrivacy: 'PUBLIC_TO_EVERYONE', defaultMode: 'direct', volume: 1,
};
// iOS ignores video.volume (only the hardware buttons work) -> hide the slider there
const VOLUME_OK = (() => { try { const a = document.createElement('audio'); a.volume = 0.5; return Math.abs(a.volume - 0.5) < 0.01; } catch { return false; } })();
let prefs = { ...DEFAULT_PREFS, ...JSON.parse(LS.get(PREFS_KEY) || '{}') };
const savePrefs = patch => { prefs = { ...prefs, ...patch }; LS.set(PREFS_KEY, JSON.stringify(prefs)); applyPrefs(); };
const ACCENTS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#fe2c55', '#f97316', '#22c55e', '#64748b'];

// English voices: same numbering as the voice sample reel (voice-samples.mp4)
const kok = (voice, name, region, q) => ({ key: voice, name, region, q, v: { provider: 'kokoro', voice, speed: region === 'UK' ? 0.92 : 0.9 } });
const VOICES = {
  en: [
    kok('af_heart', 'Heart', 'US', 'a'), kok('af_bella', 'Bella', 'US', 'a'), kok('af_nicole', 'Nicole', 'US', 'b'),
    kok('bf_emma', 'Emma', 'UK', 'b'), kok('af_aoede', 'Aoede', 'US', 'c'), kok('af_kore', 'Kore', 'US', 'c'),
    kok('af_sarah', 'Sarah', 'US', 'c'), kok('af_alloy', 'Alloy', 'US', 'c'), kok('af_nova', 'Nova', 'US', 'c'),
    kok('af_sky', 'Sky', 'US', 'c'), kok('bf_isabella', 'Isabella', 'UK', 'c'),
  ],
  de: [
    { key: 'de-kerstin-low', name: 'Kerstin', note: 'ruhig, klar', v: { provider: 'piper', model: 'de-kerstin-low', length_scale: 1.12 } },
    { key: 'de-ramona-low', name: 'Ramona', note: 'weich', v: { provider: 'piper', model: 'de-ramona-low', length_scale: 1.1 } },
    { key: 'de-eva_k-x-low', name: 'Eva', note: 'hell', v: { provider: 'piper', model: 'de-eva_k-x-low', length_scale: 1.1 } },
  ],
};
const MUSIC = ['none', 'calm', 'keys', 'pulse'];

/* Shared settings (state.json -> settings, synced to every device and read by Claude) */
const DEFAULT_SETTINGS = {
  brand: { name: 'Fact Drop', handle: '' },
  tiktok: { clientKey: '' },
  languages: ['en'],
  production: { times: ['08:00', '17:00'], tz: 'Europe/Berlin', length: 'short' },
  posting: { mode: 'swipe', times: ['12:00', '19:00'] },
  music: 'calm',
};
/** visibility + upload type: shared setting (the Autopilot posts without this device), per-device pref as fallback */
const postPrivacy = () => settings().posting.privacy || prefs.defaultPrivacy;
const postUpload = () => settings().posting.upload || prefs.defaultMode;
const DEFAULT_VOICE = { en: 'af_bella', de: 'de-kerstin-low' };  // owner's choice: voice 2 (Bella)
/** plan source: URL string or {title, url} – never let one bad entry break the whole plan */
function srcLink(x) {
  const u = typeof x === 'string' ? x : x?.url || ''; let host = '';
  try { host = new URL(u).hostname.replace('www.', ''); } catch { host = (typeof x === 'object' && x?.title) || u; }
  return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host)}</a>` : esc(host);
}
function settings() {
  const st = S.state.settings || {}; const d = DEFAULT_SETTINGS;
  return {
    brand: { ...d.brand, ...(st.brand || {}) }, languages: st.languages?.length ? st.languages : d.languages,
    production: { ...d.production, ...(st.production || {}) }, posting: { ...d.posting, ...(st.posting || {}) },
    music: st.music || d.music, voices: st.voices || {}, tiktok: { ...d.tiktok, ...(st.tiktok || {}) },
    speed: typeof st.speed === 'number' ? st.speed : 1, musicLevel: typeof st.musicLevel === 'number' ? st.musicLevel : -13,
    pauses: ['short', 'medium', 'long'].includes(st.pauses) ? st.pauses : 'short',
  };
}
const voiceKey = v => v?.model || v?.voice || '';
/** video length of a production slot: short (~30 s), long (> 1 min, TikTok Creator Rewards) or mixed (morning short, evening long) */
const isLongSlot = slot => { const l = settings().production.length; return l === 'long' || (l === 'mix' && slot === 2); };

/* ================================================================ helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const html = str => { const t = document.createElement('template'); t.innerHTML = str.trim(); return t.content.firstElementChild; };
const t = key => key.split('.').reduce((o, k) => o?.[k], STRINGS[prefs.uiLang]) ?? key.split('.').reduce((o, k) => o?.[k], STRINGS.de) ?? key;
const pickL = (obj, lang = prefs.uiLang) => (obj && typeof obj === 'object') ? (obj[lang] ?? obj.de ?? obj.en ?? '') : (obj ?? '');
const nowIso = () => new Date().toISOString();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function dayLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00'); const today = new Date(); today.setHours(12, 0, 0, 0);
  const diff = Math.round((d - today) / 864e5);
  if (diff === 0) return t('today'); if (diff === 1) return t('tomorrow'); if (diff === -1) return t('yesterday');
  return d.toLocaleDateString(prefs.uiLang === 'de' ? 'de-DE' : 'en-US', { weekday: 'long' });
}
const dateFmt = s => new Date(s + 'T12:00:00').toLocaleDateString(prefs.uiLang === 'de' ? 'de-DE' : 'en-US', { day: 'numeric', month: 'long' });
const timeFmt = iso => new Date(iso).toLocaleString(prefs.uiLang === 'de' ? 'de-DE' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });
const secs = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

function toast(msg, action) {
  $$('#toasts .toast').forEach(x => { if (x.dataset.msg === msg) x.remove(); });  // no stacks of identical toasts
  const el = html(`<div class="toast"><span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}</div>`);
  el.dataset.msg = msg;
  if (action) el.querySelector('button').onclick = () => { action.fn(); el.remove(); };
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), action ? 6000 : 3200);
}

/* ================================================================ app state */
const S = {
  config: {}, store: null, videos: [], plan: { items: [], ideas: [] },
  state: { items: {}, settings: {}, requests: [] }, log: { items: {} }, account: null,
  view: 'swipe', muted: true, lastDecision: null, refreshing: false,
};

function videoById(id) { return S.videos.find(v => v.id === id); }
function langOf(v, lang = prefs.videoLang) { return v?.langs?.[lang] ? lang : Object.keys(v?.langs || {})[0]; }
function mediaUrl(path) { return path; }
function rawUrl(path) { return S.store.owner && S.store.repo ? `https://raw.githubusercontent.com/${S.store.owner}/${S.store.repo}/${S.store.branch}/${S.store.docsDir}/${path}` : path; }

/** Combined status of a video: decision from state.json + upload status from publish-log.json */
function statusOf(id) {
  const it = S.state.items?.[id]; const lg = S.log.items?.[id];
  // owner tapped "Ist angekommen": the draft is in the TikTok app, whatever TikTok's status check says
  if (lg && it?.arrivedAt && it.arrivedAt > (lg.at || '') && it.arrivedAt >= (it.retryAt || '') && !['published', 'inbox'].includes(lg.status)) return 'inbox';
  if (lg && (!it?.retryAt || (lg.at || '') > it.retryAt)) {
    if (lg.status === 'published') return 'published';
    if (lg.status === 'inbox') return 'inbox';
    if (lg.status === 'failed') return 'failed';
    if (['uploading', 'processing'].includes(lg.status)) return 'publishing';
  }
  if (!it) return 'pending';
  return it.status || 'pending';
}
const revisionOf = id => S.videos.find(v => v.revisionOf === id);
/** newest version of a video (follows revisions: r2, r3 …) */
function latestVersion(id) { let v = videoById(id), r; while (v && (r = revisionOf(v.id))) v = r; return v; }
const hasFeedback = it => !!(it?.feedback && ((it.feedback.text || '').trim() || (it.feedback.tags || []).length));
/** Claude only reworks rejected videos the owner wrote feedback for */
const waitsForRework = v => statusOf(v.id) === 'rejected' && !revisionOf(v.id) && hasFeedback(S.state.items?.[v.id]);

/* ---------------------------------------------------------------- operations (applied locally + remotely) */
function applyOp(st, op) {
  st.items ||= {}; st.settings ||= {}; st.requests ||= []; st.createRequests ||= [];
  const it = (st.items[op.id] ||= {});
  switch (op.type) {
    case 'decide':
      Object.assign(it, { status: op.status, decidedAt: op.at, updatedAt: op.at });
      if (op.post) { it.post = op.post; it.queuedAt = op.at; }
      if (op.feedback) it.feedback = op.feedback;
      if (op.retry) it.retryAt = op.at;
      break;
    case 'feedback': it.feedback = op.feedback; it.updatedAt = op.at; if (!it.status) it.status = 'rejected'; break;
    case 'status': it.status = op.status; it.updatedAt = op.at; if (op.retry) it.retryAt = op.at; break;
    case 'arrived': it.arrivedAt = op.at; break;
    case 'clear': delete st.items[op.id]; break;
    case 'request':
      st.requests.push({ text: op.text, at: op.at, ...(op.place ? { place: op.place } : {}), ...(op.postAt ? { postAt: op.postAt } : {}) });
      if (op.create) st.createRequests.push({ id: wishId(op.at), at: op.at, requestAt: op.at, text: op.text });
      delete st.items[op.id]; break;
    case 'removeRequest':
      st.requests = st.requests.filter(r => r.at !== op.at); st.createRequests = st.createRequests.filter(c => c.requestAt !== op.at);
      delete st.items[op.id]; break;
    case 'placeRequest': {
      const r = st.requests.find(x => x.at === op.reqAt);
      if (r) { if (op.place) r.place = op.place; else delete r.place; if (op.postAt !== undefined) { if (op.postAt) r.postAt = op.postAt; else delete r.postAt; } }
      delete st.items[op.id]; break;
    }
    case 'trends': st.trends = { ...(st.trends || {}), ...(op.text !== undefined ? { text: op.text } : {}), ...(op.images ? { images: op.images } : {}), at: op.at }; delete st.items[op.id]; break;
    case 'wishPostAt': { const r = st.requests.find(x => x.at === op.reqAt); if (r) { if (op.when) r.postAt = op.when; else delete r.postAt; } delete st.items[op.id]; break; }
    case 'createRequest': {
      const r = st.requests.find(x => x.at === op.reqAt);
      if (r) { st.createRequests = st.createRequests.filter(c => c.requestAt !== r.at); st.createRequests.push({ id: wishId(r.at), at: op.at, requestAt: r.at, text: r.text }); }
      delete st.items[op.id]; break;
    }
    case 'createNow': st.createRequests = st.createRequests.filter(r => r.id !== op.planId); st.createRequests.push({ id: op.planId, at: op.at }); delete st.items[op.id]; break;
    case 'ideaRequest': st.ideaRequests = [...(st.ideaRequests || []), { at: op.at }].slice(-30); delete st.items[op.id]; break;
    case 'cancelCreate': st.createRequests = st.createRequests.filter(r => r.id !== op.planId); delete st.items[op.id]; break;
    case 'postAt': st.postAt ||= {}; if (op.when) st.postAt[op.planId] = op.when; else delete st.postAt[op.planId]; delete st.items[op.id]; break;
    case 'planOrder': st.planOrder = { ids: op.ids, at: op.at }; delete st.items[op.id]; break;
    case 'planRemove':
      st.planRemoved = [...(st.planRemoved || []).filter(r => r.id !== op.planId), { id: op.planId, at: op.at }];
      st.createRequests = st.createRequests.filter(r => r.id !== op.planId); if (st.postAt) delete st.postAt[op.planId];
      delete st.items[op.id]; break;
    case 'voices': st.settings.voices = { ...(st.settings.voices || {}), ...op.voices }; delete st.items[op.id]; break;
    case 'settings':
      for (const [k, v] of Object.entries(op.patch)) st.settings[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? { ...(st.settings[k] || {}), ...v } : v;
      delete st.items[op.id]; break;
  }
  if (st.items[op.id] && !Object.keys(st.items[op.id]).length) delete st.items[op.id];
  return st;
}
async function commit(op, message, { quiet = false } = {}) {
  op.at ||= nowIso();
  applyOp(S.state, structuredClone(op));
  if (quiet) updateBadges(); else render();  // quiet: the live studio must keep playing
  try { await S.store.updateState(st => applyOp(st, structuredClone(op)), message); }
  catch (e) { console.error(e); toast(`${t('errSave')}: ${e.message}`); }
}

/* ================================================================ theme / prefs */
function applyPrefs() {
  const root = document.documentElement;
  const theme = prefs.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : prefs.theme;
  root.dataset.theme = theme; root.dataset.nav = prefs.nav; root.dataset.density = prefs.density; root.lang = prefs.uiLang;
  root.style.setProperty('--accent', prefs.accent);
  root.style.setProperty('--r', prefs.radius + 'px');
  // readable text on the accent color
  const c = prefs.accent.replace('#', ''); const [r, g, b] = [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16));
  root.style.setProperty('--accent-ink', (0.299 * r + 0.587 * g + 0.114 * b) > 170 ? '#0b1220' : '#ffffff');
  $('meta[name=theme-color]')?.setAttribute('content', theme === 'light' ? '#f3f5fa' : '#0a0e16');
}

/* ================================================================ shell */
function renderShell() {
  const app = $('#app');
  app.innerHTML = `
    <header class="topbar">
      <div class="brand"><div class="logo">${icon('sparkles', 19)}</div><span>${esc(settings().brand.name || S.config.appName || t('appName'))}</span></div>
      <div class="spacer"></div>
      <button class="sync-pill" id="syncPill" data-s="${S.store.status}" title="${t('syncNow')}"><span class="dot"></span><span class="txt">${syncText()}</span></button>
      <button class="icon-btn" id="settingsBtn" aria-label="${t('settings')}">${icon('settings', 20)}</button>
    </header>
    ${prefs.nav === 'top' ? navHtml() : ''}
    <main id="view"></main>
    ${prefs.nav === 'bottom' ? navHtml() : ''}
    <div class="toasts" id="toasts"></div>`;
  $('#settingsBtn').onclick = openSettings;
  $('#syncPill').onclick = () => refresh(true);
  $$('.nav button').forEach(b => b.onclick = () => { S.view = b.dataset.view; renderShell(); render(); });
}
function navHtml() {
  const pending = S.videos.filter(v => statusOf(v.id) === 'pending').length;
  const improve = S.videos.filter(waitsForRework).length;
  const tab = (view, ic, label, badge) => `<button data-view="${view}" class="${S.view === view ? 'active' : ''}">${icon(ic, 20)}<span>${label}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
  return `<nav class="nav">${tab('swipe', 'layers', t('tabSwipe'), pending)}${tab('plan', 'calendar-days', t('tabPlan'))}${tab('improve', 'wrench', t('tabImprove'), improve)}${tab('published', 'send', t('tabPublished'))}${tab('analysis', 'chart-column', t('tabAnalysis'))}${tab('studio', 'clapperboard', t('tabStudio'))}</nav>`;
}
function syncText() {
  const s = S.store.status;
  if (S.store.mode === 'device') return t('deviceOnly');
  return s === 'busy' ? t('syncing') : s === 'error' ? t('offline') : t('synced');
}
function updateBadges() {
  const pending = S.videos.filter(v => statusOf(v.id) === 'pending').length;
  const improve = S.videos.filter(waitsForRework).length;
  const set = (view, n) => { const b = $(`.nav button[data-view=${view}]`); if (!b) return; let el = b.querySelector('.badge'); if (!n) { el?.remove(); return; } if (!el) { el = html('<span class="badge"></span>'); b.appendChild(el); } el.textContent = n; };
  set('swipe', pending); set('improve', improve);
}

function render() {
  const view = $('#view'); if (!view) return;
  if (S.view !== 'studio') stopStudio();
  updateBadges();
  const banner = S.store.mode === 'device' ? `<div class="banner">${icon('info', 18)}<span>${t('readOnly')}</span><button class="btn sm primary" id="bannerConnect">${icon('link', 16)}GitHub</button></div>` : '';
  if (S.view === 'swipe') renderSwipe(view, banner);
  else if (S.view === 'plan') renderPlan(view);
  else if (S.view === 'improve') renderImprove(view);
  else if (S.view === 'studio') renderStudio(view);
  else if (S.view === 'analysis') renderAnalysis(view);
  else renderPublished(view);
  $('#bannerConnect')?.addEventListener('click', () => openSettings('connection'));
}

/* ================================================================ swipe view */
function queue() {
  return S.videos.filter(v => statusOf(v.id) === 'pending').sort((a, b) => (a.date || '').localeCompare(b.date || '') || String(a.slot).localeCompare(String(b.slot)));
}

function renderSwipe(view, banner) {
  const q = queue();
  if (!q.length) {
    const next = planSchedule().find(x => !x.p.wish);
    view.innerHTML = `${banner}<div class="empty"><div class="big-ic">${icon('party-popper', 30)}</div><h2>${t('emptyTitle')}</h2>
      <p class="muted">${next ? t('emptyText') : t('emptyNoPlan')}</p>
      ${next ? `<p><b>${esc(pickL(next.p.topic))}</b><br><span class="muted">${dayLabel(next.date)}, ${esc(settings().production.times[next.slot - 1] || '')}</span></p><button class="btn" id="toPlan">${icon('calendar-days', 18)}${t('tabPlan')}</button>` : ''}</div>`;
    $('#toPlan')?.addEventListener('click', () => { S.view = 'plan'; renderShell(); render(); });
    return;
  }
  if (prefs.layout === 'grid') return renderGrid(view, banner, q);
  view.innerHTML = `${banner}<div class="swipe-wrap${banner ? ' has-banner' : ''}">
      <div class="stack" id="stack"></div>
      <div class="actions">
        <button class="round small" id="undoBtn" title="${t('undo')}" ${S.lastDecision ? '' : 'disabled style="opacity:.35"'}>${icon('undo-2', 22)}</button>
        <button class="round big nope" id="nopeBtn" title="${t('nope')} (←)">${icon('x', 34)}</button>
        <button class="round big yes" id="yesBtn" title="${t('match')} (→)">${icon('heart', 32)}</button>
        <button class="round small" id="infoBtn" title="${t('summary')}">${icon('info', 22)}</button>
      </div>
    </div>`;
  const stack = $('#stack');
  if (q[1]) stack.appendChild(buildCard(q[1], true));
  const top = buildCard(q[0], false); stack.appendChild(top);
  $('#nopeBtn').onclick = () => flyOut(top, -1);
  $('#yesBtn').onclick = () => flyOut(top, 1);
  $('#infoBtn').onclick = () => toggleInfo(top);
  $('#undoBtn').onclick = undo;
}

function buildCard(v, back) {
  const lang = langOf(v); const L = v.langs[lang];
  const autoAt = back ? null : autoPlan()[v.id]; const ownAt = autoAt && ownTimes()[v.id];
  const card = html(`<div class="card ${back ? 'back' : ''}" data-id="${v.id}">
      ${back ? `<img class="cover" src="${mediaUrl(L.cover)}" alt="">` : `<video playsinline loop ${S.muted ? 'muted' : ''} preload="auto" poster="${mediaUrl(L.cover)}" src="${mediaUrl(L.video)}"></video>`}
      <div class="stamp yes">${t('stampMatch')}</div><div class="stamp no">${t('stampNope')}</div>
      <div class="top-ctrls">
        <button class="glass wide lang-btn">${icon('languages', 15)}${lang.toUpperCase()}</button>
        ${back ? '' : `<div class="media-ctrls ${VOLUME_OK ? '' : 'no-vol'}">
          <button class="pp-btn" aria-label="${t('pause')}" title="${t('pause')} (Leertaste)">${icon('pause', 18)}</button>
          <button class="mute-btn" aria-label="mute" title="${t('mute')} (M)">${icon(volIcon(), 18)}</button>
          <input class="vol" type="range" min="0" max="1" step="0.05" value="${S.muted ? 0 : prefs.volume}" aria-label="${t('volume')}" title="${t('volume')} (↑ ↓)">
        </div>`}
      </div>
      <div class="pp-flash">${icon('play', 38)}</div>
      <div class="shade"></div>
      <div class="meta">
        <span class="chip">${esc(pickL(v.category))}</span>
        <h3>${esc(pickL(v.topic))}</h3>
        <div class="sub"><span>${dayLabel(v.date)} · ${v.slot === 2 ? t('slot2') : t('slot1')}</span><span>${secs(L.duration || 0)}</span>${v.version > 1 ? `<span>${t('version')} ${v.version}</span>` : ''}</div>
        ${autoAt ? `<div class="auto-note">${icon(ownAt ? 'calendar-clock' : 'timer', 14)}<span>${t(ownAt ? 'ownAt' : 'autoAt').replace('{time}', autoWhen(autoAt))}</span></div>` : ''}
      </div>
      <div class="seek"><div class="progress"><i></i></div></div>
    </div>`);
  if (back) return card;
  const video = card.querySelector('video');
  video.addEventListener('error', () => { if (!video.dataset.fallback) { video.dataset.fallback = 1; video.src = rawUrl(L.video); } }, { once: false });
  video.addEventListener('timeupdate', () => { card.classList.toggle('playing', video.currentTime > 3 && video.currentTime < (video.duration || 99) - 0.5);
    card.querySelector('.progress i').style.width = (video.currentTime / (video.duration || 1) * 100) + '%'; });
  video.volume = prefs.volume;
  video.addEventListener('play', () => syncPlay(card));
  video.addEventListener('pause', () => syncPlay(card));
  video.play().catch(() => {});
  card.querySelector('.mute-btn').onclick = e => { e.stopPropagation(); toggleMute(card); };
  card.querySelector('.pp-btn').onclick = e => { e.stopPropagation(); togglePlay(card); };
  const vol = card.querySelector('.vol');
  vol.style.setProperty('--v', (vol.value * 100) + '%');
  vol.oninput = () => setVolume(card, +vol.value);
  vol.onchange = () => savePrefs({ volume: +vol.value || prefs.volume });
  // seek: tap or drag on the progress bar
  const seek = card.querySelector('.seek'); let seeking = false;
  const seekTo = e => { const r = seek.getBoundingClientRect(); const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); if (video.duration) video.currentTime = f * video.duration; card.querySelector('.progress i').style.width = (f * 100) + '%'; };
  seek.addEventListener('pointerdown', e => { e.stopPropagation(); seeking = true; seek.setPointerCapture(e.pointerId); seekTo(e); });
  seek.addEventListener('pointermove', e => { if (seeking) seekTo(e); });
  seek.addEventListener('pointerup', () => { seeking = false; });
  card.querySelector('.lang-btn').onclick = e => {
    e.stopPropagation();
    const other = Object.keys(v.langs).find(l => l !== lang); if (!other) return;
    savePrefs({ videoLang: other }); render();
  };
  attachDrag(card);
  return card;
}
function volIcon() { return S.muted || !prefs.volume ? 'volume-x' : prefs.volume < 0.5 ? 'volume-1' : 'volume-2'; }
function syncVolumeUi(card) {
  const b = card.querySelector('.mute-btn'); if (b) b.innerHTML = icon(volIcon(), 18);
  const s = card.querySelector('.vol'); if (s) { s.value = S.muted ? 0 : prefs.volume; s.style.setProperty('--v', (s.value * 100) + '%'); }
}
function toggleMute(card) {
  const v = card.querySelector('video'); if (!v) return;
  S.muted = !S.muted;
  if (!S.muted && prefs.volume < 0.05) savePrefs({ volume: 0.6 });
  v.volume = prefs.volume; v.muted = S.muted; if (!S.muted && v.paused && !card.classList.contains('paused')) v.play().catch(() => {});
  syncVolumeUi(card);
}
function setVolume(card, x) {
  const v = card.querySelector('video'); if (!v) return;
  prefs.volume = x; v.volume = x;
  S.muted = x === 0; v.muted = S.muted;
  syncVolumeUi(card);
}
function togglePlay(card) {
  const v = card.querySelector('video'); if (!v) return;
  if (v.paused) v.play().catch(() => {}); else v.pause();
}
function syncPlay(card) {
  const v = card.querySelector('video'); const paused = v.paused;
  card.classList.toggle('paused', paused);
  if (paused) card.classList.remove('playing');
  const b = card.querySelector('.pp-btn'); if (b) { b.innerHTML = icon(paused ? 'play' : 'pause', 18); b.setAttribute('aria-label', paused ? t('play') : t('pause')); }
}
function toggleInfo(card) {
  const ex = card.querySelector('.info-panel'); if (ex) { ex.remove(); return; }
  const v = videoById(card.dataset.id); const lang = langOf(v); const L = v.langs[lang];
  const p = html(`<div class="info-panel"><h4>${t('summary')}</h4><p>${esc(pickL(v.summary))}</p>
    <h4>Caption</h4><p>${esc(L.caption)}<br><span style="opacity:.7">${esc((L.hashtags || []).join(' '))}</span></p>
    <h4>${t('sources')}</h4>${(v.sources || []).map(s => `<p><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></p>`).join('') || '<p>–</p>'}
    ${L.sound ? `<h4>${t('trendSound')}</h4><p>${esc(soundName(L.sound))}${L.sound.note ? `<br><span style="opacity:.7">${esc(L.sound.note)}</span>` : ''}</p>` : ''}
    <p><button class="btn sm dl-btn">${icon('download', 15)}${t('download')}</button></p></div>`);
  p.querySelector('.dl-btn').onclick = e => { e.stopPropagation(); downloadVideo(v, lang); };
  p.onclick = e => { if (!e.target.closest('a, button')) p.remove(); };
  card.appendChild(p);
}

/** file of a video for download: GitHub Pages, or the release archive once the cleanup removed it from the site */
const videoFile = (v, lang) => v.archived ? v.langs[lang]?.archiveUrl : mediaUrl(v.langs[lang]?.video);
/** download a video – on phones via the share sheet ("Video sichern" puts it into Photos), else as a file */
async function downloadVideo(v, lang = langOf(v)) {
  const url = videoFile(v, lang); const name = `FactDrop-${v.id}-${lang}.mp4`;
  if (!url) { toast(t('downloadGone')); return; }
  if (!v.archived && navigator.canShare && matchMedia('(pointer: coarse)').matches) {
    try {
      toast(t('downloadPrep'));
      const file = new File([await (await fetch(url)).blob()], name, { type: 'video/mp4' });
      if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch (e) { if (e.name === 'AbortError') return; console.warn('share failed, falling back to download', e); }
  }
  const a = document.createElement('a'); a.href = url; a.download = name; a.target = '_blank'; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
}

function attachDrag(card) {
  let x0 = 0, y0 = 0, dx = 0, t0 = 0, dragging = false, pid = null;
  const yes = card.querySelector('.stamp.yes'), no = card.querySelector('.stamp.no');
  card.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a, input, .info-panel, .media-ctrls, .seek')) return;
    x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = performance.now(); dragging = true; pid = e.pointerId;
    card.style.transition = 'none';
  });
  card.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== pid) return;
    dx = e.clientX - x0; const dy = e.clientY - y0;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) card.setPointerCapture(pid);
    card.style.transform = `translate(${dx}px, ${dy * 0.15}px) rotate(${dx / 18}deg)`;
    yes.style.opacity = Math.max(0, Math.min(1, dx / 110)); no.style.opacity = Math.max(0, Math.min(1, -dx / 110));
  });
  const end = e => {
    if (!dragging || e.pointerId !== pid) return; dragging = false;
    const dt = performance.now() - t0; const vel = Math.abs(dx) / Math.max(dt, 1);
    if (Math.abs(dx) > 110 || (vel > 0.6 && Math.abs(dx) > 40)) flyOut(card, Math.sign(dx));
    else {
      card.style.transition = 'transform .35s cubic-bezier(.2,.9,.3,1.2)'; card.style.transform = ''; yes.style.opacity = 0; no.style.opacity = 0;
      if (Math.abs(dx) < 6 && dt < 350 && e.type === 'pointerup') togglePlay(card);  // tap = pause / play (like TikTok)
    }
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}

function flyOut(card, dir) {
  if (!card || card.dataset.gone) return;
  const id = card.dataset.id; const v = videoById(id);
  card.dataset.gone = 1;
  card.style.transition = 'transform .4s ease-in, opacity .4s'; card.style.transform = `translate(${dir * 130}vw, 40px) rotate(${dir * 30}deg)`;
  card.querySelector(dir > 0 ? '.stamp.yes' : '.stamp.no').style.opacity = 1;
  card.querySelector('video')?.pause();
  setTimeout(() => card.style.visibility = 'hidden', 420);
  setTimeout(() => {
    if (dir > 0) {
      if (prefs.showOverlay) openPost(v, { onCancel: () => render() });
      else queuePost(v, defaultPost(v));
    } else {
      S.lastDecision = { id };
      commit({ type: 'decide', id, status: 'rejected' }, `Abgelehnt: ${id}`);
      openFeedback(v);
    }
  }, 260);
}

async function undo() {
  const d = S.lastDecision; if (!d) return;
  S.lastDecision = null;
  await commit({ type: 'clear', id: d.id }, `Rückgängig: ${d.id}`);
}

function renderGrid(view, banner, q) {
  view.innerHTML = `${banner}<div class="vgrid">${q.map(v => { const L = v.langs[langOf(v)]; return `
    <div class="vtile" data-id="${v.id}"><video muted playsinline loop preload="metadata" poster="${mediaUrl(L.cover)}" src="${mediaUrl(L.video)}"></video>
      <div class="meta">${esc(pickL(v.topic))}<div class="acts"><button class="n" title="${t('nope')}">${icon('x', 20)}</button><button class="y" title="${t('match')}">${icon('heart', 19)}</button></div></div></div>`; }).join('')}</div>`;
  $$('.vtile').forEach(tile => {
    const v = videoById(tile.dataset.id); const vid = tile.querySelector('video');
    tile.onmouseenter = () => vid.play().catch(() => {}); tile.onmouseleave = () => vid.pause();
    vid.onclick = () => { vid.muted = !vid.muted; vid.paused ? vid.play() : null; };
    tile.querySelector('.y').onclick = () => prefs.showOverlay ? openPost(v) : queuePost(v, defaultPost(v));
    tile.querySelector('.n').onclick = () => { commit({ type: 'decide', id: v.id, status: 'rejected' }, `Abgelehnt: ${v.id}`); openFeedback(v); };
  });
}

/* ================================================================ feedback sheet */
function openFeedback(v, { edit = false } = {}) {
  const cur = S.state.items?.[v.id]?.feedback || { tags: [], text: '' };
  const tags = new Set(cur.tags || []);
  const sheet = openSheet(`
    <div class="sheet-head"><h2>${t('fbTitle')}</h2><button class="icon-btn" data-close>${icon('x', 18)}</button></div>
    <p class="muted" style="margin-top:-6px">${esc(pickL(v.topic))}</p>
    <div class="tagpick">${Object.entries(t('fbTags')).map(([k, l]) => `<button data-tag="${k}" class="${tags.has(k) ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
    <textarea class="textarea" id="fbText" placeholder="${esc(t('fbPlaceholder'))}">${esc(cur.text || '')}</textarea>
    <p class="muted" style="font-size:13px">${t('fbHint')}</p>
    <div style="display:flex;gap:10px;margin-top:14px">
      <button class="btn" data-close style="flex:1">${edit ? t('cancel') : t('skip')}</button>
      <button class="btn primary" id="fbSave" style="flex:2">${icon('check', 18)}${t('save')}</button>
    </div>`);
  $$('.tagpick button', sheet).forEach(b => b.onclick = () => { b.classList.toggle('on'); b.classList.contains('on') ? tags.add(b.dataset.tag) : tags.delete(b.dataset.tag); });
  $('#fbSave', sheet).onclick = () => {
    const text = $('#fbText', sheet).value.trim();
    closeSheet();
    commit({ type: 'feedback', id: v.id, feedback: { tags: [...tags], text, at: nowIso() } }, `Feedback: ${v.id}`);
    toast(t('fbSaved'));
  };
  if (!edit) toast(t('nope') + ': ' + pickL(v.topic).slice(0, 40), { label: t('undo'), fn: () => { closeSheet(); undo(); } });
}

/* ================================================================ sheets */
function openSheet(inner, cls = '') {
  closeSheet();
  const bd = html(`<div class="backdrop" id="sheetBd"><div class="sheet ${cls}"><div class="grabber"></div>${inner}</div></div>`);
  bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('[data-close]')) closeSheet(); });
  document.body.appendChild(bd);
  return bd.querySelector('.sheet');
}
function closeSheet() { $('#sheetBd')?.remove(); }

/* ================================================================ publish overlay */
function defaultPost(v, lang = langOf(v)) {
  const L = v.langs[lang];
  const opts = S.account?.privacyOptions;
  let privacy = postPrivacy();
  if (opts?.length && !opts.includes(privacy)) privacy = opts.includes('SELF_ONLY') ? 'SELF_ONLY' : opts[0];
  return {
    lang, description: L.caption || L.title || '', hashtags: [...(L.hashtags || [])], privacy,
    allowComments: !S.account?.commentDisabled, allowDuet: !S.account?.duetDisabled, allowStitch: !S.account?.stitchDisabled,
    aigc: true, disclose: false, yourBrand: false, branded: false, coverMs: v.coverMs || 1000, mode: postUpload(),
    scheduleAt: settings().posting.mode === 'time' ? nextPostSlot(v.id) : null,
  };
}
const slotKey = d => `${isoDay(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
/** own posting time per video from the Plan tab (state.postAt) – only for videos nobody has decided on yet (mirrors publish.py) */
function ownTimes() {
  const out = {}; const min = Date.now() - 12 * 3600e3;
  const add = (id, at) => { const d = new Date(at); if (!isNaN(d) && d.getTime() >= min && !S.state.items?.[id] && !S.log.items?.[id]) out[id] = d; };
  for (const r of S.state.requests || []) { const pl = r.postAt && wishPlanned(r); if (pl && !S.state.postAt?.[pl.id]) add(pl.id, r.postAt); }
  for (const [id, at] of Object.entries(S.state.postAt || {})) add(id, at);
  return out;
}
/** wish whose own posting time applies to this plan entry (set before Claude built the entry) */
const wishTimeFor = id => !S.state.postAt?.[id] && (S.state.requests || []).find(r => r.postAt && wishPlanned(r)?.id === id);
/** when each not-yet-rated video will go out if nobody swipes: own time (Plan tab), else Post = Zeit (Autopilot) */
function autoPlan() {
  const own = ownTimes(); const pendAll = queue().map(v => v.id); const out = {};
  for (const id of pendAll) if (own[id]) out[id] = own[id];
  const cfg = settings(); if (cfg.posting.mode !== 'time') return out;
  const times = [...new Set(cfg.posting.times || [])].filter(x => /^\d\d:\d\d$/.test(x)).sort();
  const pend = pendAll.filter(id => !own[id]); let n = 0;
  if (!times.length || !pend.length) return out;
  const used = S.log.slots || {};
  const taken = Object.values(S.state.items || {}).filter(it => it.status === 'queued' && it.post?.scheduleAt).map(it => new Date(it.post.scheduleAt).getTime())
    .concat(Object.values(own).map(d => d.getTime()));
  const from = Date.now() - 90 * 60e3;  // a missed time is still filled for 90 min (GitHub's timer is often late)
  for (let d = -1; d < 60 && n < pend.length; d++) for (const tm of times) {
    const [h, m] = tm.split(':').map(Number); const at = new Date(); at.setDate(at.getDate() + d); at.setHours(h, m, 0, 0);
    if (at.getTime() < from || used[slotKey(at)] || taken.some(x => Math.abs(x - at.getTime()) < 600e3)) continue;
    if (n >= pend.length) break;
    out[pend[n++]] = at;
  }
  return out;
}
/** sheet: own posting time for one plan item / video */
function openPostTime(id, wish = id ? wishTimeFor(id) : null) {
  const p = id && (S.plan.items || []).find(x => x.id === id); const v = id && videoById(id);
  const own = wish ? wish.postAt : S.state.postAt?.[id];
  const cur = own ? new Date(own) : id ? autoPlan()[id] : null;
  const local = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  const def = cur && cur > new Date() ? cur : (() => { const d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0); return d; })();
  const sheet = openSheet(`<div class="sheet-head"><h2>${t('postAtTitle')}</h2><button class="icon-btn" data-close>${icon('x', 20)}</button></div>
    <p class="muted" style="margin:-6px 0 14px">${esc(pickL((p || v)?.topic) || wish?.text || id)}</p>
    <div class="group"><div class="set-row col"><input class="input" type="datetime-local" id="ptAt" value="${local(def)}">
      <div class="seg" id="ptQuick">${[5, 15, 60].map(m => `<button data-m="${m}">${t('postAtIn').replace('{n}', m < 60 ? m + ' Min' : '1 h')}</button>`).join('')}</div></div></div>
    <p class="muted pt-hint">${v ? t('postAtHint') : t('postAtHintNoVideo')} ${t('postAtMode').replace('{mode}', postUpload() === 'inbox' ? t('postAtModeInbox') : t('postAtModeDirect'))}</p>
    <div class="pt-actions">
      ${own ? `<button class="btn" id="ptReset">${icon('rotate-ccw', 16)}${t('postAtReset')}</button>` : ''}
      <button class="btn primary" id="ptSave">${icon('check', 17)}${t('postAtSave')}</button></div>`);
  const inp = $('#ptAt', sheet);
  $$('#ptQuick button', sheet).forEach(b => b.onclick = () => { inp.value = local(new Date(Date.now() + b.dataset.m * 60e3)); });
  $('#ptSave', sheet).onclick = async () => {
    const d = new Date(inp.value); if (isNaN(d)) return;
    closeSheet();
    if (wish) await commit({ type: 'wishPostAt', id: '_req', reqAt: wish.at, when: d.toISOString() }, 'Eigene Posting-Zeit (Wunsch)');
    else await commit({ type: 'postAt', id: '_postAt', planId: id, when: d.toISOString() }, `Eigene Posting-Zeit: ${id}`);
    toast(t('postAtToast').replace('{time}', autoWhen(d))); kickDue();
  };
  $('#ptReset', sheet)?.addEventListener('click', async () => {
    closeSheet();
    if (wish) await commit({ type: 'wishPostAt', id: '_req', reqAt: wish.at, when: null }, 'Posting-Zeit zurückgesetzt (Wunsch)');
    else await commit({ type: 'postAt', id: '_postAt', planId: id, when: null }, `Posting-Zeit zurückgesetzt: ${id}`);
  });
}
/** while the site is open it acts as a timer, too: a due own time / posting time starts the upload right away */
function kickDue() {
  clearTimeout(S.kickTimer);
  const now = Date.now(); const plan = autoPlan(); let next = Infinity;
  const done = JSON.parse(sessionStorage.getItem('fs.kicked') || '[]');
  for (const [id, at] of Object.entries(plan)) {
    const key = `${id}@${at.toISOString()}`;
    if (at.getTime() > now) { next = Math.min(next, at.getTime()); continue; }
    if (done.includes(key) || S.log.items?.[id]) continue;
    done.push(key); sessionStorage.setItem('fs.kicked', JSON.stringify(done.slice(-50)));
    S.store.triggerPublish(id).then(() => setTimeout(refresh, 20000)).catch(e => console.warn('timer dispatch failed', e));
  }
  if (next < Infinity) S.kickTimer = setTimeout(kickDue, Math.min(next - now + 15e3, 2 ** 31 - 1));
}
function autoWhen(at) {
  if (at <= new Date()) return t('autoSoon');
  const dl = dayLabel(isoDay(at)); const day = [t('today'), t('tomorrow')].includes(dl) ? dl.toLowerCase() : dl;
  return `${day} ${t('atWord')} ${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}

/** next posting time (Settings -> Post = Zeit) that no other queued video occupies yet */
function nextPostSlot(exceptId) {
  const times = [...new Set(settings().posting.times || [])].filter(x => /^\d\d:\d\d$/.test(x)).sort();
  if (!times.length) return null;
  const taken = new Set(Object.entries(S.state.items || {})
    .filter(([id, it]) => id !== exceptId && it.post?.scheduleAt && statusOf(id) === 'queued')
    .map(([, it]) => new Date(it.post.scheduleAt).getTime()));
  const earliest = Date.now() + 5 * 60e3;
  for (let d = 0; d < 60; d++) for (const tm of times) {
    const [h, m] = tm.split(':').map(Number); const at = new Date(); at.setDate(at.getDate() + d); at.setHours(h, m, 0, 0);
    if (at.getTime() > earliest && !taken.has(at.getTime())) return at.toISOString();
  }
  return null;
}
const fullText = p => `${p.description.trim()}${p.hashtags.length ? '\n\n' + p.hashtags.join(' ') : ''}`;

function openPost(v, { onCancel, existing } = {}) {
  let post = existing ? { ...defaultPost(v), ...existing } : defaultPost(v);
  const opts0 = S.account?.privacyOptions;
  if (opts0?.length && !opts0.includes(post.privacy)) post.privacy = opts0.includes('SELF_ONLY') ? 'SELF_ONLY' : opts0[0];
  let edited = !!existing;
  const el = html(`<div class="post" id="postOverlay"></div>`);
  document.body.appendChild(el);
  const close = cancelled => { el.querySelector('video')?.pause(); el.remove(); document.removeEventListener('keydown', onKey); if (cancelled) onCancel?.(); };
  const onKey = e => { if (e.key === 'Escape') close(true); };
  document.addEventListener('keydown', onKey);

  const draw = () => {
    const L = v.langs[post.lang]; const acc = S.account;
    const text = fullText(post); const count = [...text].length;
    const privOpts = acc?.privacyOptions?.length ? acc.privacyOptions : ['PUBLIC_TO_EVERYONE', 'FOLLOWER_OF_CREATOR', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY'];
    const brandedBad = post.disclose && post.branded && post.privacy === 'SELF_ONLY';
    const sw = (id, on, dis) => `<label class="switch"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}><span></span></label>`;
    const localDT = post.scheduleAt ? new Date(new Date(post.scheduleAt).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
    el.innerHTML = `
      <div class="post-head"><button class="icon-btn" id="pBack" aria-label="${t('back')}">${icon('arrow-left', 20)}</button><h2>${t('postTitle')}</h2><span style="width:42px"></span></div>
      <div class="post-body"><div class="post-inner">
        <div class="post-preview">
          <div class="phone"><video id="pVideo" playsinline loop muted autoplay src="${mediaUrl(L.video)}" poster="${mediaUrl(L.cover)}"></video>
            <div class="ui"><div class="side"><span>${icon('heart', 20)}</span><span>${icon('message-circle', 20)}</span><span>${icon('send', 18)}</span></div>
            <div class="acc"><b>@${esc(acc?.username || acc?.nickname || 'dein_account')}</b>${esc(text.slice(0, 140))}${text.length > 140 ? '…' : ''}</div></div>
          </div>
          <div class="cover-pick"><div style="display:flex;justify-content:space-between;font-size:13px"><b>${t('postCoverPick')}</b><span class="muted" id="pCoverT">${(post.coverMs / 1000).toFixed(1)}s</span></div>
            <input type="range" id="pCover" min="0" max="${Math.floor((L.duration || 30) * 1000)}" step="100" value="${post.coverMs}"></div>
        </div>
        <div>
          <div class="group" style="padding:12px 16px"><div class="account">
            ${acc?.avatarUrl ? `<img src="${esc(acc.avatarUrl)}" alt="">` : `<div class="av">${icon('user', 20)}</div>`}
            <div style="flex:1"><b>${esc(acc?.nickname || t('notConnected'))}</b><div class="muted" style="font-size:13px">${acc ? '@' + esc(acc.username || '') : t('sTikTokMissingKey').split('(')[0]}</div></div>
            ${acc ? icon('badge-check', 20) : `<button class="btn sm" id="pConnect">${t('connectNow')}</button>`}
          </div></div>
          <div class="desc-wrap">
            <textarea id="pDesc" maxlength="2200" placeholder="${esc(t('postDescPh'))}">${esc(post.description)}</textarea>
            <button class="cover-btn" id="pCoverBtn"><img src="${mediaUrl(L.cover)}" alt=""><span>${t('postCover')}</span></button>
          </div>
          <div class="desc-tools">
            ${post.hashtags.map((h, i) => `<span class="hash-chip">${esc(h)}<button data-rm="${i}" aria-label="remove">${icon('x', 14)}</button></span>`).join('')}
            <input class="hash-add" id="pTag" placeholder="# ${esc(t('addTag'))}">
            <span class="count" style="${count > 2200 ? 'color:var(--nope)' : ''}">${count}/2200</span>
          </div>
          <div class="group post-rows" style="margin-top:16px">
            <div class="set-row"><span class="ic">${icon('languages', 20)}</span><span class="lbl">${t('postLang')}</span>
              <div class="seg" id="pLang">${Object.keys(v.langs).map(l => `<button data-v="${l}" class="${post.lang === l ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</div></div>
            ${post.mode === 'inbox' ? `<div class="set-row"><span class="ic">${icon('info', 20)}</span><span class="lbl"><small style="margin:0">${t('postInboxHint')}</small></span></div>` : ''}
            ${post.mode !== 'inbox' && acc?.privacyOptions?.includes('PUBLIC_TO_EVERYONE') ? `<div class="set-row"><span class="ic">${icon('info', 20)}</span><span class="lbl"><small style="margin:0">${t('postPublicHint')}</small></span></div>` : ''}
            <div class="${post.mode === 'inbox' ? 'dimmed' : ''}">
            <div class="set-row"><span class="ic">${icon('globe', 20)}</span><span class="lbl">${t('postWho')}</span>
              <select class="select" id="pPriv" style="width:auto;min-height:38px;padding:6px 12px">${privOpts.map(o => `<option value="${o}" ${post.privacy === o ? 'selected' : ''}>${esc(t('privacy.' + o))}</option>`).join('')}</select></div>
            <div class="set-row"><span class="ic">${icon('message-circle', 20)}</span><span class="lbl">${t('postComments')}</span>${sw('pCom', post.allowComments, acc?.commentDisabled)}</div>
            <div class="set-row"><span class="ic">${icon('users', 20)}</span><span class="lbl">${t('postDuet')}</span>${sw('pDuet', post.allowDuet, acc?.duetDisabled)}</div>
            <div class="set-row"><span class="ic">${icon('scissors', 20)}</span><span class="lbl">${t('postStitch')}</span>${sw('pStitch', post.allowStitch, acc?.stitchDisabled)}</div>
            </div>
            <div class="set-row"><span class="ic">${icon('bot', 20)}</span><span class="lbl">${t('postAigc')}</span>${sw('pAigc', post.aigc)}</div>
            <div class="set-row"><span class="ic">${icon('megaphone', 20)}</span><span class="lbl">${t('postDisclose')}</span>${sw('pDisc', post.disclose)}</div>
            ${post.disclose ? `
              <div class="set-row"><span class="ic"></span><span class="lbl">${t('postYourBrand')}</span>${sw('pYour', post.yourBrand)}</div>
              <div class="set-row"><span class="ic"></span><span class="lbl">${t('postBranded')}${brandedBad ? `<small style="color:var(--nope)">${t('postBrandedHint')}</small>` : ''}</span>${sw('pBrand', post.branded)}</div>` : ''}
            <div class="set-row"><span class="ic">${icon('clock', 20)}</span><span class="lbl">${t('postWhen')}</span>
              <div class="seg" id="pWhen"><button data-v="now" class="${!post.scheduleAt ? 'on' : ''}">${t('postNow')}</button><button data-v="later" class="${post.scheduleAt ? 'on' : ''}">${t('postLater')}</button></div></div>
            ${post.scheduleAt ? `<div class="set-row"><span class="ic"></span><input class="input" type="datetime-local" id="pAt" value="${localDT}"></div>` : ''}
            <div class="set-row"><span class="ic">${icon('upload', 20)}</span><span class="lbl">${t('postMode')}</span>
              <div class="seg" id="pMode"><button data-v="direct" class="${post.mode === 'direct' ? 'on' : ''}">${t('postModeDirect').split(' ')[0]}</button><button data-v="inbox" class="${post.mode === 'inbox' ? 'on' : ''}">${t('postDrafts')}</button></div></div>
          </div>
        </div>
      </div></div>
      <p class="consent">${t('postConsent')}</p>
      <div class="post-foot">
        <button class="btn" id="pDrafts">${icon('inbox', 18)}${t('postDrafts')}</button>
        <button class="btn primary" id="pPost" ${count > 2200 || brandedBad || !post.privacy ? 'disabled' : ''}>${icon('send', 18)}${t('postPost')}</button>
      </div>`;
    bind();
  };

  const bind = () => {
    const vid = $('#pVideo', el); vid.currentTime = post.coverMs / 1000; vid.play().catch(() => {});
    $('#pBack', el).onclick = () => close(true);
    $('#pConnect', el)?.addEventListener('click', () => { close(true); openSettings(); });
    $('#pDesc', el).oninput = e => { post.description = e.target.value; edited = true; const c = [...fullText(post)].length; $('.count', el).textContent = `${c}/2200`; $('#pPost', el).disabled = c > 2200; $('.acc', el).lastChild.textContent = fullText(post).slice(0, 140); };
    $$('[data-rm]', el).forEach(b => b.onclick = () => { post.hashtags.splice(+b.dataset.rm, 1); edited = true; draw(); });
    $('#pTag', el).onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === ',') {
        e.preventDefault(); let tag = e.target.value.trim().replace(/[#,\s]/g, ''); if (!tag) return;
        post.hashtags.push('#' + tag); edited = true; draw(); $('#pTag', el).focus();
      }
    };
    $$('#pLang button', el).forEach(b => b.onclick = () => {
      const lang = b.dataset.v; if (lang === post.lang) return;
      if (!edited) { const d = defaultPost(v, lang); post.description = d.description; post.hashtags = d.hashtags; }
      post.lang = lang; draw();
    });
    $('#pPriv', el).onchange = e => { post.privacy = e.target.value; draw(); };
    const tog = (id, key) => $(id, el)?.addEventListener('change', e => { post[key] = e.target.checked; draw(); });
    tog('#pCom', 'allowComments'); tog('#pDuet', 'allowDuet'); tog('#pStitch', 'allowStitch'); tog('#pAigc', 'aigc'); tog('#pDisc', 'disclose'); tog('#pYour', 'yourBrand'); tog('#pBrand', 'branded');
    $$('#pWhen button', el).forEach(b => b.onclick = () => {
      if (b.dataset.v === 'now') post.scheduleAt = null;
      else if (!post.scheduleAt) { const d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0); post.scheduleAt = d.toISOString(); }
      draw();
    });
    $('#pAt', el)?.addEventListener('change', e => { post.scheduleAt = e.target.value ? new Date(e.target.value).toISOString() : null; });
    $$('#pMode button', el).forEach(b => b.onclick = () => { post.mode = b.dataset.v; draw(); });
    const cover = $('#pCover', el);
    cover.oninput = () => { post.coverMs = +cover.value; vid.pause(); vid.currentTime = post.coverMs / 1000; $('#pCoverT', el).textContent = (post.coverMs / 1000).toFixed(1) + 's'; };
    cover.onchange = () => vid.play().catch(() => {});
    $('#pCoverBtn', el).onclick = () => cover.focus();
    $('#pPost', el).onclick = () => { close(false); queuePost(v, post); };
    $('#pDrafts', el).onclick = () => { close(false); queuePost(v, { ...post, mode: 'inbox' }); };
  };
  draw();
}

async function queuePost(v, post) {
  if (!post.disclose) { post.yourBrand = false; post.branded = false; }
  S.lastDecision = { id: v.id };
  await commit({ type: 'decide', id: v.id, status: 'queued', post: { ...post, text: fullText(post) }, retry: !!S.log.items?.[v.id] }, `Posten: ${v.id}`);
  if (S.store.mode === 'device') { toast(t('queuedLocalToast')); return; }
  toast(post.scheduleAt ? t('scheduledToast').replace('{time}', timeFmt(post.scheduleAt)) : t('queuedToast'), { label: t('undo'), fn: undo });
  try { if (!post.scheduleAt) await S.store.triggerPublish(v.id); } catch (e) { console.warn('dispatch failed, hourly fallback will pick it up', e); }
  schedulePoll();
}

/* ================================================================ plan view */
/** topic wishes (Plan → Themen-Wunsch / Ideen-Pool): "req-<timestamp>" is the id of a "create now" order for one */
const wishId = at => 'req-' + String(at).replace(/\D/g, '').slice(0, 14);
const wishPlanned = r => (S.plan.items || []).find(p => p.requestAt === r.at);
const wishOrder = r => (S.state.createRequests || []).find(c => c.requestAt === r.at);
const slotLabel = slot => `${settings().production.times[(slot || 1) - 1] || ''} · ${slot === 2 ? t('slot2') : t('slot1')}`;

/* The plan is a queue: open entries get the next production slots in their order. A video built early (test,
   "create now") never leaves a stale "today" behind – the rest just moves up. The owner changes the order with ↕
   (state.planOrder) or takes entries out (state.planRemoved); Claude keeps plan.json in step (generator/replan.py). */
const slotKeyOf = (d, s) => `${d}-${s}`;
const hhmm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
/** production slots from now on; a slot whose run already delivered a video (or is long over) is skipped */
function prodSlots(days = 60) {
  const times = settings().production.times; const now = Date.now(); const out = [];
  const made = S.videos.filter(v => !v.revisionOf && v.createdAt).map(v => new Date(v.createdAt).getTime());
  for (let d = 0; d < days; d++) times.forEach((tm, i) => {
    const [h, m] = tm.split(':').map(Number); const at = new Date(); at.setDate(at.getDate() + d); at.setHours(h, m, 0, 0);
    const t0 = at.getTime();
    if (now > t0 + 20 * 60e3 || made.some(x => Math.abs(x - t0) < 20 * 60e3)) return;
    out.push({ date: isoDay(at), slot: i + 1, at });
  });
  return out;
}
/** positions of the entries the owner sorted are refilled in the owner's order; all others stay where they are */
function mergeOrder(base, order) {
  const have = new Set(base); const known = [...new Set(order.filter(id => have.has(id)))]; const ks = new Set(known); let i = 0;
  return base.map(id => ks.has(id) ? known[i++] : id);
}
const removedIds = () => new Set((S.state.planRemoved || []).map(r => r.id));
const reqOf = p => p.requestAt && (S.state.requests || []).find(r => r.at === p.requestAt);
/** every open plan entry (and wish not built yet) on its production slot: [{date, slot, at, p, pinned}] */
function planSchedule() {
  const removed = removedIds();
  let open = (S.plan.items || []).map((p, i) => [p, i]).filter(([p]) => !videoById(p.id) && !removed.has(p.id))
    .sort((a, b) => (a[0].date || '').localeCompare(b[0].date || '') || (a[0].slot || 1) - (b[0].slot || 1) || a[1] - b[1]).map(([p]) => p);
  const po = S.state.planOrder;
  if (po?.at && (S.plan.orderAt || '') < po.at) { const by = Object.fromEntries(open.map(p => [p.id, p])); open = mergeOrder(open.map(p => p.id), po.ids || []).map(id => by[id]); }
  const slots = prodSlots(); const free = new Set(slots.map(s => slotKeyOf(s.date, s.slot)));
  const pinKey = r => r?.place && free.has(slotKeyOf(r.place.date, r.place.slot)) ? slotKeyOf(r.place.date, r.place.slot) : null;
  const pins = {}; const queue = []; const cards = [];
  // a wish the owner put on a slot keeps it; one ordered as a video (or whose slot is past) goes right to the front
  for (const r of S.state.requests || []) {
    if (wishPlanned(r)) continue;
    const order = wishOrder(r); if (!r.place && !order) continue;
    const card = { wish: r, id: order?.id || wishId(r.at) }; const k = pinKey(r);
    if (k && !pins[k]) pins[k] = card; else cards.push(card);
  }
  for (const p of open) { const k = pinKey(reqOf(p)); if (k && !pins[k]) pins[k] = p; else queue.push(p); }
  queue.unshift(...cards);
  const out = []; let qi = 0; let left = queue.length + Object.keys(pins).length;
  for (const s of slots) {
    if (!left) break;
    const pin = pins[slotKeyOf(s.date, s.slot)]; const p = pin || queue[qi++];
    if (!p) continue;
    out.push({ ...s, p, pinned: !!pin }); left--;
  }
  return out;
}

/** days in the plan can be folded (tap the day title); past days start folded. Choice is kept per device. */
const FOLD_KEY = 'fs.planFold';
const dayOpen = (d, today) => { const f = JSON.parse(LS.get(FOLD_KEY) || '{}'); return d in f ? f[d] : d >= today; };
function setDayOpen(d, open) {
  const f = JSON.parse(LS.get(FOLD_KEY) || '{}'); f[d] = open;
  const cut = isoDay(new Date(Date.now() - 14 * 864e5)); for (const k of Object.keys(f)) if (k < cut) delete f[k];
  LS.set(FOLD_KEY, JSON.stringify(f));
}

function renderPlan(view) {
  const today = isoDay(new Date()); const yesterday = isoDay(new Date(Date.now() - 864e5));
  const sched = planSchedule(); const removed = removedIds();
  const byDay = {};
  // built videos sit on the day they were really made, open entries on their coming production slot
  for (const p of S.plan.items || []) {
    const v = videoById(p.id); if (!v) continue;
    const made = v.createdAt ? new Date(v.createdAt) : null; const d = made ? isoDay(made) : p.date;
    if (d >= yesterday) (byDay[d] ||= []).push({ p, made, sort: made ? made.getTime() : 0 });
  }
  for (const x of sched) (byDay[x.date] ||= []).push({ p: x.p, x, sort: x.at.getTime() });
  const stChip = p => {
    const v = videoById(p.id); let st = p.status || 'planned';
    if (!v && (S.state.createRequests || []).some(r => r.id === p.id)) return `<span class="status warn">${icon('loader-circle', 13, 'spin')}${t('creating')}</span>`;
    let rev = null;
    if (v) {
      // a rejected video that was redone shows the state of its newest version (e.g. "Posted · version 2")
      const lv = latestVersion(p.id); if (lv && lv.id !== p.id) rev = lv;
      const s = statusOf((rev || v).id);
      st = s === 'published' || s === 'inbox' ? 'published' : s === 'queued' || s === 'publishing' ? 'queued' : s === 'rejected' || s === 'discarded' ? 'rejected' : rev && s === 'pending' ? 'review' : 'produced';
    }
    const cls = { produced: 'acc', published: 'ok', queued: 'warn', rejected: 'bad', researching: 'warn', review: 'warn' }[st] || '';
    return `<span class="status ${cls}">${esc(t('planStatus.' + st))}</span>${rev ? `<span class="chip rev-chip" title="${esc(t('revChipTitle'))}">${icon('refresh-cw', 12)}${t('revChip').replace('{n}', rev.version || 2)}</span>` : ''}`;
  };
  const cfg = settings(); const [ta, tb] = cfg.production.times; const plan = autoPlan();
  const lenChip = (p, slot = p.slot) => {
    const v = videoById(p.id); const d = v && v.langs[langOf(v)]?.duration;
    const long = d ? d > 60 : isLongSlot(slot || 1);
    return `<span class="chip len-chip ${long ? 'long' : ''}" title="${esc(t(long ? 'lenLongTitle' : 'lenShortTitle'))}">${icon('timer', 13)}${d ? secs(d) : t(long ? 'lenChipLong' : 'lenChipShort')}</span>`;
  };
  const postLine = cfg.posting.mode === 'time' ? t('planPostTime').replace('{times}', cfg.posting.times.join(' · ')) : t('planPostSwipe');
  const timeCol = e => e.made ? `<div class="time"><b>${hhmm(e.made)}</b><span>${t('madeLabel')}</span></div>`
    : `<div class="time"><b>${esc(cfg.production.times[e.x.slot - 1] || '')}</b><span>${e.x.slot === 2 ? t('slot2') : t('slot1')}</span>${e.x.pinned ? `<span class="pin" title="${esc(t('pinnedTitle'))}">${icon('pin', 13)}</span>` : ''}</div>`;
  const wishCard = e => { const p = e.p; const r = p.wish; const order = wishOrder(r); return `<div class="plan-card wish">
        ${timeCol(e)}
        <div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="chip wish-chip">${icon('lightbulb', 13)}${t('wishChip')}</span>${lenChip(p, e.x.slot)}
          ${order ? `<span class="status warn">${icon('loader-circle', 13, 'spin')}${t('creating')}</span>
              <button class="icon-btn sm create-btn" data-uncreate="${esc(order.id)}" title="${t('createCancel')}" aria-label="${t('createCancel')}">${icon('x', 15)}</button>`
            : `<span class="status warn">${t('wishPlacing')}</span><button class="btn sm create-btn" data-wishcreate="${esc(r.at)}">${icon('sparkles', 15)}${t('createNow')}</button>`}</div>
          <h3>${esc(r.text)}</h3>
          <div class="post-when ${r.postAt ? 'own' : ''}">${icon(r.postAt ? 'calendar-clock' : 'send', 14)}<span>${r.postAt ? t('postWhenOwn').replace('{time}', autoWhen(new Date(r.postAt))) : t(cfg.posting.mode === 'time' ? 'postWhenNext' : 'postWhenSwipe')}</span>
            <button class="btn sm" data-wishtime="${esc(r.at)}">${icon('clock', 14)}${r.postAt ? t('postAtChange') : t('postAtSet')}</button></div>
          <div class="post-when">${icon('bot', 14)}<span>${t(order ? 'wishOrderNote' : 'wishNote')}</span>
            ${r.place && !order ? `<button class="btn sm" data-wishplace="${esc(r.at)}">${icon('calendar-days', 14)}${t('wishMove')}</button>` : ''}</div>
        </div></div>`; };
  const planCard = (e, d) => { const p = e.p; const open = !!e.x; return `<div class="plan-card ${d < today ? 'done' : ''}">
        ${timeCol(e)}
        <div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="chip">${esc(pickL(p.category))}</span>${stChip(p)}
          ${p.requestAt ? `<span class="chip wish-chip">${icon('lightbulb', 13)}${t('wishChip')}</span>` : ''}
          ${p.trend ? `<span class="chip trend-chip" title="${esc(p.trend)}">${icon('flame', 13)}${t('trendChip')}</span>` : ''}${lenChip(p, e.x?.slot)}
          ${open ? `<span class="card-acts">${(S.state.createRequests || []).some(r => r.id === p.id)
            ? `<button class="icon-btn sm" data-uncreate="${esc(p.id)}" title="${t('createCancel')}" aria-label="${t('createCancel')}">${icon('x', 15)}</button>`
            : `<button class="btn sm" data-create="${esc(p.id)}">${icon('sparkles', 15)}${t('createNow')}</button>
               <button class="icon-btn sm" data-move="${esc(p.id)}" title="${t('moveBtn')}" aria-label="${t('moveBtn')}">${icon('arrow-up-down', 16)}</button>`}</span>` : ''}</div>
          <h3>${esc(pickL(p.topic))}</h3>${planPostLine(p, open, plan)}
          <dl><dt>${t('planFacts')}</dt><dd>${esc(p.facts || '')}</dd><dt>${t('planVisual')}</dt><dd>${esc(p.visualIdea || '')}</dd>
          ${(p.sources || []).length ? `<dt>${t('sources')}</dt><dd>${p.sources.map(srcLink).join(', ')}</dd>` : ''}</dl>
        </div></div>`; };
  const wishRow = r => {
    const planned = wishPlanned(r); const order = wishOrder(r); const w = planned && sched.find(x => x.p === planned);
    const state = planned ? `<span class="status ok">${icon('check', 13)}${w ? `${dayLabel(w.date)} · ${esc(slotLabel(w.slot))}` : esc(t('planStatus.produced'))}</span>`
      : order ? `<span class="status warn">${icon('loader-circle', 13, 'spin')}${t('creating')}</span>`
      : r.place ? `<span class="status acc">${icon('calendar-days', 13)}${dayLabel(r.place.date)} · ${esc(slotLabel(r.place.slot))}</span>` : '';
    const posted = planned && videoById(planned.id) && !['pending', 'queued'].includes(statusOf(planned.id));
    const ownLine = r.postAt && !posted ? `<span class="line own-time">${icon('calendar-clock', 13)} ${t('postWhenOwn').replace('{time}', autoWhen(new Date(r.postAt)))}</span>` : '';
    return `<div class="row-card wish-row"><div class="body"><b>${esc(r.text)}</b><span class="line">${timeFmt(r.at)}${state ? ' · ' + state : ''}</span>${ownLine}
      ${posted ? '' : `<div class="btns">${planned || order ? '' : `<button class="btn sm" data-wishplace="${esc(r.at)}">${icon('calendar-days', 15)}${r.place ? t('wishMove') : t('wishPlace')}</button>
        <button class="btn sm" data-wishcreate="${esc(r.at)}">${icon('sparkles', 15)}${t('wishCreate')}</button>`}
        <button class="btn sm" data-wishtime="${esc(r.at)}">${icon('clock', 15)}${r.postAt || (planned && ownTimes()[planned.id]) ? t('postAtChange') : t('postAtSet')}</button></div>`}</div>
      <button class="icon-btn" data-rmreq="${esc(r.at)}" title="${t('delete')}" aria-label="${t('delete')}">${icon('trash-2', 17)}</button></div>`;
  };
  const wanted = new Set((S.state.requests || []).map(r => r.text.trim().toLowerCase()));
  // topics the owner took out of the plan are back in the pool right away
  const outTopics = (S.plan.items || []).filter(p => removed.has(p.id) && !videoById(p.id)).map(p => p.topic?.de).filter(Boolean);
  // ideas: plain strings (older) or {de, en, why, src, at} – the ones Claude found after a tap on „Neue Idee“
  const ideaKeys = i => (typeof i === 'string' ? [i] : [i.de, i.en]).filter(Boolean).map(x => x.trim().toLowerCase());
  const seenIdea = new Set();
  const ideas = [...outTopics, ...(S.plan.ideas || [])].filter(i => {
    const k = ideaKeys(i); if (!k.length || k.some(x => wanted.has(x) || seenIdea.has(x))) return false;
    k.forEach(x => seenIdea.add(x)); return true;
  });
  const ideaWait = (S.state.ideaRequests || []).filter(r => r.at > (S.plan.ideasDoneAt || '')).length;
  const ideaChip = i => {
    const txt = typeof i === 'string' ? i : pickL(i); const why = typeof i === 'string' ? '' : pickL(i.why);
    const fresh = i.at && Date.now() - new Date(i.at) < 36 * 36e5;
    return `<button class="chip idea ${why ? 'rich' : ''}" data-idea="${esc(txt)}" data-why="${esc(why)}">${icon(fresh ? 'sparkles' : 'plus', 13)}
      <span class="idea-txt">${esc(txt)}${why ? `<small>${esc(why)}</small>` : ''}</span>${fresh ? `<span class="new-badge">${t('ideaNew')}</span>` : ''}</button>`;
  };
  view.innerHTML = `
    <div class="list"><div class="section-title">${icon('calendar-days', 16)}${t('planTitle')}</div>
      <div class="plan-note">${icon('clapperboard', 17)}<span>${t('planSchedule').replace('{a}', ta).replace('{b}', tb)} ${postLine} ${t('planQueueNote')}</span><button class="btn sm" id="planEdit">${icon('settings', 15)}</button></div></div>
    ${Object.keys(byDay).sort().map(d => { const open = dayOpen(d, today); const n = byDay[d].length; return `<div class="day ${open ? '' : 'folded'}">
      <button class="day-head" data-fold="${d}" aria-expanded="${open}"><b>${dayLabel(d)}</b><span class="muted">${dateFmt(d)}</span>
        <span class="day-sum">${t(n === 1 ? 'dayCount1' : 'dayCount').replace('{n}', n)}</span>${icon('chevron-right', 18)}</button>
      ${open ? byDay[d].sort((a, b) => a.sort - b.sort).map(e => e.p.wish ? wishCard(e) : planCard(e, d)).join('') : ''}</div>`; }).join('')}
    ${trendsBox()}
    <div class="list"><div class="section-title">${icon('lightbulb', 16)}${t('planRequest')}</div></div>
    <div class="request-box"><input class="input" id="reqIn" placeholder="${esc(t('planRequestPh'))}"><button class="btn primary" id="reqAdd" title="${t('planRequestAdd')}" aria-label="${t('planRequestAdd')}">${icon('plus', 18)}</button></div>
    ${(S.state.requests || []).length ? `<div class="list" style="margin-top:12px">${S.state.requests.map(wishRow).join('')}</div>` : ''}
    <div class="list"><div class="section-title">${icon('sparkles', 16)}${t('planIdeas')}
      <button class="btn sm idea-add" id="ideaAdd" title="${esc(t('ideaAddTitle'))}">${icon('plus', 15)}${t('ideaAdd')}</button></div></div>
    <p class="muted ideas-hint">${t('ideasHint')}</p>
    <div class="ideas">${ideaWait ? `<span class="chip idea-wait">${icon('loader-circle', 13, 'spin')}${t(ideaWait === 1 ? 'ideaWait1' : 'ideaWait').replace('{n}', ideaWait)}</span>` : ''}${ideas.map(ideaChip).join('')}</div>`;
  const add = () => { const v = $('#reqIn').value.trim(); if (!v) return; commit({ type: 'request', id: '_req', text: v }, 'Themen-Wunsch'); };
  $('#planEdit').onclick = () => openSettings('production');
  $$('[data-fold]').forEach(b => b.onclick = () => { setDayOpen(b.dataset.fold, !dayOpen(b.dataset.fold, today)); const y = window.scrollY; renderPlan(view); window.scrollTo(0, y); });
  $('#reqAdd').onclick = add; $('#reqIn').onkeydown = e => { if (e.key === 'Enter') add(); };
  $$('[data-rmreq]').forEach(b => b.onclick = () => commit({ type: 'removeRequest', id: '_req', at: b.dataset.rmreq }, 'Wunsch entfernt'));
  $$('[data-create]').forEach(b => b.onclick = async () => { b.disabled = true; await commit({ type: 'createNow', id: '_create', planId: b.dataset.create }, `Jetzt erstellen: ${b.dataset.create}`); toast(t('createToast')); });
  $$('[data-uncreate]').forEach(b => b.onclick = () => commit({ type: 'cancelCreate', id: '_create', planId: b.dataset.uncreate }, `Erstellen abgebrochen: ${b.dataset.uncreate}`));
  $$('[data-postat]').forEach(b => b.onclick = () => openPostTime(b.dataset.postat));
  $$('[data-move]').forEach(b => b.onclick = () => openMove(b.dataset.move));
  const reqByAt = at => (S.state.requests || []).find(r => r.at === at);
  $$('[data-wishplace]').forEach(b => b.onclick = () => openPlace({ req: reqByAt(b.dataset.wishplace) }));
  $$('[data-wishcreate]').forEach(b => b.onclick = async () => { b.disabled = true; await commit({ type: 'createRequest', id: '_req', reqAt: b.dataset.wishcreate }, 'Wunsch sofort als Video'); toast(t('wishCreateToast')); });
  $$('[data-idea]', view).forEach(b => b.onclick = () => openIdea(b.dataset.idea, b.dataset.why));
  $('#ideaAdd', view).onclick = async () => {
    if (ideaWait >= 5) { toast(t('ideaMax')); return; }
    await commit({ type: 'ideaRequest', id: '_ideas' }, 'Neue Idee angefragt'); toast(t('ideaAddToast'));
  };
  bindTrends(view);
  $$('[data-wishtime]').forEach(b => b.onclick = () => {
    const r = reqByAt(b.dataset.wishtime); const pl = r && wishPlanned(r);
    // once Claude built the plan entry, a time set there wins – otherwise the time lives on the wish
    if (pl && S.state.postAt?.[pl.id]) openPostTime(pl.id); else openPostTime(pl?.id || null, r);
  });
}

/** sheet: put a wish / idea on a day + time slot of the plan */
function openPlace({ req, text }) {
  const label = req?.text || text; const today = isoDay(new Date());
  const days = Array.from({ length: 14 }, (_, i) => isoDay(new Date(Date.now() + i * 864e5)));
  const local = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  let own = req?.postAt ? new Date(req.postAt) : null;
  const times = settings().production.times;
  const sched = planSchedule(); const free = new Set(prodSlots(16).map(s => slotKeyOf(s.date, s.slot)));
  const slotPast = (d, s) => !free.has(slotKeyOf(d, s));
  const at = (d, s) => sched.find(x => x.date === d && x.slot === s);
  const mine = x => !!req && (x.p.wish === req || x.p.requestAt === req.at);
  let sel = req?.place && !slotPast(req.place.date, req.place.slot) ? { ...req.place } : null;
  if (!sel) for (const d of days) { for (const sl of [1, 2]) if (!slotPast(d, sl) && !at(d, sl)?.pinned) { sel = { date: d, slot: sl }; break; } if (sel) break; }
  sel ||= { date: days[1], slot: 1 };
  const sheet = openSheet(`<div class="sheet-head"><h2>${t('placeTitle')}</h2><button class="icon-btn" data-close>${icon('x', 20)}</button></div>
    <p class="place-topic">${icon('lightbulb', 16)}<span>${esc(label)}</span></p>
    <div class="group"><div class="set-row col"><span class="lbl">${t('placeDay')}</span><div class="day-pick" id="plDay">${days.map(d => `<button data-d="${d}"><b>${esc(dayLabel(d))}</b><small>${esc(dateFmt(d))}</small></button>`).join('')}</div></div>
      <div class="set-row"><span class="lbl">${t('placeSlot')}<small>${t('placeSlotHint')}</small></span><div class="seg" id="plSlot">${[1, 2].map(sl => `<button data-s="${sl}">${esc(times[sl - 1] || '')} · ${sl === 2 ? t('slot2') : t('slot1')}</button>`).join('')}</div></div>
      <div class="set-row col"><span class="lbl">${t('placePost')}</span><div class="seg" id="plPost"><button data-v="auto">${t('placePostAuto')}</button><button data-v="own">${t('placePostOwn')}</button></div>
        <input class="input" type="datetime-local" id="plAt" hidden></div></div>
    <p class="muted pt-hint" id="plInfo"></p>
    <div class="pt-actions">${req?.place ? `<button class="btn" id="plRemove">${icon('x', 16)}${t('wishUnplace')}</button>` : ''}
      <button class="btn primary" id="plSave">${icon('calendar-days', 17)}${t('placeSave')}</button></div>`);
  const sync = () => {
    $$('#plDay button', sheet).forEach(b => b.classList.toggle('on', b.dataset.d === sel.date));
    $$('#plSlot button', sheet).forEach(b => { b.classList.toggle('on', +b.dataset.s === sel.slot); b.disabled = slotPast(sel.date, +b.dataset.s); });
    if (slotPast(sel.date, sel.slot) && !slotPast(sel.date, 2)) sel.slot = 2;
    const cur = at(sel.date, sel.slot); const taken = cur && cur.pinned && !mine(cur);
    $('#plInfo', sheet).textContent = !cur || mine(cur) ? t('placeFree') : taken ? t('placeTaken') : t('placeReplace').replace('{topic}', cur.p.wish ? cur.p.wish.text : pickL(cur.p.topic));
    $('#plSave', sheet).disabled = slotPast(sel.date, sel.slot) || taken;
    $$('#plPost button', sheet).forEach(b => b.classList.toggle('on', (b.dataset.v === 'own') === !!own));
    const atIn = $('#plAt', sheet); atIn.hidden = !own; if (own && !atIn.value) atIn.value = local(own);
  };
  $$('#plPost button', sheet).forEach(b => b.onclick = () => {
    if (b.dataset.v === 'auto') own = null;
    else if (!own) { const [h, m] = (times[sel.slot - 1] || '12:00').split(':').map(Number); own = new Date(sel.date + 'T00:00:00'); own.setHours(h + 1, m, 0, 0); if (own < new Date()) own = new Date(Date.now() + 3600e3); }
    $('#plAt', sheet).value = own ? local(own) : ''; sync();
  });
  $('#plAt', sheet).onchange = e => { const d = new Date(e.target.value); if (!isNaN(d)) own = d; };
  $$('#plDay button', sheet).forEach(b => b.onclick = () => { sel.date = b.dataset.d; sync(); });
  $$('#plSlot button', sheet).forEach(b => b.onclick = () => { sel.slot = +b.dataset.s; sync(); });
  sync();
  $('#plDay button.on', sheet)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('#plSave', sheet).onclick = async () => {
    closeSheet();
    const postAt = own ? own.toISOString() : null;
    if (req) await commit({ type: 'placeRequest', id: '_req', reqAt: req.at, place: { ...sel }, postAt }, 'Wunsch eingeplant');
    else await commit({ type: 'request', id: '_req', text: label, place: { ...sel }, postAt }, 'Idee eingeplant');
    toast(t('placeToast').replace('{when}', `${dayLabel(sel.date)} · ${slotLabel(sel.slot)}`) + (own ? ` · ${t('postAtToast').replace('{time}', autoWhen(own))}` : ''));
  };
  $('#plRemove', sheet)?.addEventListener('click', async () => { closeSheet(); await commit({ type: 'placeRequest', id: '_req', reqAt: req.at, place: null }, 'Wunsch aus dem Plan genommen'); });
}

/** sheet: move an open plan entry to another slot (the others move up / back) or take it out of the plan */
function openMove(id) {
  const sched = planSchedule(); const me = sched.find(x => !x.p.wish && x.p.id === id); if (!me) return;
  const times = settings().production.times; const r = reqOf(me.p);
  const label = x => x.p.wish ? x.p.wish.text : pickL(x.p.topic);
  const fixed = x => x !== me && (x.pinned || !!x.p.wish);
  const sheet = openSheet(`<div class="sheet-head"><h2>${t('moveTitle')}</h2><button class="icon-btn" data-close>${icon('x', 20)}</button></div>
    <p class="place-topic">${icon('arrow-up-down', 16)}<span>${esc(label(me))}</span></p>
    <p class="muted pt-hint">${t('moveHint')}</p>
    <div class="move-list">${sched.map((x, i) => `<button class="move-row ${x === me ? 'on' : ''}" data-i="${i}" ${fixed(x) ? 'disabled' : ''}>
        <span class="when"><b>${esc(dayLabel(x.date))}</b><small>${esc(dateFmt(x.date))} · ${esc(times[x.slot - 1] || '')}</small></span>
        <span class="what">${esc(label(x))}</span>${x === me ? icon('check', 16) : x.pinned ? `<span title="${esc(t('pinnedTitle'))}">${icon('pin', 14)}</span>` : ''}</button>`).join('')}</div>
    <div class="pt-actions"><button class="btn danger" id="mvRemove">${icon('trash-2', 16)}${t('moveRemove')}</button></div>`);
  $('.move-row.on', sheet)?.scrollIntoView({ block: 'center' });
  $$('.move-row', sheet).forEach(b => b.onclick = async () => {
    const tgt = sched[+b.dataset.i]; closeSheet(); if (tgt === me) return;
    if (me.pinned && r) await commit({ type: 'placeRequest', id: '_req', reqAt: r.at, place: { date: tgt.date, slot: tgt.slot } }, `Wunsch verschoben: ${id}`);
    else {
      const q = sched.filter(x => !x.pinned && !x.p.wish).map(x => x.p.id);
      const to = q.indexOf(tgt.p.id); q.splice(q.indexOf(id), 1); q.splice(to, 0, id);
      await commit({ type: 'planOrder', id: '_plan', ids: q }, `Plan umsortiert: ${id} → ${tgt.date} ${tgt.slot}`);
    }
    toast(t('moveToast').replace('{when}', `${dayLabel(tgt.date)} · ${slotLabel(tgt.slot)}`));
  });
  const rm = $('#mvRemove', sheet);
  rm.onclick = async () => {
    if (!rm.dataset.sure) { rm.dataset.sure = '1'; rm.innerHTML = `${icon('trash-2', 16)}${t('moveRemoveSure')}`; return; }
    closeSheet();
    await commit({ type: 'planRemove', id: '_plan', planId: id }, `Aus dem Plan genommen: ${id}`);
    if (r) await commit({ type: 'removeRequest', id: '_req', at: r.at }, 'Wunsch entfernt');
    toast(t('moveRemoved'));
  };
}

/** sheet: an idea from the pool -> into the plan or straight into a video */
function openIdea(text, why = '') {
  const sheet = openSheet(`<div class="sheet-head"><h2>${t('ideaTitle')}</h2><button class="icon-btn" data-close>${icon('x', 20)}</button></div>
    <p class="place-topic">${icon('lightbulb', 16)}<span>${esc(text)}</span></p>${why ? `<p class="muted idea-why">${icon('trending-up', 14)}<span>${esc(why)}</span></p>` : ''}
    <div class="idea-actions">
      <button class="btn block" id="idPlace">${icon('calendar-days', 17)}${t('wishPlace')}</button>
      <button class="btn primary block" id="idCreate">${icon('sparkles', 17)}${t('wishCreate')}</button>
      <button class="btn block" id="idWish">${icon('plus', 17)}${t('ideaWish')}</button></div>`);
  $('#idPlace', sheet).onclick = () => openPlace({ text });
  $('#idCreate', sheet).onclick = async () => { closeSheet(); await commit({ type: 'request', id: '_req', text, create: true }, 'Idee sofort als Video'); toast(t('wishCreateToast')); };
  $('#idWish', sheet).onclick = async () => { closeSheet(); await commit({ type: 'request', id: '_req', text }, 'Idee als Wunsch'); };
}

/** plan card: when this video goes out (own time / Autopilot / after swipe) + button for an own time */
function planPostLine(p, upcoming, plan) {
  const v = videoById(p.id); const s = v ? statusOf(p.id) : 'pending';
  if (s === 'queued') { const at = S.state.items[p.id]?.post?.scheduleAt; return at ? `<div class="post-when">${icon('send', 14)}<span>${t('postWhenQueued').replace('{time}', autoWhen(new Date(at)))}</span></div>` : ''; }
  if (s !== 'pending' || (!v && !upcoming)) return '';
  const own = ownTimes()[p.id]; const auto = plan[p.id];
  const text = own ? t('postWhenOwn').replace('{time}', autoWhen(own))
    : auto ? t('postWhenAuto').replace('{time}', autoWhen(auto))
    : settings().posting.mode === 'time' ? t('postWhenNext') : t('postWhenSwipe');
  return `<div class="post-when ${own ? 'own' : ''}">${icon(own ? 'calendar-clock' : 'send', 14)}<span>${text}</span>
    <button class="btn sm" data-postat="${esc(p.id)}">${icon('clock', 14)}${own ? t('postAtChange') : t('postAtSet')}</button></div>`;
}

/* ================================================================ trends (TikTok Studio → Inspiration, trend sounds) */
const soundName = s => typeof s === 'string' ? s : [s.title && `„${s.title}“`, s.artist].filter(Boolean).join(' – ');
function trendsBox() {
  const tr = S.state.trends || {}; const seen = S.plan.trendsAt && tr.at && S.plan.trendsAt >= tr.at;
  return `<div class="list"><div class="section-title">${icon('flame', 16)}${t('trendsTitle')}</div></div>
    <div class="trend-box">
      <p class="muted">${t('trendsIntro')}</p>
      <textarea class="textarea" id="trText" rows="4" placeholder="${esc(t('trendsPh'))}">${esc(tr.text || '')}</textarea>
      <div class="trend-imgs" id="trImgs">${(tr.images || []).map(i => `<div class="trend-img" data-path="${esc(i)}"><img alt=""><button class="glass" data-trdel="${esc(i)}" aria-label="${t('delete')}">${icon('x', 14)}</button></div>`).join('')}</div>
      <div class="btns">
        <label class="btn sm">${icon('image', 15)}${t('trendsShots')}<input type="file" id="trFiles" accept="image/*" multiple hidden></label>
        <button class="btn sm primary" id="trSave">${icon('check', 15)}${t('save')}</button>
      </div>
      ${tr.at ? `<span class="line">${t('trendsUpdated')} ${timeFmt(tr.at)} · ${seen ? `<span class="status ok">${icon('check', 13)}${t('trendsSeen')}</span>` : `<span class="status warn">${t('trendsPending')}</span>`}</span>` : ''}
    </div>`;
}
/** shrink a screenshot to a JPEG (max 1600 px) and return it base64-encoded */
async function shrinkImage(file) {
  const img = await createImageBitmap(file); const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
  const bytes = new Uint8Array(await blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function bindTrends(view) {
  $$('.trend-img', view).forEach(async el => { const u = await S.store.stateFileUrl(el.dataset.path); if (u) el.querySelector('img').src = u; });
  $('#trSave', view).onclick = async () => { await commit({ type: 'trends', id: '_trends', text: $('#trText', view).value.trim() }, 'Trends'); toast(t('trendsSaved')); };
  $('#trFiles', view).onchange = async e => {
    const files = [...e.target.files]; if (!files.length) return;
    if (S.store.mode !== 'github') { toast(t('trendsNeedGh')); return; }
    toast(t('trendsUploading'));
    const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14); const paths = [];
    try {
      for (const [i, f] of files.entries()) { const path = `trends/${stamp}-${i + 1}.jpg`; await S.store.putStateFile(path, await shrinkImage(f), 'Trend-Screenshot'); paths.push(path); }
    } catch (err) { toast(`${t('errSave')}: ${err.message}`); }
    if (paths.length) {
      await commit({ type: 'trends', id: '_trends', text: $('#trText', view)?.value.trim() ?? S.state.trends?.text, images: [...(S.state.trends?.images || []), ...paths] }, 'Trend-Screenshots');
      toast(t('trendsSaved'));
    }
  };
  $$('[data-trdel]', view).forEach(b => b.onclick = async () => {
    const path = b.dataset.trdel; b.closest('.trend-img').remove();
    await commit({ type: 'trends', id: '_trends', images: (S.state.trends?.images || []).filter(x => x !== path) }, 'Trend-Screenshot entfernt');
    S.store.deleteStateFile(path, 'Trend-Screenshot löschen').catch(e => console.warn(e));
  });
}

/* ================================================================ improve view */
function renderImprove(view) {
  const items = S.videos.filter(v => ['rejected', 'discarded'].includes(statusOf(v.id))).sort((a, b) => (S.state.items[b.id]?.decidedAt || '').localeCompare(S.state.items[a.id]?.decidedAt || ''));
  if (!items.length) { view.innerHTML = `<div class="empty"><div class="big-ic">${icon('wrench', 28)}</div><p class="muted">${t('improveEmpty')}</p></div>`; return; }
  view.innerHTML = `<div class="list"><div class="section-title">${icon('wrench', 16)}${t('tabImprove')}</div>${items.map(v => {
    const it = S.state.items[v.id]; const fb = it.feedback || {}; const rev = revisionOf(v.id); const L = v.langs[langOf(v)];
    const fbOk = hasFeedback(it);
    const st = it.status === 'discarded' ? `<span class="status">${t('discarded')}</span>` : rev ? `<span class="status ok">${icon('circle-check', 14)}${t('revisionReady')}</span>`
      : fbOk ? `<span class="status warn">${icon('clock', 14)}${t('waitingRevision')}</span>` : `<span class="status">${icon('message-square-off', 14)}${t('noFeedback')}</span>`;
    return `<div class="row-card" data-id="${v.id}"><div class="thumb"><img src="${mediaUrl(L.cover)}" alt=""></div><div class="body">
      ${st}<h3>${esc(pickL(v.topic))}</h3>
      ${(fb.tags || []).length ? `<div class="tags">${fb.tags.map(k => `<span class="chip">${esc(t('fbTags.' + k))}</span>`).join('')}</div>` : ''}
      ${fb.text ? `<div class="line">„${esc(fb.text)}“</div>` : ''}
      <div class="btns">
        <button class="btn sm ${fbOk || it.status === 'discarded' ? '' : 'primary'}" data-act="fb">${icon('pencil', 15)}${fbOk ? t('editFeedback') : t('writeFeedback')}</button>
        ${rev && statusOf(rev.id) === 'pending' ? `<button class="btn sm primary" data-act="see">${icon('play', 15)}${t('revisionReady')}</button>` : ''}
        <button class="btn sm" data-act="post">${icon('send', 15)}${t('postAnyway')}</button>
        ${it.status === 'discarded' ? `<button class="btn sm" data-act="restore">${icon('rotate-ccw', 15)}${t('restore')}</button>` : `<button class="btn sm danger" data-act="discard">${icon('trash-2', 15)}${t('discard')}</button>`}
      </div></div></div>`; }).join('')}</div>`;
  $$('.row-card[data-id]').forEach(row => {
    const v = videoById(row.dataset.id);
    row.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'fb') openFeedback(v, { edit: true });
      if (a === 'see') { S.view = 'swipe'; renderShell(); render(); }
      if (a === 'post') openPost(v);
      if (a === 'discard') commit({ type: 'status', id: v.id, status: 'discarded' }, `Verworfen: ${v.id}`);
      if (a === 'restore') commit({ type: 'status', id: v.id, status: 'rejected' }, `Wiederhergestellt: ${v.id}`);
    });
  });
}

/* ================================================================ published view */
function renderPublished(view) {
  const ids = new Set([...Object.keys(S.log.items || {}), ...Object.entries(S.state.items || {}).filter(([, it]) => it.status === 'queued').map(([id]) => id)]);
  const when = id => S.state.items[id]?.queuedAt || S.log.items?.[id]?.at || '';
  const items = [...ids].map(videoById).filter(Boolean).sort((a, b) => when(b.id).localeCompare(when(a.id)));
  if (!items.length) { view.innerHTML = `<div class="empty"><div class="big-ic">${icon('send', 28)}</div><p class="muted">${t('publishedEmpty')}</p></div>`; return; }
  view.innerHTML = `<div class="list"><div class="section-title">${icon('send', 16)}${t('tabPublished')}</div>${statsHead()}${items.map(v => {
    const s = statusOf(v.id); const it = S.state.items[v.id] || {}; const lg = S.log.items?.[v.id] || {}; const post = it.post || lg.post || {};
    const L = v.langs[post.lang || langOf(v)] || v.langs[langOf(v)];
    const scheduled = s === 'queued' && post.scheduleAt && new Date(post.scheduleAt) > new Date();
    const since = s === 'publishing' && lg.at ? Math.round((Date.now() - new Date(lg.at)) / 60e3) : 0;
    const draft = (lg.mode || post.mode) === 'inbox';
    const stuck = since >= (draft ? 5 : 15);
    // TikTok often never confirms a draft (status stays "processing") although it is in the app
    const unconfirmed = s === 'inbox' && lg.unconfirmed && !(it.arrivedAt && it.arrivedAt > (lg.at || ''));
    const canArrive = draft && (stuck || s === 'failed' || unconfirmed);
    const chip = {
      queued: scheduled ? `<span class="status acc">${icon('clock', 14)}${t('stScheduled')} ${timeFmt(post.scheduleAt)}</span>` : `<span class="status warn">${icon('clock', 14)}${t('stQueued')}</span>`,
      publishing: `<span class="status warn">${icon('loader-circle', 14, 'spin')}${t('stPublishing')}${since >= 2 ? ' · ' + t('sinceMin').replace('{n}', since) : ''}</span>`,
      published: `<span class="status ok">${icon('circle-check', 14)}${t('stPublished')}</span>`,
      inbox: `<span class="status ok">${icon('inbox', 14)}${t('stInbox')}</span>`,
      failed: `<span class="status bad">${icon('circle-alert', 14)}${t('stFailed')}</span>`,
    }[s] || '';
    return `<div class="row-card" data-id="${v.id}"><div class="thumb"><img src="${mediaUrl(L.cover)}" alt=""></div><div class="body">
      ${chip}<h3>${esc(pickL(v.topic))}</h3>
      <div class="line">${esc((post.text || '').slice(0, 120))}${(post.text || '').length > 120 ? '…' : ''}</div>
      <div class="line">${(post.lang || '').toUpperCase()} · ${esc(t('privacy.' + (post.privacy || 'PUBLIC_TO_EVERYONE')))}${post.mode === 'inbox' ? ' · ' + t('postDrafts') : ''}${lg.at ? ' · ' + timeFmt(lg.at) : ''}${lg.auto && !it.post ? ` · ${icon('timer', 13)} ${t('autoPosted')}` : ''}</div>
      ${statsLine(statsOf(v.id))}
      ${s === 'failed' && lg.error ? `<div class="line" style="color:var(--nope)">${esc(lg.error)}</div>` : ''}
      ${stuck ? `<div class="line stuck-hint">${icon('circle-alert', 13)} ${t(draft ? 'stuckHintDraft' : 'stuckHint')}</div>` : ''}
      ${unconfirmed ? `<div class="line stuck-hint">${icon('circle-alert', 13)} ${t('unconfirmedHint')}</div>` : ''}
      ${s === 'inbox' ? `<div class="line inbox-steps">${icon('inbox', 13)} ${t('inboxSteps')}</div>` : ''}
      ${s === 'inbox' && L.sound ? `<div class="line inbox-steps sound-step">${icon('music', 13)} ${t('soundStep').replace('{sound}', esc(soundName(L.sound))).replace('{vol}', L.sound.volume === 'leise' ? t('soundQuiet') : '0 %')}</div>` : ''}
      <div class="btns">
        ${s === 'inbox' || (draft && (s === 'publishing' || s === 'failed')) ? `<button class="btn sm primary" data-act="copy">${icon('copy', 15)}${t('copyCaption')}</button>` : ''}
        ${canArrive ? `<button class="btn sm" data-act="arrived">${icon('check', 15)}${t('arrivedBtn')}</button>` : ''}
        <button class="btn sm" data-act="download" ${videoFile(v, post.lang || langOf(v)) ? '' : 'disabled'}>${icon('download', 15)}${t('download')}</button>
        ${s === 'published' && lg.url ? `<a class="btn sm" href="${esc(lg.url)}" target="_blank" rel="noopener">${icon('external-link', 15)}${t('openTikTok')}</a>` : ''}
        ${s === 'failed' || stuck || unconfirmed ? `<button class="btn sm${draft ? '' : ' primary'}" data-act="retry">${icon('refresh-cw', 15)}${t('retry')}</button>` : ''}
        ${s === 'queued' || s === 'failed' ? `<button class="btn sm" data-act="edit">${icon('pencil', 15)}${t('editFeedback').split(' ')[0] === 'Feedback' ? 'Bearbeiten' : 'Edit'}</button>${it.status ? `<button class="btn sm danger" data-act="withdraw">${icon('undo-2', 15)}${t('undoQueue')}</button>` : ''}` : ''}
      </div></div></div>`; }).join('')}</div>`;
  $$('.row-card[data-id]').forEach(row => {
    const v = videoById(row.dataset.id);
    row.querySelectorAll('[data-act]').forEach(b => b.onclick = async () => {
      const a = b.dataset.act;
      const lg = S.log.items?.[v.id] || {};
      if (a === 'retry') {
        if (S.state.items[v.id]?.post) await commit({ type: 'status', id: v.id, status: 'queued', retry: true }, `Erneut posten: ${v.id}`);
        else await commit({ type: 'decide', id: v.id, status: 'queued', post: { ...defaultPost(v, lg.post?.lang), ...(lg.post || {}), scheduleAt: null }, retry: true }, `Erneut posten: ${v.id}`);
        try { await S.store.triggerPublish(v.id); } catch (e) { console.warn(e); } schedulePoll();
      }
      if (a === 'arrived') { await commit({ type: 'arrived', id: v.id }, `Angekommen: ${v.id}`); toast(t('arrivedToast')); }
      if (a === 'download') downloadVideo(v, (S.state.items[v.id]?.post || lg.post || {}).lang || langOf(v));
      if (a === 'copy') {
        const post = S.state.items[v.id]?.post || lg.post || {}; const L = v.langs[post.lang || langOf(v)] || v.langs[langOf(v)];
        const text = post.text || `${L.caption || L.title || ''}${(L.hashtags || []).length ? '\n\n' + L.hashtags.join(' ') : ''}`;
        try { await navigator.clipboard.writeText(text); toast(t('copiedCaption')); }
        catch { prompt(t('copyCaption'), text); }
      }
      if (a === 'withdraw') commit({ type: 'clear', id: v.id }, `Zurückgezogen: ${v.id}`);
      if (a === 'edit') openPost(v, { existing: S.state.items[v.id]?.post || (lg.post && { ...lg.post, scheduleAt: null }) });
    });
  });
}

/* ================================================================ test video (live studio) */
const LEVEL = { min: -25, max: -7 };  // music level in dB under the voice (generator/music.py mix)
const musicGain = db => Math.min(1, Math.pow(10, (db - 3) / 20));  // preview: about as loud as the real (ducked) mix
const ST = { lang: null, playing: false, audio: null, preview: null, test: null };
const brandOf = cfg => (cfg.brand.handle ? '@' + cfg.brand.handle.replace(/^@*/, '') : '') || cfg.brand.name || '';
const saveSetting = (patch, msg) => { commit({ type: 'settings', id: '_settings', patch }, msg, { quiet: true }); toast(t('saved')); };

function stopStudio() { ST.playing = false; ST.audio?.pause(); $('#stVideo')?.pause(); }
function studioClip(lang, key) {
  const clips = ST.preview?.clips?.[lang] || {};
  return clips[key] || Object.values(clips)[0] || null;
}
function testPending() {
  const req = (S.state.createRequests || []).find(r => r.id === 'test');
  return !!req && (!ST.test?.createdAt || new Date(ST.test.createdAt) < new Date(req.at));
}
/** refresh only the "real test video" box (background polling must not restart the preview) */
async function studioStatus() {
  const box = $('#stReal'); if (!box) return;
  const before = ST.test?.createdAt;
  ST.test = await S.store.loadData('test.json');
  if (ST.test?.createdAt !== before || !!box.dataset.pending !== testPending()) { box.outerHTML = studioRealHtml(); bindStudioReal(); }
}
function studioRealHtml() {
  const pend = testPending(); const tv = ST.test; const L = tv && (tv.langs[ST.lang] || Object.values(tv.langs)[0]);
  const vName = key => Object.values(VOICES).flat().find(o => o.key === key)?.name || key;
  const used = tv ? [Object.values(tv.settings?.voices || {}).map(v => vName(v.voice || v.model)).join(', '), t('music.' + (tv.settings?.music || 'none')), tv.settings?.brand].filter(Boolean).join(' · ') : '';
  return `<div class="group" id="stReal" ${pend ? 'data-pending="1"' : ''}>
    <div class="set-row col"><span class="lbl">${t('stRealTitle')}<small>${t('stRealHint')}</small></span>
      <button class="btn ${pend ? '' : 'primary'}" id="stMake" ${pend ? 'disabled' : ''}>${pend ? icon('loader-circle', 17, 'spin') + t('creating') : icon('clapperboard', 17) + t('stRealBtn')}</button></div>
    ${L ? `<div class="set-row col"><span class="lbl">${t('stRealLast')}<small>${timeFmt(tv.createdAt)}${used ? ' · ' + esc(used) : ''}</small></span>
      <video class="st-real" controls playsinline preload="metadata" poster="${mediaUrl(L.cover)}?v=${encodeURIComponent(tv.createdAt)}" src="${mediaUrl(L.video)}?v=${encodeURIComponent(tv.createdAt)}"></video></div>` : ''}
  </div>`;
}
function bindStudioReal() {
  $('#stMake')?.addEventListener('click', async () => {
    await commit({ type: 'createNow', id: '_create', planId: 'test' }, 'Test-Video erstellen', { quiet: true });
    toast(t('stRealToast')); const box = $('#stReal'); if (box) { box.outerHTML = studioRealHtml(); bindStudioReal(); }
  });
  $('.st-real')?.addEventListener('play', () => { if (ST.playing) togglePreview(); });
}

async function renderStudio(view) {
  stopStudio();
  const cfg = settings();
  ST.lang ||= cfg.languages[0] || 'en';
  view.innerHTML = `<div class="empty"><div class="big-ic">${icon('loader-circle', 28, 'spin')}</div></div>`;
  [ST.preview, ST.test] = await Promise.all([ST.preview || S.store.loadData('preview.json'), S.store.loadData('test.json')]);
  if (S.view !== 'studio') return;
  const lang = ST.lang; const cur = voiceKey(cfg.voices?.[lang]) || DEFAULT_VOICE[lang]; const clip = studioClip(lang, cur);
  const lvlPct = l => Math.round((l - LEVEL.min) / (LEVEL.max - LEVEL.min) * 100);
  const segH = (id, val, opts) => `<div class="seg" id="${id}">${opts.map(([v, l]) => `<button data-v="${v}" class="${val === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  view.innerHTML = `<div class="studio">
    <div class="st-left">
      <div class="st-phone" id="stPhone">
        ${clip ? `<video id="stVideo" playsinline loop preload="auto" poster="${mediaUrl(clip.cover)}" src="${mediaUrl(clip.video)}"></video>` : `<div class="empty"><p class="muted">${t('stNoClips')}</p></div>`}
        <div class="st-brand" id="stBrand">${esc(brandOf(cfg))}</div>
        <button class="st-play" id="stPlay" aria-label="${t('play')}">${icon('play', 34)}</button>
      </div>
      <p class="muted st-note">${t('stNote')}</p>
    </div>
    <div class="st-right">
      <div class="plan-note">${icon('info', 17)}<span>${t('stIntro')}</span></div>
      <div class="group-title">${icon('mic', 15)}${t('sVoice')}</div>
      <div class="group">
        <div class="set-row"><span class="lbl">${t('stLang')}</span>${segH('stLang', lang, [['en', 'English'], ['de', 'Deutsch']])}</div>
        <div class="voice-grid">${VOICES[lang].map((o, i) => `<button class="voice-chip ${o.key === cur ? 'on' : ''}" data-voice="${o.key}"><b>${i + 1}. ${esc(o.name)}</b><small>${esc(o.region || o.note || '')}${(ST.preview?.clips?.[lang] || {})[o.key] ? '' : ' · ' + t('stClipSoon')}</small></button>`).join('')}</div>
        <div class="set-row col"><span class="lbl">${t('stSpeed')}<small id="stSpeedVal">${Math.round(cfg.speed * 100)} %</small></span>
          <input type="range" class="range wide" id="stSpeed" min="0.85" max="1.25" step="0.05" value="${cfg.speed}">
          <div class="range-labels"><span>${t('stSlower')}</span><span>${t('stFaster')}</span></div></div>
        <div class="set-row col"><span class="lbl">${t('stPauses')}<small>${t('stPauseHint')}</small></span>
          ${segH('stPauses', cfg.pauses, [['short', t('stPauseShort')], ['medium', t('stPauseMedium')], ['long', t('stPauseLong')]])}</div>
      </div>
      <div class="group-title">${icon('music', 15)}${t('sMusic')}</div>
      <div class="group">
        <div class="set-row">${segH('stMusic', cfg.music, MUSIC.map(m => [m, t('music.' + m)]))}</div>
        <div class="set-row col"><span class="lbl">${t('stLevel')}<small id="stLevelVal">${lvlPct(cfg.musicLevel)} %</small></span>
          <input type="range" class="range wide" id="stLevel" min="${LEVEL.min}" max="${LEVEL.max}" step="1" value="${cfg.musicLevel}" ${cfg.music === 'none' ? 'disabled' : ''}>
          <div class="range-labels"><span>${t('stQuiet')}</span><span>${t('stLoud')}</span></div></div>
      </div>
      <div class="group-title">${icon('type', 15)}${t('stBrandTitle')}</div>
      <div class="group">
        <div class="set-row col"><span class="lbl">${t('sBrand')}</span><input class="input" id="stName" maxlength="28" value="${esc(cfg.brand.name)}" placeholder="Fact Drop"></div>
        <div class="set-row col"><span class="lbl">${t('sHandle')}<small>${t('stHandleHint')}</small></span><input class="input" id="stHandle" maxlength="30" value="${esc(cfg.brand.handle)}" placeholder="@…"></div>
      </div>
      <div class="group-title">${icon('clapperboard', 15)}${t('stRealTitle')}</div>
      ${studioRealHtml()}
    </div>
  </div>`;

  const video = $('#stVideo'); const phone = $('#stPhone');
  const setSpeed = k => { if (video) { video.defaultPlaybackRate = k; video.playbackRate = k; } };
  setSpeed(cfg.speed);
  const setMusic = m => {
    ST.audio?.pause(); ST.audio = null;
    if (m !== 'none') {
      const a = ST.audio = new Audio(`media/music/${m}-long.mp3`); a.loop = true; a.volume = musicGain(settings().musicLevel);
      a.addEventListener('error', () => { a.src = `media/music/${m}.mp3`; if (ST.playing && ST.audio === a) a.play().catch(() => {}); }, { once: true });
    }
    if (ST.playing && ST.audio) ST.audio.play().catch(() => {});
  };
  setMusic(cfg.music);
  const syncPlayBtn = () => { $('#stPlay').innerHTML = icon(ST.playing ? 'pause' : 'play', 34); phone.classList.toggle('playing', ST.playing); };
  window.togglePreview = () => {
    if (!video) return;
    ST.playing = !ST.playing;
    if (ST.playing) {
      video.muted = false; video.currentTime = 0; setSpeed(settings().speed); video.play().catch(() => {});
      if (ST.audio) { ST.audio.currentTime = 0; ST.audio.play().catch(() => {}); }
      $('.st-real')?.pause();
    } else { video.pause(); ST.audio?.pause(); }
    syncPlayBtn();
  };
  $('#stPlay').onclick = e => { e.stopPropagation(); togglePreview(); };
  phone.onclick = () => togglePreview();

  $$('#stLang button').forEach(b => b.onclick = () => { ST.lang = b.dataset.v; renderStudio(view); });
  $$('[data-voice]').forEach(b => b.onclick = () => {
    const o = VOICES[lang].find(x => x.key === b.dataset.voice); if (!o) return;
    $$('[data-voice]').forEach(x => x.classList.toggle('on', x === b));
    commit({ type: 'voices', id: '_settings', voices: { [lang]: o.v } }, `Stimme ${lang}: ${o.name}`, { quiet: true }); toast(`${t('saved')} – ${o.name}`);
    const c = (ST.preview?.clips?.[lang] || {})[o.key];
    if (!c) { toast(t('stClipSoon')); return; }
    if (video) { video.src = mediaUrl(c.video); setSpeed(settings().speed); if (ST.playing) { video.play().catch(() => {}); if (ST.audio) { ST.audio.currentTime = 0; ST.audio.play().catch(() => {}); } } }
  });
  $('#stSpeed').oninput = e => { const k = +e.target.value; setSpeed(k); $('#stSpeedVal').textContent = `${Math.round(k * 100)} %`; };
  $('#stSpeed').onchange = e => saveSetting({ speed: +e.target.value }, `Sprechtempo: ${Math.round(e.target.value * 100)} %`);
  $$('#stPauses button').forEach(b => b.onclick = () => {
    $$('#stPauses button').forEach(x => x.classList.toggle('on', x === b));
    saveSetting({ pauses: b.dataset.v }, `Sprechpausen: ${b.dataset.v}`);
  });
  $$('#stMusic button').forEach(b => b.onclick = () => {
    $$('#stMusic button').forEach(x => x.classList.toggle('on', x === b));
    saveSetting({ music: b.dataset.v }, `Musik: ${b.dataset.v}`); $('#stLevel').disabled = b.dataset.v === 'none';
    setMusic(b.dataset.v);
  });
  $('#stLevel').oninput = e => { const db = +e.target.value; if (ST.audio) ST.audio.volume = musicGain(db); $('#stLevelVal').textContent = `${lvlPct(db)} %`; };
  $('#stLevel').onchange = e => saveSetting({ musicLevel: +e.target.value }, `Musik-Lautstärke: ${e.target.value} dB`);
  const brandLive = () => { const h = $('#stHandle').value.trim().replace(/^@*/, ''); $('#stBrand').textContent = h ? '@' + h : $('#stName').value.trim(); };
  $('#stName').oninput = brandLive; $('#stHandle').oninput = brandLive;
  $('#stName').onchange = e => { saveSetting({ brand: { name: e.target.value.trim() } }, 'Name im Video'); renderShellKeepView(); };
  $('#stHandle').onchange = e => { const h = e.target.value.trim().replace(/^@*/, ''); saveSetting({ brand: { handle: h ? '@' + h : '' } }, 'TikTok-Name'); };
  bindStudioReal();
}
/** header shows the brand name – update it without re-rendering (and stopping) the studio */
function renderShellKeepView() { const b = $('.topbar .brand span'); if (b) b.textContent = settings().brand.name || S.config.appName || t('appName'); }

/* ================================================================ analysis (TikTok numbers + Claude's notes + own ratings) */
const vidCount = n => `${n} ${n === 1 ? 'Video' : t('statsVideos')}`;
function pctFmt(x) { return (x * 100).toFixed(1).replace('.', prefs.uiLang === 'de' ? ',' : '.') + ' %'; }
function meterList(rows, max) {
  // ranked horizontal bars: name · bar · one figure (one hue, thin bar, rounded data end)
  return `<div class="meter-list">${rows.map(r => `<div class="meter-row" title="${esc(r.tip || '')}">
      <div class="m-name">${r.thumb ? `<img src="${esc(r.thumb)}" alt="">` : ''}<span class="m-txt"><span class="m-t">${r.name}</span>${r.sub ? `<small>${r.sub}</small>` : ''}</span></div>
      <div class="m-bar"><i style="width:${max ? Math.max(1.5, (r.value / max) * 100).toFixed(1) : 0}%"></i></div>
      <div class="m-val">${r.label}</div></div>`).join('')}</div>`;
}
function renderAnalysis(view) {
  const st = S.stats; const an = S.analysis || {};
  const tile = (label, value, sub) => `<div class="kpi"><span class="kpi-label">${label}</span><b class="kpi-value">${value}</b>${sub ? `<span class="kpi-sub">${sub}</span>` : ''}</div>`;
  const rows = (st && !st.error ? st.videos || [] : []).map(r => ({ r, v: r.id ? videoById(r.id) : null }));
  let out = `<div class="list"><div class="section-title">${icon('chart-column', 16)}${t('anTitle')}</div>`;

  // 1) TikTok numbers
  if (rows.length) {
    const views = rows.reduce((a, x) => a + (x.r.views || 0), 0), likes = rows.reduce((a, x) => a + (x.r.likes || 0), 0);
    const plus = rows.reduce((a, x) => { const h = x.r.history || []; return a + (h.length > 1 ? Math.max(0, x.r.views - h[h.length - 2].views) : 0); }, 0);
    out += `<div class="kpi-row">${tile(t('statsFollowers'), st.account?.followers != null ? numFmt(st.account.followers) : '–')}
      ${tile(t('statsViews'), numFmt(views), plus ? `+${numFmt(plus)} ${t('anSinceYesterday')}` : '')}
      ${tile(t('anLikes'), numFmt(likes))}${tile(t('anLikeRate'), views ? pctFmt(likes / views) : '–')}</div>
      <p class="an-asof">${t('statsAt')} ${timeFmt(st.at)} · ${rows.length} ${t('statsVideos')}</p>`;
  } else {
    out += `<div class="an-card an-empty">${icon('chart-column', 22)}<div><b>${t('anNoStats')}</b><p class="muted">${st?.error === 'scope' || !st ? t('statsScope') : st.error ? esc(st.error) : t('statsNone')}</p>
      <button class="btn sm" id="anSettings">${icon('settings', 15)}${t('anOpenSettings')}</button></div></div>`;
  }

  // 2) Claude's analysis (docs/data/analysis.json, written by the daily run)
  const ins = an.insights || [];
  out += `<div class="section-title">${icon('sparkles', 16)}${t('anClaude')}</div><div class="an-card">
    ${an.summary ? `<p class="an-summary">${esc(pickL(an.summary))}</p>` : ''}
    ${ins.length ? `<ul class="an-list">${ins.slice(0, 12).map(i => `<li><span class="an-date">${i.at ? dateFmt(i.at.slice(0, 10)) : ''}</span>${esc(pickL(i.text))}</li>`).join('')}</ul>` : `<p class="muted">${t('anNoInsights')}</p>`}
    ${(an.next || []).length ? `<div class="an-next"><b>${icon('arrow-right', 14)}${t('anNext')}</b><ul>${an.next.map(x => `<li>${esc(pickL(x))}</li>`).join('')}</ul></div>` : ''}
    ${an.updatedAt ? `<p class="an-asof">${t('statsAt')} ${timeFmt(an.updatedAt)}</p>` : ''}</div>`;

  // 3) ranking + groups (only with numbers)
  if (rows.length) {
    const ranked = rows.filter(x => x.v).sort((a, b) => b.r.views - a.r.views);
    if (ranked.length) {
      const max = ranked[0].r.views;
      out += `<div class="section-title">${icon('trophy', 16)}${t('anRanking')}</div><div class="an-card">${meterList(ranked.map(({ r, v }) => {
        const L = v.langs[langOf(v)] || {}; const long = (L.duration || 0) > 60;
        return { name: esc(pickL(v.topic)), thumb: mediaUrl(L.cover || ''), value: r.views, label: numFmt(r.views),
          sub: `${esc(pickL(v.category))} · ${long ? t('lenChipLong') : t('lenChipShort')} · ♥ ${r.views ? pctFmt(r.likes / r.views) : '–'}`,
          tip: `${numFmt(r.views)} ${t('statsViews')} · ${numFmt(r.likes)} Likes · ${numFmt(r.comments)} ${t('anComments')} · ${numFmt(r.shares)} Shares` };
      }), max)}</div>`;
      const group = key => { const m = {}; ranked.forEach(x => { const k = key(x); (m[k] ||= []).push(x.r.views); }); return Object.entries(m).map(([k, a]) => ({ k, n: a.length, avg: a.reduce((s, y) => s + y, 0) / a.length })).sort((a, b) => b.avg - a.avg); };
      const cats = group(x => pickL(x.v.category));
      if (cats.length > 1) out += `<div class="section-title">${icon('shapes', 16)}${t('anByCat')}</div><div class="an-card">${meterList(cats.map(c => ({ name: esc(c.k), sub: vidCount(c.n), value: c.avg, label: numFmt(Math.round(c.avg)), tip: `Ø ${numFmt(Math.round(c.avg))} ${t('statsViews')}` })), cats[0].avg)}</div>`;
      const lens = group(x => ((x.v.langs[langOf(x.v)] || {}).duration || 0) > 60 ? t('lenChipLong') : t('lenChipShort'));
      if (lens.length > 1) out += `<div class="section-title">${icon('timer', 16)}${t('anByLen')}</div><div class="an-card">${meterList(lens.map(c => ({ name: esc(c.k), sub: vidCount(c.n), value: c.avg, label: numFmt(Math.round(c.avg)) })), lens[0].avg)}</div>`;
    }
  }

  // 4) own ratings (swipes + feedback) – available without TikTok numbers
  const counts = { posted: 0, rejected: 0, pending: 0 }; const tags = {};
  S.videos.forEach(v => {
    const s = statusOf(v.id);
    if (['published', 'inbox', 'queued', 'publishing'].includes(s)) counts.posted++; else if (['rejected', 'discarded'].includes(s)) counts.rejected++; else if (s === 'pending') counts.pending++;
    (S.state.items?.[v.id]?.feedback?.tags || []).forEach(g => { tags[g] = (tags[g] || 0) + 1; });
  });
  const rated = counts.posted + counts.rejected;
  out += `<div class="section-title">${icon('hand', 16)}${t('anRatings')}</div><div class="kpi-row">${tile(t('anPosted'), counts.posted)}${tile(t('anRejected'), counts.rejected)}${tile(t('anOpen'), counts.pending)}${tile(t('anHitRate'), rated ? pctFmt(counts.posted / rated) : '–')}</div>`;
  const tl = Object.entries(tags).sort((a, b) => b[1] - a[1]);
  if (tl.length) out += `<div class="an-card"><p class="an-sub">${t('anFbTags')}</p>${meterList(tl.map(([g, n]) => ({ name: esc(t('fbTags.' + g)), value: n, label: String(n) })), tl[0][1])}</div>`;
  out += `</div>`;
  view.innerHTML = out;
  $('#anSettings')?.addEventListener('click', () => openSettings('connection'));
}

/* ================================================================ settings */
function openSettings(focus) {
  if (typeof focus !== 'string') focus = null;
  const st = S.store; const cfg = settings(); const voices = cfg.voices;
  const seg = (id, val, opts) => `<div class="seg" id="${id}">${opts.map(([v, l, ic]) => `<button data-v="${v}" class="${val === v ? 'on' : ''}">${ic ? icon(ic, 15) : ''}${l}</button>`).join('')}</div>`;
  const sw = (id, on) => `<label class="switch"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span></span></label>`;
  const tikKey = tiktokClientKey();
  const hasStatsScope = (S.account?.scope || '').includes('video.list'); const needStatsScope = !!cfg.tiktok.stats && !!S.account && !hasStatsScope;
  const voiceNote = o => o.note || `${o.region} · ${t('voiceQ.' + o.q)}`;
  const voiceList = lang => VOICES[lang].map((o, i) => `<div class="voice-opt"><label><input type="radio" name="voice-${lang}" value="${o.key}" ${(voiceKey(voices[lang]) || DEFAULT_VOICE[lang]) === o.key ? 'checked' : ''}><span><b>${lang === 'en' ? `${i + 1} · ` : ''}${esc(o.name)}</b> <span class="muted" style="font-size:13px">${esc(voiceNote(o))}</span></span></label><button class="icon-btn" data-play="voices/${o.key}" aria-label="play">${icon('play', 16)}</button></div>`).join('');
  const timeInputs = (kind, times, labels) => times.map((tm, i) => `<label class="time-field">${labels ? `<span>${labels[i]}</span>` : ''}<input type="time" class="input" data-${kind}="${i}" value="${esc(tm)}">${!labels && times.length > 1 ? `<button class="icon-btn sm" data-rm${kind}="${i}" aria-label="${t('removeTime')}">${icon('x', 15)}</button>` : ''}</label>`).join('');
  const posting = cfg.posting;
  const sheet = openSheet(`
    <div class="sheet-head"><h2>${t('settings')}</h2><button class="icon-btn" data-close>${icon('x', 18)}</button></div>

    <div class="group-title">${icon('palette', 15)}${t('sDesign')}</div>
    <div class="group">
      <div class="set-row"><span class="lbl">${t('sTheme')}</span>${seg('sTheme', prefs.theme, [['dark', t('themeDark'), 'moon'], ['light', t('themeLight'), 'sun'], ['auto', t('themeAuto'), 'monitor']])}</div>
      <div class="set-row col"><span class="lbl">${t('sAccent')}</span><div class="swatches">
        ${ACCENTS.map(c => `<button class="swatch ${prefs.accent === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
        <span class="swatch ${ACCENTS.includes(prefs.accent) ? '' : 'on'}" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" title="${t('sCustom')}"><input type="color" id="sColor" value="${prefs.accent}"></span>
      </div></div>
      <div class="set-row"><span class="lbl">${t('sRadius')}</span><input type="range" class="range" id="sRadius" min="6" max="34" value="${prefs.radius}"></div>
    </div>

    <div class="group-title">${icon('layout-grid', 15)}${t('sLayout')}</div>
    <div class="group">
      <div class="set-row"><span class="lbl">${t('sLayout')}</span>${seg('sLayoutSeg', prefs.layout, [['stack', t('layoutStack'), 'layers'], ['grid', t('layoutGrid'), 'layout-grid']])}</div>
      <div class="set-row"><span class="lbl">${t('sNav')}</span>${seg('sNav', prefs.nav, [['bottom', t('navBottom')], ['top', t('navTop')]])}</div>
      <div class="set-row"><span class="lbl">${t('sDensity')}</span>${sw('sDensity', prefs.density === 'compact')}</div>
    </div>

    <div class="group-title">${icon('languages', 15)}${t('sLanguage')}</div>
    <div class="group">
      <div class="set-row"><span class="lbl">${t('sUiLang')}</span>${seg('sUi', prefs.uiLang, [['de', 'Deutsch'], ['en', 'English']])}</div>
      <div class="set-row"><span class="lbl">${t('sVideoLang')}</span>${seg('sVid', prefs.videoLang, [['en', 'English'], ['de', 'Deutsch']])}</div>
    </div>

    <div class="group-title" id="sec-production">${icon('clapperboard', 15)}${t('sProduction')}</div>
    <div class="group">
      <div class="set-row col"><span class="lbl">${t('sProdTimes')}<small>${t('sProdTimesHint')}</small></span>
        <div class="times">${timeInputs('prod', cfg.production.times, [t('slot1'), t('slot2')])}</div></div>
      <div class="set-row col"><span class="lbl">${t('sLength')}<small>${t('sLengthHint')}</small></span>
        ${seg('sLength', cfg.production.length, [['short', t('lenShort')], ['long', t('lenLong'), 'badge-euro'], ['mix', t('lenMix')]])}</div>
      <div class="set-row"><span class="lbl">${t('sLangs')}<small>${t('sLangsHint')}</small></span>
        <div class="seg" id="sLangs">${[['en', t('langEn')], ['de', t('langDe')]].map(([v, l]) => `<button data-v="${v}" class="${cfg.languages.includes(v) ? 'on' : ''}">${cfg.languages.includes(v) ? icon('check', 14) : ''}${l}</button>`).join('')}</div></div>
      <div class="set-row col"><span class="lbl">${t('sBrand')}</span><input class="input" id="sBrandName" maxlength="28" value="${esc(cfg.brand.name)}" placeholder="Fact Drop"></div>
      <div class="set-row col"><span class="lbl">${t('sHandle')}<small>${t('sHandleHint')}</small></span><input class="input" id="sHandle" maxlength="30" value="${esc(cfg.brand.handle)}" placeholder="@…"></div>
      <div class="set-row col"><span class="lbl">${t('sMusic')}<small>${t('sMusicHint')}</small></span>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${seg('sMusic', cfg.music, MUSIC.map(m => [m, t('music.' + m)]))}
        <button class="icon-btn" id="sMusicPlay" aria-label="play" ${cfg.music === 'none' ? 'disabled style="opacity:.35"' : ''}>${icon('play', 16)}</button></div></div>
    </div>

    <div class="group-title" id="sec-publishing">${icon('send', 15)}${t('sPublishing')}</div>
    <div class="group">
      <div class="set-row"><span class="lbl">${t('sPostWhen')}</span>${seg('sPostMode', posting.mode, [['swipe', t('postSwipe'), 'hand'], ['time', t('postTime'), 'clock']])}</div>
      ${posting.mode === 'time' ? `<div class="set-row col"><span class="lbl">${t('sPostTimes')}<small>${t('sPostTimesHint')}</small></span>
        <div class="times">${timeInputs('post', posting.times)}${posting.times.length < 4 ? `<button class="btn sm" id="sAddPostTime">${icon('plus', 15)}${t('addTime')}</button>` : ''}</div></div>` : ''}
      <div class="set-row"><span class="lbl">${t('sShowOverlay')}</span>${sw('sOverlay', prefs.showOverlay)}</div>
      <div class="set-row"><span class="lbl">${t('sDefaultPrivacy')}</span><select class="select" id="sPriv" style="width:auto;min-height:38px;padding:6px 12px">${['PUBLIC_TO_EVERYONE', 'FOLLOWER_OF_CREATOR', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY'].map(o => `<option value="${o}" ${postPrivacy() === o ? 'selected' : ''}>${t('privacy.' + o)}</option>`).join('')}</select></div>
      <div class="set-row"><span class="lbl">${t('sDefaultMode')}</span>${seg('sMode', postUpload(), [['direct', t('postModeDirect').split(' ')[0]], ['inbox', t('postDrafts')]])}</div>
    </div>

    <div class="group-title" id="sec-voice">${icon('mic', 15)}${t('sVoice')}</div>
    <div class="group">
      <div class="set-row col"><span class="lbl">${t('voiceEn')}<small>${t('voiceNote')}</small></span>${voiceList('en')}</div>
      <div class="set-row col"><span class="lbl">${t('voiceDe')}</span>${voiceList('de')}</div>
    </div>

    <div class="group-title" id="sec-connection">${icon('link', 15)}${t('sConnection')}</div>
    <div class="group">
      <div class="set-row"><span class="lbl">${t('sMode')}<small>${{ github: t('modeGithub'), local: t('modeLocal'), device: t('modeDevice') }[st.mode]}</small></span><span class="status ${st.mode === 'device' ? 'warn' : 'ok'}">${st.mode}</span></div>
      <div class="set-row col"><span class="lbl">${t('sRepo')}</span><input class="input" id="sRepo" placeholder="besitzer/repo" value="${esc(st.owner && st.repo ? `${st.owner}/${st.repo}` : '')}"></div>
      <div class="set-row col"><span class="lbl">${t('sToken')}<small>${t('sTokenHint')}</small></span><input class="input" id="sToken" type="password" autocomplete="off" placeholder="${esc(t('sTokenPh'))}" value="${esc(st.token)}">
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm primary" id="sSaveConn">${icon('check', 15)}${t('save')}</button><button class="btn sm" id="sTest">${icon('refresh-cw', 15)}${t('sTest')}</button><button class="btn sm" id="sLink" ${st.token ? '' : 'disabled'}>${icon('copy', 15)}${t('sDeviceLink')}</button></div></div>
      <div class="set-row col"><span class="lbl">${t('sTikTokKey')}<small>${t('sTikTokKeyHint')}</small></span>
        <input class="input" id="sTikKey" autocomplete="off" spellcheck="false" placeholder="aw…" value="${esc(tikKey)}" ${S.config.tiktok?.clientKey ? 'disabled' : ''}></div>
      <div class="set-row"><span class="lbl">${t('sTikTok')}<small>${S.accountError ? `<span style="color:var(--nope)">${esc(S.accountError)}</span>` : S.account ? `${t('sTikTokConnected')} ${esc(S.account.nickname || S.account.username || '')}` : tikKey ? t('sTikTokReady') : t('sTikTokMissingKey')}</small></span>
        <button class="btn sm ${S.account && !needStatsScope ? '' : 'primary'}" id="sTik" ${tikKey && st.mode !== 'device' ? '' : 'disabled'}>${icon(S.account ? 'refresh-cw' : 'link', 15)}${t('sTikTokConnect')}</button></div>
      <div class="set-row"><span class="lbl">${t('sTikStats')}<small>${needStatsScope ? `<span style="color:var(--warn, #e0a53a)">${t('sTikStatsReconnect')}</span>` : hasStatsScope ? t('sTikStatsOn') : t('sTikStatsHint')}</small></span>${sw('sTikStats', !!cfg.tiktok.stats)}</div>
    </div>

    <div class="group-title">${icon('info', 15)}${t('sAbout')}</div>
    <div class="group"><div class="set-row"><span class="lbl">${t('lastSync')}<small>${st.lastSync ? timeFmt(st.lastSync.toISOString()) : '–'}</small></span><button class="btn sm" id="sSync">${icon('refresh-cw', 15)}${t('syncNow')}</button></div></div>
  `);
  if (focus) requestAnimationFrame(() => $(`#sec-${focus}`, sheet)?.scrollIntoView({ block: 'start' }));
  const reopen = () => { const top = sheet.scrollTop; openSettings(); const s2 = $('#sheetBd .sheet'); if (s2) { s2.style.animation = 'none'; s2.scrollTop = top; } };
  const saveSettings = (patch, msg) => { commit({ type: 'settings', id: '_settings', patch }, msg); toast(t('saved')); };
  const segBind = (id, fn) => $$(`#${id} button`, sheet).forEach(b => b.onclick = () => { $$(`#${id} button`, sheet).forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); });
  segBind('sTheme', v => savePrefs({ theme: v }));
  segBind('sLayoutSeg', v => { savePrefs({ layout: v }); render(); });
  segBind('sNav', v => { savePrefs({ nav: v }); renderShell(); render(); });
  segBind('sUi', v => { savePrefs({ uiLang: v }); renderShell(); render(); openSettings(); });
  segBind('sVid', v => { savePrefs({ videoLang: v }); render(); });
  segBind('sMode', v => { savePrefs({ defaultMode: v }); saveSettings({ posting: { upload: v } }, `Standard-Upload: ${v}`); });
  $$('.swatch[data-c]', sheet).forEach(b => b.onclick = () => { savePrefs({ accent: b.dataset.c }); $$('.swatch', sheet).forEach(x => x.classList.toggle('on', x === b)); });
  $('#sColor', sheet).oninput = e => savePrefs({ accent: e.target.value });
  $('#sRadius', sheet).oninput = e => savePrefs({ radius: +e.target.value });
  $('#sDensity', sheet).onchange = e => savePrefs({ density: e.target.checked ? 'compact' : 'normal' });
  $('#sOverlay', sheet).onchange = e => savePrefs({ showOverlay: e.target.checked });
  $('#sPriv', sheet).onchange = e => { savePrefs({ defaultPrivacy: e.target.value }); saveSettings({ posting: { privacy: e.target.value } }, `Standard-Sichtbarkeit: ${e.target.value}`); };

  // production (read by Claude on every run)
  $$('[data-prod]', sheet).forEach(inp => inp.onchange = () => {
    if (!inp.value) return;
    const cur = settings(); const times = [...cur.production.times]; times[+inp.dataset.prod] = inp.value;
    let tz = cur.production.tz; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* keep */ }
    saveSettings({ production: { times, tz } }, `Produktionszeiten: ${times.join(', ')}`);
  });
  segBind('sLength', v => { saveSettings({ production: { length: v } }, `Video-Länge: ${v}`); render(); });
  $$('#sLangs button', sheet).forEach(b => b.onclick = () => {
    const set = new Set(settings().languages); set.has(b.dataset.v) ? set.delete(b.dataset.v) : set.add(b.dataset.v);
    if (!set.size) return;
    saveSettings({ languages: ['en', 'de'].filter(l => set.has(l)) }, `Video-Sprachen: ${[...set].join(', ')}`); reopen();
  });
  $('#sBrandName', sheet).onchange = e => { saveSettings({ brand: { name: e.target.value.trim() } }, 'Name im Video'); renderShell(); render(); };
  $('#sHandle', sheet).onchange = e => { const h = e.target.value.trim().replace(/^@*/, ''); saveSettings({ brand: { handle: h ? '@' + h : '' } }, 'TikTok-Name'); };
  segBind('sMusic', v => { saveSettings({ music: v }, `Musik: ${v}`); const pb = $('#sMusicPlay', sheet); pb.disabled = v === 'none'; pb.style.opacity = v === 'none' ? .35 : 1; });
  let audio;
  const play = path => { audio?.pause(); audio = new Audio(`media/${path}.mp3`); audio.play().catch(() => toast('–')); };
  $('#sMusicPlay', sheet).onclick = () => { const m = $('#sMusic button.on', sheet)?.dataset.v; if (m && m !== 'none') play(`music/${m}`); };
  sheet.closest('.backdrop').addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.classList.contains('backdrop')) audio?.pause(); });

  // posting
  segBind('sPostMode', v => { saveSettings({ posting: { mode: v } }, v === 'time' ? 'Post = Zeit' : 'Post = Swipe'); reopen(); });
  $$('[data-post]', sheet).forEach(inp => inp.onchange = () => {
    if (!inp.value) return;
    const times = [...settings().posting.times]; times[+inp.dataset.post] = inp.value;
    saveSettings({ posting: { times: [...new Set(times)].sort() } }, 'Posting-Zeiten');
  });
  $$('[data-rmpost]', sheet).forEach(b => b.onclick = () => { saveSettings({ posting: { times: settings().posting.times.filter((_, i) => i !== +b.dataset.rmpost) } }, 'Posting-Zeit entfernt'); reopen(); });
  $('#sAddPostTime', sheet)?.addEventListener('click', () => {
    const cur = settings().posting.times; const last = cur[cur.length - 1] || '12:00'; const h = (+last.slice(0, 2) + 3) % 24;
    saveSettings({ posting: { times: [...new Set([...cur, `${String(h).padStart(2, '0')}:00`])].sort() } }, 'Posting-Zeit hinzugefügt'); reopen();
  });

  // voices
  $$('[data-play]', sheet).forEach(b => b.onclick = () => play(b.dataset.play));
  ['de', 'en'].forEach(lang => $$(`input[name=voice-${lang}]`, sheet).forEach(r => r.onchange = () => {
    const o = VOICES[lang].find(x => x.key === r.value);
    commit({ type: 'voices', id: '_settings', voices: { [lang]: o.v } }, `Stimme ${lang}: ${o.name}`);
    toast(t('saved'));
  }));

  // connection
  // pasting a device link into the token field connects right away (home-screen apps on iPhone have their own storage)
  $('#sToken', sheet).addEventListener('input', e => {
    const c = parseDeviceLink(e.target.value); if (!c) return;
    $('#sRepo', sheet).value = `${c.owner}/${c.repo}`; e.target.value = c.token; $('#sSaveConn', sheet).click();
  });
  $('#sSaveConn', sheet).onclick = async () => {
    const [owner, repo] = $('#sRepo', sheet).value.trim().split('/');
    st.saveConn({ owner: owner || '', repo: repo || '', token: $('#sToken', sheet).value.trim() });
    await st.detectMode();
    if (st.mode === 'github') { try { await st.ensureStateBranch(); await st.flushDeviceState(); } catch (e) { toast(t('connFail') + ': ' + e.message); } }
    toast(t('saved')); closeSheet(); await refresh(true); renderShell(); render();
  };
  $('#sTest', sheet).onclick = async () => {
    const [owner, repo] = $('#sRepo', sheet).value.trim().split('/');
    st.saveConn({ owner: owner || '', repo: repo || '', token: $('#sToken', sheet).value.trim() });
    try { const r = await st.testConnection(); toast(r.push ? `${t('connOk')} (${r.name})` : `${r.name}: nur Lesen – Token braucht „Contents: write“`); }
    catch (e) { toast(`${t('connFail')}: ${e.status || e.message}`); }
  };
  $('#sLink', sheet).onclick = async () => {
    const payload = btoa(JSON.stringify({ owner: st.owner, repo: st.repo, token: st.token }));
    const url = `${location.origin}${location.pathname}#connect=${payload}`;
    try { await navigator.clipboard.writeText(url); toast(`${t('copied')} ${t('sDeviceLinkWarn')}`); } catch { prompt(t('sDeviceLink'), url); }
  };
  $('#sTikKey', sheet).onchange = e => { saveSettings({ tiktok: { clientKey: e.target.value.trim() } }, 'TikTok Client Key'); reopen(); };
  $('#sTik', sheet).onclick = startTikTokAuth;
  $('#sTikStats', sheet).onchange = e => { saveSettings({ tiktok: { stats: e.target.checked } }, `TikTok-Statistik ${e.target.checked ? 'an' : 'aus'}`); reopen(); };
  $('#sSync', sheet).onclick = () => refresh(true);
}

function tiktokClientKey() { return (S.config.tiktok?.clientKey || settings().tiktok.clientKey || '').trim(); }
function tiktokScopes(cfg) {
  const base = (cfg.scopes || 'user.info.basic,video.publish,video.upload').split(',');
  if (settings().tiktok.stats) base.push('user.info.stats', 'video.list');
  return [...new Set(base.map(s => s.trim()).filter(Boolean))].join(',');
}
function statsOf(id) { return (S.stats?.videos || []).find(x => x.id === id) || null; }
function numFmt(n) {
  const de = prefs.uiLang === 'de'; n = n || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '').replace('.', de ? ',' : '.') + (de ? ' Mio.' : 'M');
  if (n >= 1e4) return Math.round(n / 1e3) + (de ? ' Tsd.' : 'K');
  return n.toLocaleString(de ? 'de-DE' : 'en-US');
}
function statsLine(r) {
  if (!r) return '';
  const h = r.history || []; const prev = h.length > 1 ? h[h.length - 2] : null; const plus = prev ? r.views - prev.views : 0;
  return `<div class="line stats-line">${icon('eye', 13)} ${numFmt(r.views)}${plus > 0 ? ` <small>+${numFmt(plus)}</small>` : ''} · ${icon('heart', 13)} ${numFmt(r.likes)} · ${icon('message-circle', 13)} ${numFmt(r.comments)} · ${icon('share-2', 13)} ${numFmt(r.shares)}</div>`;
}
function statsHead() {
  const st = S.stats;
  if (!st) return S.account ? `<div class="stats-head muted">${icon('chart-column', 15)} ${t('statsNone')}</div>` : '';
  if (st.error === 'scope') return `<div class="stats-head muted">${icon('chart-column', 15)} ${t('statsScope')}</div>`;
  if (st.error) return `<div class="stats-head" style="color:var(--nope)">${icon('circle-alert', 15)} ${esc(st.error)}</div>`;
  const vids = st.videos || []; const views = vids.reduce((a, r) => a + (r.views || 0), 0);
  return `<div class="stats-head">${icon('chart-column', 15)} <b>${numFmt(views)}</b> ${t('statsViews')}${st.account?.followers != null ? ` · <b>${numFmt(st.account.followers)}</b> ${t('statsFollowers')}` : ''} · ${vids.length} ${t('statsVideos')}<small>${t('statsAt')} ${timeFmt(st.at)}</small></div>`;
}
function startTikTokAuth() {
  const cfg = { ...(S.config.tiktok || {}), clientKey: tiktokClientKey() };
  const stateTok = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const redirect = cfg.redirectUri || new URL('callback.html', location.href).href.split('#')[0].split('?')[0];
  LS.set('fs.oauth', JSON.stringify({ state: stateTok, redirect }));
  const u = new URL('https://www.tiktok.com/v2/auth/authorize/');
  u.search = new URLSearchParams({ client_key: cfg.clientKey, response_type: 'code', scope: tiktokScopes(cfg), redirect_uri: redirect, state: stateTok }).toString();
  location.href = u.toString();
}

/* ================================================================ data loading */
async function refresh(manual = false) {
  if (S.refreshing) return; S.refreshing = true;
  S.store.setStatus('busy');
  try {
    const [cat, files] = await Promise.all([S.store.loadCatalog(), S.store.loadStateFiles()]);
    S.videos = cat.videos; S.plan = cat.plan; S.analysis = cat.analysis;
    S.state = files['state.json']; S.log = files['publish-log.json'] || { items: {} }; const acc = files['tiktok-account.json']; S.account = acc && !acc.error ? acc : null; S.accountError = acc?.error || null; S.stats = files['stats.json'] || null;
    S.store.setStatus('ok');
    // keep the card that is currently playing: only re-render when the visible queue changed
    const topId = $('.card:not(.back)')?.dataset.id;
    kickDue();
    if (S.view === 'studio' && !manual) { updateBadges(); studioStatus(); }
    else if (!(S.view === 'swipe' && topId && queue()[0]?.id === topId && !manual)) render(); else updateBadges();
  } catch (e) {
    console.error(e); S.store.setStatus('error'); if (manual) toast(`${t('offline')}: ${e.message}`);
  } finally { S.refreshing = false; }
}
let pollTimer = null;
function schedulePoll() {
  clearTimeout(pollTimer);
  const busy = Object.keys(S.state.items || {}).some(id => ['queued', 'publishing'].includes(statusOf(id)) && !(S.state.items[id]?.post?.scheduleAt && new Date(S.state.items[id].post.scheduleAt) > new Date()));
  pollTimer = setTimeout(async () => { if (document.visibilityState === 'visible') { await refresh(); kickStuck(); } schedulePoll(); }, busy ? 15000 : 90000);
}
/** TikTok still processing an upload: while the site is open, ask GitHub for a status check every 5 min
    (GitHub's own 15-min timer often skips runs). After 30 min the check uploads the video again. */
function kickStuck() {
  if (!S.store.canWrite) return;
  const stuck = Object.entries(S.log.items || {}).some(([id, lg]) => statusOf(id) === 'publishing' && lg.at && Date.now() - new Date(lg.at) > 4 * 60e3);
  let last = 0; try { last = +(sessionStorage.getItem('fs.kickStuck') || 0); } catch { /* ignore */ }
  if (!stuck || Date.now() - last < 5 * 60e3) return;
  try { sessionStorage.setItem('fs.kickStuck', String(Date.now())); } catch { /* ignore */ }
  S.store.triggerPublish('').catch(e => console.warn('status check dispatch failed', e));
}

/** device link "…#connect=<base64 {owner, repo, token}>" -> connection (also pasted as text, e.g. in the home-screen app) */
function parseDeviceLink(text) {
  const m = String(text || '').match(/connect=([A-Za-z0-9+/=%_-]+)/);
  if (!m) return null;
  try { const c = JSON.parse(atob(decodeURIComponent(m[1]))); return c?.token ? c : null; } catch { return null; }
}

/* ================================================================ boot */
async function boot() {
  applyPrefs();
  try { S.config = await (await fetch('config.json', { cache: 'no-store' })).json(); } catch { S.config = {}; }
  S.store = new Store(S.config);
  // device link: #connect=<base64 {owner, repo, token}>
  const c = parseDeviceLink(location.hash);
  if (c) S.store.saveConn(c);
  if (/connect=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  await S.store.detectMode();
  S.store.onStatus(() => { const p = $('#syncPill'); if (p) { p.dataset.s = S.store.status; p.querySelector('.txt').textContent = syncText(); } });
  renderShell();
  $('#view').innerHTML = `<div class="empty"><div class="big-ic">${icon('loader-circle', 28, 'spin')}</div></div>`;
  await refresh(true);
  schedulePoll();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyPrefs);
  document.addEventListener('keydown', e => {
    if (S.view !== 'swipe' || $('#sheetBd') || $('#postOverlay') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
    const top = $('.card:not(.back)');
    if (e.key === 'ArrowRight') flyOut(top, 1);
    if (e.key === 'ArrowLeft') flyOut(top, -1);
    if (e.key === 'm' && top) toggleMute(top);
    if (e.key === ' ' && top) { e.preventDefault(); togglePlay(top); }
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && top) {
      e.preventDefault(); const x = Math.round(Math.min(1, Math.max(0, (S.muted ? 0 : prefs.volume) + (e.key === 'ArrowUp' ? 0.1 : -0.1))) * 100) / 100;
      setVolume(top, x); savePrefs({ volume: x || prefs.volume });
    }
  });
}
boot();
