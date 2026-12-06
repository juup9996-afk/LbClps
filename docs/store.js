// Data layer. Three modes:
//  github – reads/writes via the GitHub API (works from every device, needs a token)
//  local  – python3 server/serve.py on localhost, writes JSON files on disk
//  device – nothing configured: read-only catalog, decisions stay in this browser
//
// Files:  main branch  docs/data/videos.json, docs/data/plan.json   (written by the generator)
//         app-state    state.json, publish-log.json, tiktok-account.json (written by website + Actions)

// localStorage can be unavailable (private mode, sandboxed frames) – never let that break the app
export const LS = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } }, remove: k => { try { localStorage.removeItem(k); } catch { /* ignore */ } } };

const LS_CONN = 'fs.conn';
const LS_DEVICE_STATE = 'fs.deviceState';
export const STATE_FILES = ['state.json', 'publish-log.json', 'tiktok-account.json', 'stats.json'];

const emptyState = () => ({ version: 1, items: {}, settings: {}, requests: [], updatedAt: null });
const EMPTY = { 'state.json': emptyState, 'publish-log.json': () => ({ items: {} }), 'tiktok-account.json': () => null, 'stats.json': () => null };

const b64encode = str => { const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach(b => (bin += String.fromCharCode(b))); return btoa(bin); };
const b64decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));

export class Store {
  constructor(config) {
    this.config = config;
    this.conn = JSON.parse(LS.get(LS_CONN) || '{}');
    const gh = config.github || {};
    // Auto-detect owner/repo on GitHub Pages: https://<owner>.github.io/<repo>/
    const m = location.hostname.match(/^([^.]+)\.github\.io$/);
    this.owner = this.conn.owner || gh.owner || (m ? m[1] : '');
    this.repo = this.conn.repo || gh.repo || (m ? (location.pathname.split('/')[1] || `${m[1]}.github.io`) : '');
    this.branch = gh.branch || 'main';
    this.stateBranch = gh.stateBranch || 'app-state';
    this.docsDir = gh.docsDir ?? 'docs';
    this.mode = 'device';
    this.shas = {};
    this.listeners = new Set();
    this.status = 'idle';
    this.lastSync = null;
  }

  get token() { return this.conn.token || ''; }
  get canWrite() { return this.mode !== 'device'; }

  saveConn(patch) {
    this.conn = { ...this.conn, ...patch };
    if (patch.owner !== undefined) this.owner = patch.owner;
    if (patch.repo !== undefined) this.repo = patch.repo;
    LS.set(LS_CONN, JSON.stringify(this.conn));
  }

  onStatus(fn) { this.listeners.add(fn); }
  setStatus(s) { this.status = s; if (s === 'ok') this.lastSync = new Date(); this.listeners.forEach(f => f(s)); }

  async detectMode() {
    if (this.token && this.owner && this.repo) this.mode = 'github';
    else if (/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(location.hostname) || location.hostname.endsWith('.local')) {
      try { const r = await fetch('api/ping', { cache: 'no-store' }); this.mode = r.ok ? 'local' : 'device'; } catch { this.mode = 'device'; }
    } else this.mode = 'device';
    return this.mode;
  }

  // ---------------------------------------------------------------- GitHub API
  async gh(path, opts = {}) {
    const r = await fetch(`https://api.github.com/repos/${this.owner}/${this.repo}${path}`, {
      cache: 'no-store', ...opts,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${this.token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opts.headers || {}) },
    });
    if (!r.ok) { const e = new Error(`GitHub ${r.status}: ${(await r.text()).slice(0, 200)}`); e.status = r.status; throw e; }
    return r.status === 204 ? null : r.json();
  }

  async ghGetFile(path, ref) {
    try {
      const j = await this.gh(`/contents/${path}?ref=${encodeURIComponent(ref)}`);
      this.shas[`${ref}:${path}`] = j.sha;
      if (!j.content && j.download_url) return JSON.parse(await (await fetch(j.download_url, { cache: 'no-store' })).text());
      return JSON.parse(b64decode(j.content));
    } catch (e) {
      if (e.status === 404) { delete this.shas[`${ref}:${path}`]; return undefined; }
      throw e;
    }
  }

  /** binary file (e.g. a trend screenshot) on the app-state branch – GitHub connection only */
  async putStateFile(path, base64, message) {
    if (this.mode !== 'github') throw new Error('Nur mit GitHub-Verbindung');
    await this.ensureStateBranch();
    await this.gh(`/contents/${path}`, { method: 'PUT', body: JSON.stringify({ message: `${message} [web]`, content: base64, branch: this.stateBranch }) });
  }
  async deleteStateFile(path, message) {
    if (this.mode !== 'github') return;
    try {
      const j = await this.gh(`/contents/${path}?ref=${encodeURIComponent(this.stateBranch)}`);
      await this.gh(`/contents/${path}`, { method: 'DELETE', body: JSON.stringify({ message: `${message} [web]`, sha: j.sha, branch: this.stateBranch }) });
    } catch (e) { if (e.status !== 404) throw e; }
  }
  /** object URL for a file on the app-state branch (for thumbnails) */
  async stateFileUrl(path) {
    if (this.mode !== 'github') return null;
    const r = await fetch(`https://api.github.com/repos/${this.owner}/${this.repo}/contents/${path}?ref=${encodeURIComponent(this.stateBranch)}`,
      { headers: { Accept: 'application/vnd.github.raw', Authorization: `Bearer ${this.token}` } });
    return r.ok ? URL.createObjectURL(await r.blob()) : null;
  }

  async ensureStateBranch() {
    try { await this.gh(`/git/ref/heads/${this.stateBranch}`); return; } catch (e) { if (e.status !== 404) throw e; }
    // orphan branch containing only the state files
    const tree = await this.gh('/git/trees', { method: 'POST', body: JSON.stringify({ tree: [
      { path: 'state.json', mode: '100644', type: 'blob', content: JSON.stringify(emptyState(), null, 2) + '\n' },
      { path: 'publish-log.json', mode: '100644', type: 'blob', content: '{\n  "items": {}\n}\n' },
      { path: 'README.md', mode: '100644', type: 'blob', content: '# App-Status\nDieser Branch speichert Swipes, Feedback und Upload-Status der Webseite. Nicht manuell bearbeiten.\n' },
    ] }) });
    const commit = await this.gh('/git/commits', { method: 'POST', body: JSON.stringify({ message: 'App-Status anlegen', tree: tree.sha, parents: [] }) });
    await this.gh('/git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${this.stateBranch}`, sha: commit.sha }) });
  }

  // ---------------------------------------------------------------- reading
  /** any JSON file under docs/data (fresh from GitHub when connected, else from the website) */
  async loadData(name) {
    if (this.mode === 'github') {
      try { const v = await this.ghGetFile(`${this.docsDir ? this.docsDir + '/' : ''}data/${name}`, this.branch); if (v !== undefined) return v; } catch (e) { console.warn(e); }
    }
    try { const r = await fetch(`data/${name}?t=${Date.now()}`, { cache: 'no-store' }); return r.ok ? r.json() : null; } catch { return null; }
  }

  async loadCatalog() {
    const read = async name => {
      if (this.mode === 'github') {
        try { const v = await this.ghGetFile(`${this.docsDir ? this.docsDir + '/' : ''}data/${name}`, this.branch); if (v !== undefined) return v; } catch (e) { console.warn(e); }
      }
      const r = await fetch(`data/${name}?t=${Date.now()}`, { cache: 'no-store' });
      return r.ok ? r.json() : null;
    };
    const [videos, plan, analysis, bank] = await Promise.all([read('videos.json'), read('plan.json'), read('analysis.json').catch(() => null), read('idea-bank.json').catch(() => null)]);
    return { videos: videos?.videos || [], plan: plan || { items: [], ideas: [] }, analysis: analysis || null, bank: bank?.ideas || [] };
  }

  async loadStateFiles() {
    const out = {};
    if (this.mode === 'github') {
      await Promise.all(STATE_FILES.map(async f => { out[f] = (await this.ghGetFile(f, this.stateBranch)) ?? EMPTY[f](); }));
    } else if (this.mode === 'local') {
      await Promise.all(STATE_FILES.map(async f => { const r = await fetch(`api/state/${f}`, { cache: 'no-store' }); out[f] = r.ok ? await r.json() : EMPTY[f](); }));
    } else {
      // device mode: try the public state branch (read-only) + local decisions
      let remote = null;
      if (this.owner && this.repo) {
        await Promise.all(STATE_FILES.map(async f => {
          try { const r = await fetch(`https://raw.githubusercontent.com/${this.owner}/${this.repo}/${this.stateBranch}/${f}?t=${Date.now()}`, { cache: 'no-store' }); if (r.ok) (remote ||= {})[f] = await r.json(); } catch { /* offline */ }
        }));
      }
      STATE_FILES.forEach(f => { out[f] = remote?.[f] ?? EMPTY[f](); });
      const local = JSON.parse(LS.get(LS_DEVICE_STATE) || 'null');
      if (local) out['state.json'] = mergeState(out['state.json'], local);
    }
    return out;
  }

  // ---------------------------------------------------------------- writing
  /** Read-modify-write of state.json. `mutate` receives the freshest state and changes it in place. */
  async updateState(mutate, message = 'Update') {
    this.setStatus('busy');
    try {
      if (this.mode === 'github') {
        for (let attempt = 0; attempt < 5; attempt++) {
          let cur = await this.ghGetFile('state.json', this.stateBranch);
          if (cur === undefined) { await this.ensureStateBranch(); cur = await this.ghGetFile('state.json', this.stateBranch); }
          cur = cur || emptyState();
          mutate(cur);
          cur.updatedAt = new Date().toISOString();
          try {
            await this.gh('/contents/state.json', { method: 'PUT', body: JSON.stringify({
              message: `${message} [web]`, branch: this.stateBranch, content: b64encode(JSON.stringify(cur, null, 2) + '\n'),
              ...(this.shas[`${this.stateBranch}:state.json`] ? { sha: this.shas[`${this.stateBranch}:state.json`] } : {}),
            }) });
            this.setStatus('ok');
            return cur;
          } catch (e) {
            if (e.status === 409 || e.status === 422) { await new Promise(r => setTimeout(r, 400 + attempt * 500)); continue; }
            throw e;
          }
        }
        throw new Error('Konflikt beim Speichern – bitte erneut versuchen');
      }
      if (this.mode === 'local') {
        const r = await fetch('api/state/state.json', { cache: 'no-store' });
        const cur = r.ok ? await r.json() : emptyState();
        mutate(cur); cur.updatedAt = new Date().toISOString();
        const w = await fetch('api/state/state.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cur, null, 2) });
        if (!w.ok) throw new Error('Lokaler Server: ' + w.status);
        this.setStatus('ok');
        return cur;
      }
      const cur = JSON.parse(LS.get(LS_DEVICE_STATE) || 'null') || emptyState();
      mutate(cur); cur.updatedAt = new Date().toISOString();
      LS.set(LS_DEVICE_STATE, JSON.stringify(cur));
      this.setStatus('ok');
      return cur;
    } catch (e) { this.setStatus('error'); throw e; }
  }

  /** After connecting GitHub: push decisions that were made in device mode. */
  async flushDeviceState() {
    const local = JSON.parse(LS.get(LS_DEVICE_STATE) || 'null');
    if (!local || this.mode === 'device') return false;
    await this.updateState(cur => { Object.assign(cur, mergeState(cur, local)); }, 'Entscheidungen von Gerät übernehmen');
    LS.remove(LS_DEVICE_STATE);
    return true;
  }

  /** Start the publish run right away (otherwise the hourly fallback picks it up). */
  async triggerPublish(videoId) {
    if (this.mode === 'github') {
      await this.gh('/actions/workflows/publish.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: this.branch, inputs: { video_id: videoId } }) });
      return 'github';
    }
    if (this.mode === 'local') {
      const r = await fetch('api/publish', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ video_id: videoId }) });
      if (!r.ok) throw new Error(await r.text());
      return 'local';
    }
    return 'none';
  }

  async triggerTikTokConnect(code, redirectUri) {
    if (this.mode === 'github') {
      await this.gh('/actions/workflows/tiktok-connect.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: this.branch, inputs: { code, redirect_uri: redirectUri } }) });
      return 'github';
    }
    if (this.mode === 'local') {
      const r = await fetch('api/tiktok-connect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, redirect_uri: redirectUri }) });
      if (!r.ok) throw new Error(await r.text());
      return 'local';
    }
    throw new Error('Keine Verbindung');
  }

  async testConnection() {
    const repo = await this.gh('');
    const perms = repo.permissions || {};
    return { name: repo.full_name, push: !!perms.push, private: repo.private };
  }
}

/** Merge two state objects item by item (newest decision wins). */
export function mergeState(a, b) {
  const out = { ...emptyState(), ...a, items: { ...(a?.items || {}) }, settings: { ...(a?.settings || {}), ...(b?.settings || {}) } };
  for (const [id, it] of Object.entries(b?.items || {})) {
    const cur = out.items[id];
    if (!cur || (it.updatedAt || '') > (cur.updatedAt || '')) out.items[id] = it;
  }
  out.postAt = { ...(a?.postAt || {}), ...(b?.postAt || {}) };
  const reqs = [...(a?.requests || []), ...(b?.requests || [])];
  out.requests = reqs.filter((r, i) => reqs.findIndex(x => x.text === r.text) === i);
  return out;
}
