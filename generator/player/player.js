/* Deterministic video player: renderAt(t) draws the exact frame for time t.
   Fed by window.TIMELINE (built by make_video.py). No real-time animations. */
(() => {
  const TL = window.TIMELINE;
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, start, dur) => clamp((t - start) / dur);
  const ease = {
    out: k => 1 - Math.pow(1 - k, 3),
    inOut: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = s => esc(s).replace(/\*(.+?)\*/g, '<span class="hl">$1</span>');
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const set = (e, o, y = 0, s = 1) => { e.style.opacity = o; e.style.transform = `translateY(${y}px) scale(${s})`; };
  const pop = (e, k) => { const b = ease.back(clamp(k)); e.style.opacity = clamp(k * 2.2); e.style.transform = `scale(${lerp(0.4, 1, b)})`; };
  const rise = (e, k, dist = 40) => { const o = ease.out(clamp(k)); set(e, o, (1 - o) * dist); };

  function visual(v, size) {
    const box = h('div', 'vis');
    box.style.width = box.style.height = size + 'px';
    if (!v) return box;
    let kind = 'icon', val = v;
    if (typeof v === 'object') { if (v.emoji) { kind = 'emoji'; val = v.emoji; } else val = v.icon; }
    else if (v.startsWith('emoji:')) { kind = 'emoji'; val = v.slice(6); }
    else if (v.startsWith('icon:')) val = v.slice(5);
    else if (/[^\x00-\x7F]/.test(v)) kind = 'emoji';
    if (kind === 'emoji') { const s = h('span', 'emoji' + (TL.emojiStyle === 'color' ? '' : ' tint'), esc(val)); s.style.fontSize = Math.round(size * 0.82) + 'px'; box.appendChild(s); }
    else box.innerHTML = (TL.icons && TL.icons[val]) || (TL.icons && TL.icons['sparkles']) || '';
    return box;
  }

  // start time (scene-local) of sentence k; fallback = fraction of scene
  function at(p, k, d, frac) { return (p.sent && p.sent[k] != null) ? p.sent[k] : frac * d; }

  function numberFmt(n, decimals, lang) {
    return Number(n).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  /* ---------------- scene builders ---------------- */
  const SCENES = {
    hook(p, d) {
      const root = h('div', 'scene');
      const ring = h('div', 'ring'); const sz = p.size || 380; ring.style.width = ring.style.height = sz + 'px';
      const halo = h('div', 'halo'); ring.appendChild(halo);
      const v = visual(p.visual, Math.round(sz * 0.55)); ring.appendChild(v);
      const title = h('div', 'title' + (p.titleSize ? ' ' + p.titleSize : ''), fmt(p.title));
      const sub = p.subtitle ? h('div', 'sub', fmt(p.subtitle)) : null;
      root.append(ring, title); if (sub) root.append(sub);
      return { root, update(t) {
        pop(ring, prog(t, 0, 0.7));
        const pulse = 1 + 0.06 * Math.sin(t * 2.6);
        halo.style.transform = `scale(${pulse})`; halo.style.opacity = 0.45 + 0.25 * Math.sin(t * 2.6);
        v.style.transform = `translateY(${Math.sin(t * 1.8) * 8}px) rotate(${Math.sin(t * 1.2) * 3}deg)`;
        rise(title, prog(t, 0.25, 0.6));
        if (sub) rise(sub, prog(t, 0.7, 0.6));
      } };
    },

    counter(p, d) {
      const root = h('div', 'scene');
      const v = p.visual ? visual(p.visual, 200) : null;
      const num = h('div', 'num');
      const label = p.label ? h('div', 'label', fmt(p.label)) : null;
      const sub = p.sub ? h('div', 'sub', fmt(p.sub)) : null;
      if (v) root.append(v); root.append(num); if (label) root.append(label); if (sub) root.append(sub);
      const from = p.from ?? 0, to = p.value, dec = p.decimals ?? 0;
      // long numbers (e.g. 1,000,000,000) shrink to fit the 1080 px frame; `numSize` (px) overrides
      const nLen = numberFmt(to, dec, TL.lang).length + 0.55 * ((p.prefix || '').length + (p.suffix || '').length);
      if (p.numSize || nLen > 8) { const fs = p.numSize || Math.max(96, Math.round(230 * 7.5 / nLen)); num.style.fontSize = fs + 'px'; num.style.letterSpacing = (-6 * fs / 230).toFixed(1) + 'px'; }
      const countDur = Math.min(2.4, Math.max(1.0, d * 0.45));
      return { root, update(t) {
        if (v) pop(v, prog(t, 0, 0.6));
        rise(num, prog(t, 0.1, 0.5));
        const k = ease.out(prog(t, 0.2, countDur));
        const val = lerp(from, to, k);
        num.innerHTML = `${p.prefix ? `<span class="affix">${esc(p.prefix)}</span>` : ''}${numberFmt(val, dec, TL.lang)}${p.suffix ? `<span class="affix">${esc(p.suffix)}</span>` : ''}`;
        if (label) rise(label, prog(t, 0.5, 0.6));
        if (sub) rise(sub, prog(t, 0.9, 0.6));
      } };
    },

    icons(p, d) {
      const root = h('div', 'scene');
      const n = p.count || 3;
      const gap = n <= 8 ? 34 : 22;
      // cols: fixed number of icons per row (e.g. 7 + 7) – icons shrink to fit
      const size = Math.min(n <= 3 ? 230 : n <= 8 ? 170 : n <= 15 ? 130 : 100, p.cols ? Math.floor((900 - (p.cols - 1) * gap) / p.cols) : 999);
      const grid = h('div', 'grid'); grid.style.gap = gap + 'px';
      if (p.cols) grid.style.maxWidth = p.cols * size + (p.cols - 1) * gap + 'px';
      const cells = [];
      for (let i = 0; i < n; i++) {
        const c = h('div', 'cell'); c.style.width = c.style.height = size + 'px'; c.style.borderRadius = Math.round(size * 0.26) + 'px';
        const vis = (p.visuals && p.visuals[i]) || p.visual;
        c.appendChild(visual(vis, Math.round(size * 0.6))); grid.appendChild(c); cells.push(c);
      }
      // steps: [{highlight:[..], label:".."}] – each step starts with the matching sentence of the narration
      const stagger = Math.min(0.28, (d * 0.4) / n);
      const steps = (p.steps || [{ highlight: p.highlight, label: p.label }]).map((st, i) => ({
        hl: st.highlight ? new Set(st.highlight) : null,
        at: i === 0 ? (p.highlightAt != null ? p.highlightAt * d : Math.min(d * 0.5, 0.3 + n * stagger + 0.3)) : at(p, st.sentence ?? i, d, i / (p.steps.length)),
        label: st.label ? h('div', 'label', fmt(st.label)) : null,
      }));
      const labels = h('div'); labels.style.cssText = 'position:relative;width:900px;height:150px';
      steps.forEach(st => { if (st.label) { st.label.style.cssText = 'position:absolute;left:0;right:0;top:0;margin:auto'; labels.appendChild(st.label); } });
      root.append(grid, labels);
      return { root, update(t) {
        let cur = 0; steps.forEach((st, i) => { if (t >= st.at) cur = i; });
        const st = steps[cur];
        cells.forEach((c, i) => {
          pop(c, prog(t, 0.05 + i * stagger, 0.45));
          if (t < steps[0].at) { c.classList.remove('on'); return; }
          const on = st.hl ? st.hl.has(i) : true;
          c.classList.toggle('on', on);
          if (st.hl && !on) c.style.opacity = 0.35;
          if (on && st.hl) c.style.transform = `scale(${1 + 0.05 * Math.sin((t - st.at) * 4)})`;
        });
        steps.forEach((s2, i) => {
          if (!s2.label) return;
          const showFrom = i === 0 ? 0.25 + n * stagger * 0.5 : s2.at;
          const k = i === cur ? prog(t, showFrom, 0.45) : 0;
          rise(s2.label, k, 24);
        });
      } };
    },

    compare(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title sm', fmt(p.title)) : null;
      const wrap = h('div', 'bars');
      const max = p.max || Math.max(...p.items.map(i => i.value));
      const rows = p.items.map(it => {
        const row = h('div', 'bar-row' + (it.dim ? ' dim' : ''));
        const head = h('div', 'bar-head');
        const name = h('div', 'name'); if (it.visual) name.appendChild(visual(it.visual, 64)); name.appendChild(h('span', null, fmt(it.label)));
        const val = h('div', 'val');
        head.append(name, val);
        const track = h('div', 'bar-track'); const fill = h('div', 'bar-fill'); track.appendChild(fill);
        row.append(head, track); wrap.appendChild(row);
        return { row, val, fill, it };
      });
      if (title) root.append(title); root.append(wrap);
      const stagger = Math.min(0.6, (d * 0.45) / rows.length);
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        rows.forEach((r, i) => {
          const st = p.sync ? at(p, i, d, 0.1 + i * 0.3) : 0.2 + i * stagger;
          rise(r.row, prog(t, st, 0.45));
          const k = ease.out(prog(t, st + 0.2, 1.2));
          r.fill.style.width = Math.max(2, (r.it.value / max) * 100 * k) + '%';
          const shown = r.it.display != null && k >= 1 ? r.it.display : numberFmt(r.it.value * k, r.it.decimals ?? 0, TL.lang) + (r.it.unit ? ' ' + r.it.unit : (p.unit ? ' ' + p.unit : ''));
          r.val.textContent = shown;
        });
      } };
    },

    scale(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title sm', fmt(p.title)) : null;
      const area = h('div', 'circles');
      const items = p.items;
      const maxR = p.maxRadius || 250;
      const vmax = Math.max(...items.map(i => i.value));
      const radius = v => Math.max(10, p.mode === 'diameter' ? (v / vmax) * maxR : Math.sqrt(v / vmax) * maxR);
      const rs = items.map(i => radius(i.value));
      const gap = 60; const total = rs.reduce((a, r) => a + 2 * r, 0) + gap * (items.length - 1);
      let x = (900 - total) / 2; const base = 470;
      const parts = items.map((it, i) => {
        const r = rs[i];
        const c = h('div', 'circle'); c.style.width = c.style.height = 2 * r + 'px'; c.style.left = x + 'px'; c.style.top = base - 2 * r + 'px';
        if (it.visual && r > 50) c.appendChild(visual(it.visual, Math.round(r * 1.0)));
        const lab = h('div', 'circle-label', `${fmt(it.label)}${it.sub ? `<small>${fmt(it.sub)}</small>` : ''}`);
        lab.style.left = (x + r - 210) + 'px'; lab.style.top = (base + 30) + 'px';
        area.append(c, lab); x += 2 * r + gap;
        return { c, lab };
      });
      if (title) root.append(title); root.append(area);
      const stagger = Math.min(0.9, (d * 0.5) / items.length);
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        parts.forEach((pt, i) => {
          const st = p.sync ? at(p, i, d, 0.1 + i * 0.3) : 0.2 + i * stagger;
          const k = prog(t, st, 0.8); const b = ease.back(k);
          pt.c.style.opacity = clamp(k * 2); pt.c.style.transform = `scale(${lerp(0.2, 1, b)})`; pt.c.style.transformOrigin = '50% 100%';
          rise(pt.lab, prog(t, st + 0.3, 0.5), 20);
        });
      } };
    },

    timeline(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title sm', fmt(p.title)) : null;
      const tl = h('div', 'tl');
      const H = p.height || 760; tl.style.height = H + 'px';
      const line = h('div', 'line'); tl.appendChild(line);
      const items = p.items;
      const hasVal = items.every(i => typeof i.value === 'number');
      const vmin = hasVal ? Math.min(...items.map(i => i.value)) : 0, vmax = hasVal ? Math.max(...items.map(i => i.value)) : 1;
      const top = 50, bot = H - 50;
      const yOf = (i) => hasVal ? lerp(top, bot, (items[i].value - vmin) / ((vmax - vmin) || 1)) : lerp(top, bot, items.length > 1 ? i / (items.length - 1) : 0.5);
      const pts = items.map((it, i) => {
        const pt = h('div', 'pt'); pt.style.top = yOf(i) + 'px'; pt.style.left = '96px';
        const dw = h('div', 'dotw'); dw.appendChild(h('div', 'd'));
        pt.append(dw, h('div', 'txt', `${fmt(it.label)}${it.sub ? `<small>${fmt(it.sub)}</small>` : ''}`));
        tl.appendChild(pt); return pt;
      });
      const spans = (p.spans || []).map(sp => {
        const y1 = yOf(sp.from), y2 = yOf(sp.to);
        const s = h('div', 'span'); s.style.top = (y1 + 46) + 'px'; s.style.left = '150px';
        const br = h('div', 'br'); br.style.height = Math.max(20, y2 - y1 - 92) + 'px';
        s.append(br, h('div', 'sl', fmt(sp.label))); tl.appendChild(s); return s;
      });
      if (title) root.append(title); root.append(tl);
      const stagger = Math.min(0.9, (d * 0.45) / items.length);
      const spanStart = 0.5 + items.length * stagger;
      const spanStagger = spans.length ? Math.min(1.2, Math.max(0.4, (d - spanStart - 0.5) / spans.length)) : 0;
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        const lk = ease.inOut(prog(t, 0.1, 0.9)); line.style.transform = `scaleY(${lk})`;
        pts.forEach((e, i) => { const k = ease.out(prog(t, p.sync ? at(p, i, d, 0.1 + i * 0.2) : 0.3 + i * stagger, 0.5)); e.style.opacity = k; e.style.transform = `translateY(-50%) translateX(${(1 - k) * 30}px)`; });
        spans.forEach((s, i) => { const k = ease.out(prog(t, (p.spans[i].sentence != null) ? at(p, p.spans[i].sentence, d, 0.7) : spanStart + i * spanStagger, 0.5)); s.style.opacity = k; s.style.transform = `translateX(${(1 - k) * 24}px)`; });
      } };
    },

    split(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title sm', fmt(p.title)) : null;
      const sp = h('div', 'split');
      const mk = (side) => {
        const s = h('div', 'side');
        if (side.visual) s.appendChild(visual(side.visual, 150));
        s.appendChild(h('div', 't', fmt(side.title)));
        if (side.sub) s.appendChild(h('div', 's', fmt(side.sub)));
        const badge = h('div', 'badge'); badge.style.opacity = 0; s.appendChild(badge);
        return { s, badge };
      };
      const L = mk(p.left), R = mk(p.right);
      const vs = h('div', 'vs', esc(p.vs || 'VS'));
      sp.append(L.s, R.s, vs);
      if (title) root.append(title); root.append(sp);
      const vAt = p.verdictSentence != null ? at(p, p.verdictSentence, d, 0.6) : (p.verdictAt ?? 0.6) * d;
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        rise(L.s, prog(t, 0.2, 0.5), 60); rise(R.s, prog(t, 0.55, 0.5), 60); pop(vs, prog(t, 0.4, 0.5));
        if (p.verdict) {
          const on = t >= vAt; const k = prog(t, vAt, 0.4);
          const win = p.verdict === 'left' ? L : R, lose = p.verdict === 'left' ? R : L;
          win.s.classList.toggle('win', on); lose.s.classList.toggle('lose', on);
          win.badge.className = 'badge ok'; win.badge.textContent = '✓'; lose.badge.className = 'badge no'; lose.badge.textContent = '✕';
          pop(win.badge, k); pop(lose.badge, k);
        }
      } };
    },

    list(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title sm', fmt(p.title)) : null;
      const list = h('div', 'list');
      const rows = p.items.map(it => {
        const r = h('div', 'item');
        if (it.visual) { const ic = h('div', 'ic'); ic.appendChild(visual(it.visual, 62)); r.appendChild(ic); }
        r.appendChild(h('div', 't', fmt(it.text))); list.appendChild(r); return r;
      });
      if (title) root.append(title); root.append(list);
      const stagger = Math.min(1.2, (d * 0.7) / rows.length);
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        rows.forEach((r, i) => rise(r, prog(t, p.sync ? at(p, i, d, 0.1 + i * 0.2) : 0.2 + i * stagger, 0.5), 50));
      } };
    },

    text(p, d) {
      const root = h('div', 'scene');
      const v = p.visual ? visual(p.visual, p.visualSize || 220) : null;
      const title = h('div', 'title ' + (p.size || 'md'), fmt(p.text));
      const sub = p.sub ? h('div', 'sub', fmt(p.sub)) : null;
      if (v) root.append(v); root.append(title); if (sub) root.append(sub);
      return { root, update(t) {
        if (v) { pop(v, prog(t, 0, 0.6)); v.style.transform += ` translateY(${Math.sin(t * 1.8) * 6}px)`; }
        rise(title, prog(t, 0.2, 0.6)); if (sub) rise(sub, prog(t, 0.7, 0.6));
      } };
    },

    /* real photo (free licence, e.g. Wikimedia Commons) with slow zoom, optional highlight ring + label and the credit */
    photo(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title ' + (p.titleSize || 'sm'), fmt(p.title)) : null;
      const card = h('div', 'photo'); card.style.height = (p.height || 620) + 'px';
      const inner = h('div', 'photo-inner');
      const img = h('img'); img.src = p.src; if (p.pos) img.style.objectPosition = p.pos;
      inner.appendChild(img);
      const f = p.focus; let mark = null, label = null;
      if (f) {
        const r = f.r || 90;
        mark = h('div', 'photo-mark');
        Object.assign(mark.style, { left: f.x * 100 + '%', top: f.y * 100 + '%', width: 2 * r + 'px', height: 2 * r + 'px', marginLeft: -r + 'px', marginTop: -r + 'px' });
        inner.appendChild(mark);
        if (f.label) {
          label = h('div', 'photo-label', `<span>${fmt(f.label)}</span>`);
          Object.assign(label.style, f.labelAbove ? { left: f.x * 100 + '%', bottom: `calc(${(1 - f.y) * 100}% + ${r + 18}px)` }
            : { left: f.x * 100 + '%', top: `calc(${f.y * 100}% + ${r + 18}px)` });
          inner.appendChild(label);
        }
        inner.style.transformOrigin = `${f.x * 100}% ${f.y * 100}%`;
      }
      card.appendChild(inner);
      if (p.credit) card.appendChild(h('div', 'photo-credit', esc(p.credit)));
      const sub = p.sub ? h('div', 'sub', fmt(p.sub)) : null;
      if (title) root.append(title); root.append(card); if (sub) root.append(sub);
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        const k = ease.out(prog(t, 0.1, 0.7));
        card.style.opacity = k; card.style.transform = `translateY(${(1 - k) * 50}px) scale(${lerp(0.96, 1, k)})`;
        inner.style.transform = `scale(${1 + (p.zoom ?? 0.08) * clamp(t / Math.max(d, 1))})`;
        if (mark) {
          const st = f.sentence != null ? at(p, f.sentence, d, 0.4) : d * 0.35;
          pop(mark, prog(t, st, 0.5));
          const g = 0.5 + 0.5 * Math.sin(t * 4);
          mark.style.boxShadow = `0 0 ${30 + 30 * g}px rgba(90, 180, 255, 0.95), inset 0 0 ${20 + 20 * g}px rgba(90, 180, 255, 0.55)`;
          if (label) rise(label, prog(t, st + 0.2, 0.5), 20);
        }
        if (sub) rise(sub, prog(t, 0.6, 0.6));
      } };
    },

    /* 2D stage with animated figures (actors.js): walk in, breathe, blink, nuzzle, plus effects (hearts, ECG line)
       and pill labels. Times: seconds (scene-local) or {sentence: k, plus: s}. x/y = share of the stage (0–1). */
    stage(p, d) {
      const root = h('div', 'scene');
      const title = p.title ? h('div', 'title ' + (p.titleSize || 'sm'), fmt(p.title)) : null;
      const W = 1000, H = p.height || 760, G = p.ground ?? 0.9;
      const st = h('div', 'stage'); st.style.width = W + 'px'; st.style.height = H + 'px';
      const T = v => v == null ? null : typeof v === 'object' ? at(p, v.sentence || 0, d, 0) + (v.plus || 0) : v;
      // land: filled ground below the horizon – hides actors with `behind: true` (a setting/rising sun, a ship below the horizon)
      if (p.land) {
        const craters = [[90, 40, 70, 16], [300, 96, 110, 22], [560, 34, 60, 12], [760, 110, 130, 26], [930, 56, 64, 14], [180, 170, 90, 18], [470, 200, 120, 24]];
        const lh = H - G * H, land = h('div', 'stage-land' + (typeof p.land === 'string' ? ' ' + p.land : ''),
          `<svg width="${W}" height="${lh}" viewBox="0 0 ${W} ${lh}">${craters.filter(c => c[1] < lh - 10).map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}</svg>`);
        land.style.top = G * H + 'px'; land.style.height = lh + 'px'; st.appendChild(land);
      }
      if (p.land || (p.groundLine ?? (p.actors || []).some(a => !a.orbit && (a.anchor || (a.actor && window.ACTORS?.[a.actor]?.().anchor) || (a.visual ? 'center' : 'bottom')) === 'bottom'))) {
        const g = h('div', 'stage-ground'); g.style.top = G * H + 'px'; if (p.land) g.style.zIndex = 2; st.appendChild(g);
      }
      // water: translucent sea with a moving wavy surface (`water: true | {level, x0, x1, bottom, at}`, shares of the stage)
      let waterG = null, waterBox = null, waterAt = 0;
      if (p.water) {
        const wv = p.water === true ? {} : p.water, ww = ((wv.x1 ?? 1) - (wv.x0 ?? 0)) * W, top = (wv.level ?? 0.15) * H, hh = (wv.bottom ?? 1) * H - top + 14;
        let surf = 'M -200 14'; for (let x = -200; x < ww + 100; x += 100) surf += ' q 25 -12 50 0 q 25 12 50 0';
        waterBox = h('div', 'stage-water', `<svg width="${ww}" height="${hh}" viewBox="0 0 ${ww} ${hh}"><g><path d="${surf} L ${ww + 100} ${hh} L -200 ${hh} Z" fill="rgba(52,118,210,0.26)"/><path d="${surf}" fill="none" stroke="rgba(150,205,255,0.75)" stroke-width="4"/></g></svg>`);
        waterBox.style.left = (wv.x0 ?? 0) * W + 'px'; waterBox.style.top = (top - 14) + 'px'; waterBox.style.zIndex = p.land ? 2 : 0;
        st.appendChild(waterBox); waterG = waterBox.querySelector('g'); waterAt = wv.at ?? 0;
      }
      const under = h('div', 'stage-under'); st.appendChild(under);
      const fxLayer = h('div', 'stage-fx'); st.appendChild(fxLayer);
      const rot = (el, deg, pv) => el && pv && el.setAttribute('transform', `rotate(${deg.toFixed(2)} ${pv[0]} ${pv[1]})`);
      const list = v => v == null ? [] : Array.isArray(v) ? v : [v];
      const acts = (p.actors || []).map((a, i) => {
        let def = null;
        if (a.actor && window.ACTORS && window.ACTORS[a.actor]) def = window.ACTORS[a.actor](a.variant);
        else if (a.visual) { const sz = a.size || 200; def = { w: sz, h: sz, anchor: 'center', pivots: {}, node: visual(a.visual, sz) }; }
        if (!def) return null;
        const anchor = a.anchor || def.anchor || 'bottom';
        const s = a.scale || 1, gy = (a.y ?? (anchor === 'center' ? 0.5 : G)) * H, x1 = (a.x ?? 0.5) * W;
        const floating = anchor === 'center' || !!a.orbit;
        const shadow = (a.shadow ?? !floating) ? h('div', 'actor-shadow') : null; if (shadow) shadow.style.width = def.w * 0.62 * s + 'px';
        const ring = a.highlight != null ? h('div', 'actor-ring') : null;
        const el = h('div', 'actor' + (def.node ? ' vis-actor' : ''), def.svg || ''); el.style.width = def.w + 'px'; el.style.height = def.h + 'px';
        el.style.transformOrigin = anchor === 'center' ? '50% 50%' : '50% 100%';
        if (def.node) el.appendChild(def.node);
        if (shadow) st.append(shadow); if (ring) st.append(ring); st.append(el);
        if (a.z != null) el.style.zIndex = a.z; else if (p.land) el.style.zIndex = a.behind ? 0 : 3;
        if (p.land && shadow) shadow.style.zIndex = 2; if (p.land && ring) ring.style.zIndex = 2;
        const parts = {}; el.querySelectorAll('[data-part]').forEach(g => { parts[g.dataset.part] = g; });
        if (a.marker) ['marker', 'marker2'].forEach(k => parts[k] && (parts[k].style.display = ''));
        if (a.eggs && parts.eggs) parts.eggs.style.display = '';
        const x0 = a.from === 'left' ? -def.w * s * 0.6 : a.from === 'right' ? W + def.w * s * 0.6 : x1;
        const moves = list(a.moves).map(m => ({ ...m, t0: T(m.at) ?? 0 })).sort((u, v) => u.t0 - v.t0);
        return { a, def, el, parts, shadow, ring, s, gy, x0, x1, anchor, moves, motion: new Set(list(a.motion)),
          flip: a.face === 'left' ? -1 : 1, ph: i * 1.37 + (a.phase || 0), waves: list(a.wave).map(w => ({ t0: T(w.at ?? w) ?? 0, dur: w.dur || 1.8 })),
          points: list(a.point).map(w => ({ t0: T(w.at) ?? 0, dur: w.dur || 99, side: w.side || 'left' })) };
      }).filter(Boolean);
      const labels = (p.labels || []).map(l => { const e = h('div', 'stage-label', `<span>${fmt(l.text)}</span>`); e.style.left = l.x * W + 'px'; e.style.top = l.y * H + 'px'; if (p.land) e.style.zIndex = 6; st.appendChild(e); return { l, e }; });
      const heartSvg = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.7 1.2 5.2 3 1.5-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
      const fx = (p.fx || []).map(f => {
        if (f.type === 'hearts' || f.type === 'particles') {
          const t0 = T(f.at) ?? 0, t1 = T(f.until) ?? d, every = f.every || 0.42, n = Math.min(40, Math.max(1, Math.ceil((t1 - t0) / every)));
          const sz = Math.round(64 * (f.size || 1));
          const hs = Array.from({ length: n }, () => {
            const e = f.visual ? h('div', 'particle-fx') : h('div', 'heart-fx', heartSvg);
            if (f.visual) { e.appendChild(visual(f.visual, sz)); e.style.margin = `${-sz / 2}px 0 0 ${-sz / 2}px`; }
            fxLayer.appendChild(e); return e;
          });
          const fall = f.fall || (f.rise ?? 230) < 0;
          return t => hs.forEach((e, i) => {
            const k = (t - t0 - i * every) / (f.life || 2.2);
            if (k < 0 || k > 1) { e.style.opacity = 0; return; }
            const r = Math.sin(i * 12.9898) * 43758.5453 % 1;  // deterministic jitter
            const x = f.x * W + r * (f.spread ?? 90) + Math.sin(k * 6 + i) * (f.wiggle ?? 18), y = f.y * H - k * Math.abs(f.rise || 230) * (fall ? -1 : 1);
            const sc = (f.visual ? 1 : (f.size || 1)) * (0.7 + 0.35 * Math.abs(r)) * ease.back(clamp(k * 4));
            e.style.opacity = clamp(k * 5) * clamp((1 - k) * 2.5) * (f.opacity ?? 1);
            e.style.transform = `translate(${x}px, ${y}px) scale(${sc}) rotate(${r * (f.turn ?? 18) + (f.spin ? k * f.spin : 0)}deg)`;
          });
        }
        if (f.type === 'ring') {
          // dashed orbit / outline ellipse behind the actors
          const t0 = T(f.at) ?? 0, rx = f.r || 300, ry = f.ry ?? rx;
          const box = h('div', 'ring-fx' + (f.tone ? ' ' + f.tone : ''), `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><ellipse cx="${(f.cx ?? 0.5) * W}" cy="${(f.cy ?? 0.5) * H}" rx="${rx}" ry="${ry}"/></svg>`);
          under.appendChild(box);
          return t => { box.style.opacity = ease.out(prog(t, t0, 0.6)); };
        }
        if (f.type === 'beam') {
          // a glowing pulse travelling from (x1,y1) to (x2,y2): light, signals, sound …
          const t0 = T(f.at) ?? 0, dur = f.dur || 1.2, gap = f.repeat ?? 0;
          const X1 = f.x1 * W, Y1 = f.y1 * H, X2 = f.x2 * W, Y2 = f.y2 * H;
          const box = h('div', 'beam' + (f.tone ? ' ' + f.tone : ''), `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><line class="track" x1="${X1}" y1="${Y1}" x2="${X2}" y2="${Y2}"/><line class="trail" x1="${X1}" y1="${Y1}" x2="${X1}" y2="${Y1}"/><circle class="dot" r="${f.r || 11}" cx="${X1}" cy="${Y1}"/></svg>`);
          fxLayer.appendChild(box);
          const trail = box.querySelector('.trail'), dot = box.querySelector('.dot');
          return t => {
            box.style.opacity = ease.out(prog(t, t0, 0.35));
            if (t < t0) { dot.style.opacity = 0; return; }
            const cyc = gap > 0 ? (t - t0) % (dur + gap) : Math.min(t - t0, dur);
            const k = ease.inOut(clamp(cyc / dur)); const x = lerp(X1, X2, k), y = lerp(Y1, Y2, k);
            const k0 = ease.inOut(clamp((cyc - dur * 0.35) / dur));
            dot.style.opacity = cyc <= dur ? 1 : 0; dot.setAttribute('cx', x); dot.setAttribute('cy', y);
            trail.setAttribute('x1', lerp(X1, X2, k0)); trail.setAttribute('y1', lerp(Y1, Y2, k0)); trail.setAttribute('x2', x); trail.setAttribute('y2', y);
            trail.style.opacity = cyc <= dur + 0.3 ? 1 : 0;
          };
        }
        if (f.type === 'ecg') {
          const w = f.w || 400, ht = f.h || 130, mid = ht * 0.62, t0 = T(f.at) ?? 0, per = 60 / (f.bpm || 70), sp = f.speed || 240;
          const box = h('div', 'ecg' + (f.tone ? ' ' + f.tone : ''), `<svg width="${w}" height="${ht}" viewBox="0 0 ${w} ${ht}"><path class="glow"/><path class="line"/><circle class="dot" r="7"/></svg>`);
          box.style.left = f.x * W - w / 2 + 'px'; box.style.top = f.y * H - ht / 2 + 'px'; fxLayer.appendChild(box);
          const [glow, line] = box.querySelectorAll('path'), dot = box.querySelector('circle');
          const beat = s => s < 0.05 ? 0 : s < 0.13 ? 6 * Math.sin(Math.PI * (s - 0.05) / 0.08) : s < 0.16 ? 0 : s < 0.18 ? -9 * (s - 0.16) / 0.02
            : s < 0.2 ? -9 + 59 * (s - 0.18) / 0.02 : s < 0.22 ? 50 - 66 * (s - 0.2) / 0.02 : s < 0.25 ? -16 + 16 * (s - 0.22) / 0.03
            : s < 0.32 ? 0 : s < 0.46 ? 10 * Math.sin(Math.PI * (s - 0.32) / 0.14) : 0;
          return t => {
            const vis = ease.out(prog(t, t0, 0.4)); box.style.opacity = vis;
            let dd = ''; let last = mid;
            for (let x = 0; x <= w; x += 3) {
              const tt = t - (w - x) / sp; const y = tt < t0 ? mid : mid - beat(((tt - t0) % per + per) % per) * (ht / 130);
              dd += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1); last = y;
            }
            glow.setAttribute('d', dd); line.setAttribute('d', dd); dot.setAttribute('cx', w); dot.setAttribute('cy', last);
          };
        }
        return () => {};
      });
      if (title) root.append(title); root.append(st);
      return { root, update(t) {
        if (title) rise(title, prog(t, 0, 0.5));
        if (waterG) { waterG.setAttribute('transform', `translate(${(-(t * 45) % 100).toFixed(1)} 0)`); waterBox.style.opacity = ease.out(prog(t, T(waterAt) ?? 0, 0.5)); }
        for (const A of acts) {
          const a = A.a, P = A.def.pivots, t0 = T(a.enter) ?? 0, dur = a.walk ?? 1.5, M = A.motion;
          const walks = A.x0 !== A.x1;
          let x = lerp(A.x0, A.x1, ease.inOut(prog(t, t0, dur))), y = A.gy, sc = A.s, deg = 0;
          let moving = walks ? clamp(Math.min((t - t0) / 0.2, (t0 + dur + 0.25 - t) / 0.35)) : 0;
          for (const m of A.moves) {
            const k = ease.inOut(prog(t, m.t0, m.dur ?? 1.2));
            if (m.x != null) x = lerp(x, m.x * W, k); if (m.y != null) y = lerp(y, m.y * H, k); if (m.scale != null) sc = lerp(sc, m.scale * (A.s), k);
            if (m.walk !== false && m.x != null && t > m.t0 && t < m.t0 + (m.dur ?? 1.2) + 0.25) moving = Math.max(moving, clamp(Math.min((t - m.t0) / 0.2, (m.t0 + (m.dur ?? 1.2) + 0.25 - t) / 0.35)));
            if (m.face) A.flip = t >= m.t0 ? (m.face === 'left' ? -1 : 1) : A.flip;
          }
          if (a.orbit) {
            const o = a.orbit; let ang = ((o.start ?? 0) + (o.dir ?? -1) * 360 * Math.max(0, t - (T(o.at) ?? t0)) / (o.period || 6)) * Math.PI / 180;
            // `kepler: e` = real orbit speed: fast near the right end (closest to a Sun placed at cx + r·e), slow on the far side
            if (o.kepler) { const e = o.kepler; let E = ang; for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - ang) / (1 - e * Math.cos(E)); ang = E; }
            x = (o.cx ?? 0.5) * W + (o.r || 300) * Math.cos(ang); y = (o.cy ?? 0.5) * H + (o.ry ?? o.r ?? 300) * Math.sin(ang);
          }
          const nz = a.nuzzle ? ease.inOut(prog(t, T(a.nuzzle.at), 0.7)) : 0;
          x += nz * (a.nuzzle?.dx || 0) * A.flip;
          if (a.restless && t > t0 + dur) x += Math.sin((t + A.ph) * 3.3) * 7;
          if (M.has('float')) { y += Math.sin(t * 1.6 + A.ph) * 10; deg += Math.sin(t * 1.1 + A.ph) * 3; }
          if (M.has('hop')) { const k = Math.abs(Math.sin(t * 3.6 + A.ph)); y -= k * 28; sc *= 1 + (k < 0.15 ? -0.06 : 0.02); }
          if (M.has('pulse')) sc *= 1 + 0.05 * Math.sin(t * 3 + A.ph);
          if (M.has('shake')) { x += Math.sin(t * 40 + A.ph) * 4; deg += Math.sin(t * 33 + A.ph) * 3; }
          if (M.has('sway')) deg += Math.sin(t * 1.5 + A.ph) * 6;
          if (a.spin) deg += a.spin * Math.max(0, t - t0);
          const ph = (t - t0) * 8, sw = 22 * moving, bob = Math.abs(Math.sin(ph)) * 7 * moving;
          rot(A.parts.legNF, Math.sin(ph) * sw, P.legNF); rot(A.parts.legFB, Math.sin(ph) * sw, P.legFB);
          rot(A.parts.legFF, -Math.sin(ph) * sw, P.legFF); rot(A.parts.legNB, -Math.sin(ph) * sw, P.legNB);
          rot(A.parts.legL, Math.sin(ph) * sw, P.legL); rot(A.parts.legR, -Math.sin(ph) * sw, P.legR);
          // arms: swing while walking, wave or point when asked
          const armIdle = s2 => Math.sin(t * 1.3 + A.ph + s2) * 3;
          let aL = -Math.sin(ph) * sw * 0.8 + armIdle(0), aR = Math.sin(ph) * sw * 0.8 - armIdle(1);
          for (const w of A.waves) { const k = clamp(Math.min(prog(t, w.t0, 0.35), 1 - prog(t, w.t0 + w.dur - 0.35, 0.35))); aL = lerp(aL, 145 + 18 * Math.sin((t - w.t0) * 9), k); }
          for (const w of A.points) { const k = clamp(Math.min(prog(t, w.t0, 0.4), 1 - prog(t, w.t0 + w.dur - 0.4, 0.4))); if (w.side === 'left') aL = lerp(aL, 95, k); else aR = lerp(aR, -95, k); }
          rot(A.parts.armL, aL, P.armL); rot(A.parts.armR, aR, P.armR);
          if (A.parts.wingL || A.parts.wingR) { const fl = (a.flap ?? 1) * 26 * Math.sin(t * (a.flapSpeed || 7) + A.ph); rot(A.parts.wingL, fl, P.wingL); rot(A.parts.wingR, -fl, P.wingR); rot(A.parts.wingF, fl * 0.85, P.wingF); }
          // pterosaur: `finger: <time>` makes the long wing finger glow gold
          if (A.parts.fingerGlow) { const kf = a.finger != null ? clamp(prog(t, T(a.finger), 0.5)) : 0; A.parts.fingerGlow.setAttribute('stroke', kf > 0.01 ? '#ffc94d' : A.parts.fingerGlow.dataset.c); A.parts.fingerGlow.setAttribute('stroke-width', (4.5 + 3 * kf).toFixed(2)); }
          // reindeer: eye shine (tapetum) gold ↔ blue – `eyes: "blue"` or {from, to, at, dur}; antlers drop with `shed: <time>`
          if (A.parts.iris) {
            const EC = { gold: '#ffc94d', blue: '#4fb3ff' }, ey = a.eyes;
            const mix = (c1, c2, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(c1.substr(i, 2), 16), parseInt(c2.substr(i, 2), 16), k)).toString(16).padStart(2, '0')).join('');
            let col = EC.gold;
            if (typeof ey === 'string') col = EC[ey] || ey;
            else if (ey) col = mix(EC[ey.from] || EC.gold, EC[ey.to] || EC.blue, ease.inOut(prog(t, T(ey.at), ey.dur || 1.6)));
            A.parts.iris.setAttribute('fill', col);
            if (A.parts.eyeGlow) { A.parts.eyeGlow.setAttribute('fill', col); A.parts.eyeGlow.setAttribute('opacity', (0.22 + 0.22 * Math.abs(Math.sin(t * 1.8 + A.ph))).toFixed(2)); }
          }
          if (A.parts.antlers && a.shed != null) {
            const ks = ease.in ? ease.in(prog(t, T(a.shed), 0.9)) : prog(t, T(a.shed), 0.9) ** 2;
            A.parts.antlers.setAttribute('transform', `translate(${(-30 * ks).toFixed(1)} ${(150 * ks).toFixed(1)}) rotate(${(-35 * ks).toFixed(1)} 340 60)`);
            A.parts.antlers.style.opacity = (1 - clamp((prog(t, T(a.shed), 0.9) - 0.6) / 0.4)).toFixed(3);
          }
          // penguin: pebble in the beak – `carry: <time> | {at, until} | [...]`
          if (A.parts.stone) A.parts.stone.style.display = list(a.carry).some(c => { const c0 = T(c.at ?? c) ?? 0, c1 = c.until != null ? T(c.until) : 1e9; return t >= c0 && t < c1; }) ? '' : 'none';
          // nest: stones pop in / vanish – `count` + `stones: [{at, n}]`; meltwater `melt: {at, dur}`
          if (A.def.stones) {
            const N = A.def.stones, ev = list(a.stones).map(e => ({ t0: T(e.at) ?? 0, n: e.n != null ? Math.max(0, Math.min(N, e.n)) : null, take: list(e.take) })).sort((u, v) => u.t0 - v.t0);
            let cur = Math.min(N, a.count ?? N); const born = Array(N).fill(null).map((_, i) => i < cur ? -1e9 : null), gone = Array(N).fill(null);
            for (const e of ev) { if (e.t0 > t) break; e.take.forEach(i => { if (born[i] != null && gone[i] == null) gone[i] = e.t0; }); if (e.n == null) continue; for (let i = cur; i < e.n; i++) { born[i] = e.t0 + (i - cur) * 0.12; gone[i] = null; } for (let i = e.n; i < cur; i++) gone[i] = e.t0; cur = e.n; }
            for (let i = 0; i < N; i++) {
              const g = A.parts['st' + i]; if (!g) continue;
              if (born[i] == null) { g.style.opacity = 0; continue; }
              const kb = ease.out(prog(t, born[i], 0.35)), kg = gone[i] == null ? 0 : clamp((t - gone[i]) / 0.3);
              g.style.opacity = (t < born[i] ? 0 : Math.min(1, prog(t, born[i], 0.12) * 1) * (1 - kg)).toFixed(2);
              g.setAttribute('transform', `translate(0 ${((1 - kb) * -46 - kg * 18).toFixed(1)})`);
            }
          }
          if (A.parts.melt) { const km = a.melt ? clamp(prog(t, T(a.melt.at ?? a.melt), 0.8)) * (a.melt.until != null ? 1 - clamp(prog(t, T(a.melt.until), 0.6)) : 1) : 0; A.parts.melt.style.opacity = km.toFixed(3); A.parts.melt.firstElementChild?.setAttribute('stroke-dashoffset', (-t * 60).toFixed(1)); }
          // rocket / lander: engine flame – `fire: <time> | {at, until} | [...]`, flickers while burning
          if (A.parts.flame) {
            const on = list(a.fire).reduce((m, c) => { const c0 = T(c.at ?? c) ?? 0, c1 = c.until != null ? T(c.until) : 1e9; return Math.max(m, ease.out(prog(t, c0, 0.35)) * (1 - prog(t, c1, 0.3))); }, 0);
            const fl = 1 + 0.12 * Math.sin(t * 31 + A.ph) + 0.07 * Math.sin(t * 17.3), [fx0, fy0] = P.flame || [0, 0];
            A.parts.flame.style.opacity = on.toFixed(3);
            A.parts.flame.setAttribute('transform', `translate(${fx0} ${fy0}) scale(${(0.92 + 0.08 * fl).toFixed(3)} ${Math.max(0.001, on * fl).toFixed(3)}) translate(${-fx0} ${-fy0})`);
          }
          // candle flames: every element with `data-flick="x y"` flickers around that point (xmastree candles)
          if (A.flk === undefined) A.flk = [...A.el.querySelectorAll('[data-flick]')].map(e => [e, ...e.dataset.flick.split(' ').map(Number)]);
          A.flk.forEach(([e, fx0, fy0], i) => {
            const sy = 1 + 0.14 * Math.sin(t * 13 + i * 1.7 + A.ph) + 0.07 * Math.sin(t * 21.7 + i * 2.3), sx = 1 - 0.05 * Math.sin(t * 11 + i);
            e.setAttribute('transform', `translate(${fx0} ${fy0}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-fx0} ${-fy0})`);
          });
          // march: children of part `march` (each with data-x) walk to the right in a loop and fade at both ends;
          // their `[data-leg]` legs swing (tripod gait) – ant columns. `march: false` stops them, {at, until, speed} = when/how fast
          if (A.parts.march) {
            const mc = a.march, m0 = mc === false ? 1e9 : (T(mc?.at) ?? 0), m1 = mc?.until != null ? T(mc.until) : 1e9, sp = mc?.speed ?? 70;
            const el = Math.max(0, Math.min(t, m1) - m0), on = t > m0 && t < m1, L = (A.def.w || 1100) + 60;
            if (A.mch === undefined) A.mch = [...A.parts.march.children].map(g => [g, +g.dataset.x || 0, [...g.querySelectorAll('[data-leg]')].map(l => [l, +l.dataset.leg, ...l.dataset.hip.split(' ').map(Number)])]);
            A.mch.forEach(([g, x0, legs], i) => {
              const x = ((x0 + sp * el) % L + L) % L - 30;
              g.setAttribute('transform', `translate(${x.toFixed(1)} 0)`);
              g.style.opacity = (clamp((x + 30) / 70) * clamp((L - 60 - x) / 70)).toFixed(3);
              const sw = on ? Math.sin(t * 15 + i * 1.9) * 24 : 0;
              for (const [l, sg, hx, hy] of legs) l.setAttribute('transform', `rotate(${(sg * sw).toFixed(1)} ${hx} ${hy})`);
            });
          }
          // dance (waggle – bees): part `dancer` (drawn around 0/0, facing up) runs along the path `[data-route]` (same group) –
          // in a loop, or once with `once: true` (then it stays at the end); on the stretches in `data-waggle="f0 f1 f2 f3 …"`
          // (fractions of the path) it waggles side to side. `dance: <time> | {at, until?, speed?, once?}` – speed = px/s (def.danceSpeed)
          if (A.parts.dancer) {
            if (A.rt === undefined) { const r = A.el.querySelector('[data-route]'); A.rt = r ? { r, len: r.getTotalLength(), w: (r.dataset.waggle || '').split(' ').filter(Boolean).map(Number) } : null; }
            if (A.rt) {
              const dc = a.dance, d0 = dc == null || dc === false ? 1e9 : (T(dc.at ?? dc) ?? 0), d1 = dc?.until != null ? T(dc.until) : 1e9;
              const sp = dc?.speed ?? A.def.danceSpeed ?? 230, { r, len, w } = A.rt, el = Math.max(0, Math.min(t, d1) - d0);
              const s = dc?.once ? Math.min(el * sp, len - 0.5) : (el * sp) % len, f = s / len;
              const p = r.getPointAtLength(s), pa = r.getPointAtLength(Math.max(0, s - 1.5)), pb = r.getPointAtLength(Math.min(len, s + 1.5));
              let onW = false; for (let i = 0; i + 1 < w.length; i += 2) if (f >= w[i] && f <= w[i + 1]) onW = true;
              const wg = onW && t > d0 && t < d1 ? Math.sin(el * 2 * Math.PI * 7) : 0, ang = Math.atan2(pb.y - pa.y, pb.x - pa.x) * 180 / Math.PI + 90;
              A.parts.dancer.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(ang + wg * 14).toFixed(1)}) translate(${(wg * 4).toFixed(1)} 0)`);
            }
          }
          // aura (bust): `shine: 0..1 | {from?, to, at, dur} | [...]` = brightness of the soft glow (part `aura`) and the twinkling
          // light specks (part `sparks`); changes run in order, start value `shineFrom` (default 1)
          if (A.parts.aura) {
            const at0 = v => T(v && typeof v === 'object' && 'at' in v ? v.at : v) ?? 0;
            let sh = typeof a.shine === 'number' ? a.shine : (a.shineFrom ?? 1);
            for (const c of list(a.shine).filter(c => c && typeof c === 'object').map(c => ({ ...c, t0: at0(c) })).sort((u, v) => u.t0 - v.t0)) {
              if (t < c.t0) break; sh = lerp(c.from ?? sh, c.to ?? 1, ease.inOut(prog(t, c.t0, c.dur || 2)));
            }
            sh = clamp(sh);
            A.parts.aura.style.opacity = (sh * (0.93 + 0.07 * Math.sin(t * 2.3 + A.ph))).toFixed(3);
            if (A.parts.sparks) { const sp = A.parts.sparks.children;
              for (let i = 0; i < sp.length; i++) sp[i].style.opacity = (Math.min(1, sh * 1.3) * clamp(Math.sin(t * (1.7 + (i % 7) * 0.41) + i * 2.7) * 1.8 - 0.7)).toFixed(3); }
          }
          // tint (statue): every `[data-c0][data-c1]` element blends from colour c0 to c1 (`data-tint="stroke"` = stroke) –
          // `tint: 0..1 | {from?, to, at, dur} | [...]` (changes run in order, start `tintFrom`, default 0); part `shine` (sparkles) fades as it rises
          if (A.def.tint && !A.def.flamingo) {
            const at0 = v => T(v && typeof v === 'object' && 'at' in v ? v.at : v) ?? 0;
            const mix = (c1, c2, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(c1.substr(i, 2), 16), parseInt(c2.substr(i, 2), 16), k)).toString(16).padStart(2, '0')).join('');
            let tk = typeof a.tint === 'number' ? a.tint : (a.tintFrom ?? 0);
            for (const c of list(a.tint).filter(c => c && typeof c === 'object').map(c => ({ ...c, t0: at0(c) })).sort((u, v) => u.t0 - v.t0)) {
              if (t < c.t0) break; tk = lerp(c.from ?? tk, c.to ?? 1, ease.inOut(prog(t, c.t0, c.dur || 2)));
            }
            tk = clamp(tk);
            if (A.tk !== tk.toFixed(3)) { A.tk = tk.toFixed(3); A.tints = A.tints || [...A.el.querySelectorAll('[data-c1]')];
              for (const e of A.tints) e.setAttribute(e.dataset.tint || 'fill', mix(e.dataset.c0, e.dataset.c1, tk)); }
            if (A.parts.shine) { const sp = A.parts.shine.children;
              for (let i = 0; i < sp.length; i++) sp[i].style.opacity = ((1 - tk) * clamp(Math.sin(t * (2.1 + (i % 5) * 0.53) + i * 2.1) * 1.6 - 0.4)).toFixed(3); }
          }
          // shuffle (cards): `shuffle: <time> | {at, until?, speed?}` = riffle shuffle in a loop – the cards (children of part `shuffle`,
          // drawn around 0/0) split into two piles, then fly back into the middle one by one, interleaved in little clumps; a riffle
          // that has begun is finished after `until`. def.shuffle = {cx, cy, dx, gap}: stack centre, pile offset, card spacing
          if (A.parts.shuffle && A.def.shuffle) {
            const sc = a.shuffle, s0 = sc == null || sc === false ? 1e9 : (T(sc.at ?? sc) ?? 0), s1 = sc?.until != null ? T(sc.until) : 1e9;
            const { cx, cy, dx, gap } = A.def.shuffle, Pd = 1.7 / (sc?.speed || 1);
            if (A.shf === undefined) { const cs = [...A.parts.shuffle.children]; A.shf = { cs, ord: [cs.map((_, i) => i)], drops: [], z: '' }; }
            const F = A.shf, N = F.cs.length, h = N >> 1;
            const riffle = k => {  // drop order of riffle k (top cards of both piles, alternating in clumps of 1–2)
              const L = F.ord[k].slice(0, h), R = F.ord[k].slice(h), S = []; let side = k % 2, r = 7 + k * 13;
              while (L.length || R.length) {
                r = (r * 9301 + 49297) % 233280; const c = r % 3 === 0 ? 2 : 1;
                for (let j = 0; j < c; j++) { const src = side ? R : L; if (src.length) S.push(src.pop()); }
                side ^= 1; if (!L.length) side = 1; if (!R.length) side = 0;
              }
              return S;
            };
            const total = s1 < 1e8 ? Math.ceil((s1 - s0) / Pd - 1e-6) * Pd : 1e9, el = t - s0, on = el > 0 && el < total;
            const k = on ? Math.floor(el / Pd) : el <= 0 ? 0 : Math.round(total / Pd), u = on ? el / Pd - k : 0;
            while (F.ord.length <= k + 1) { const S = riffle(F.ord.length - 1); F.drops.push(S); F.ord.push(S); }
            const O = F.ord[k], S = F.drops[k], zs = [];
            const stk = p => [cx + ((p * 7) % 5 - 2) * 0.9, cy - p * gap];
            F.cs.forEach((g, c) => {
              const p = O.indexOf(c), side = p >= h ? 1 : 0, q = side ? p - h : p, tilt = side ? 9 : -9;
              const pile = [cx + (side ? dx : -dx), cy - q * gap];
              let [x, y] = stk(p), rot = 0, z = p;
              if (u > 0 && u < 0.2) { const v = ease.inOut(u / 0.2); x = lerp(x, pile[0], v); y = lerp(y, pile[1], v) - 26 * Math.sin(Math.PI * v); rot = tilt * v; z = q; }
              else if (u >= 0.2) {
                const j = S.indexOf(c), t0 = 0.27 + 0.52 * j / N, w = clamp((u - t0) / 0.13), [sx, sy] = stk(j);
                if (w <= 0) { [x, y] = pile; rot = tilt; z = q; }
                else if (w < 1) { const v = ease.inOut(w); x = lerp(pile[0], sx, v); y = lerp(pile[1], sy, v) - 80 * Math.sin(Math.PI * w); rot = lerp(tilt, 0, v) + (side ? -16 : 16) * Math.sin(Math.PI * w); z = 200 + j; }
                else { x = sx + (u > 0.88 ? (1 - (u - 0.88) / 0.12) * (((j * 5) % 3) - 1) * 4 : 0); y = sy; z = 100 + j; }
              }
              g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
              zs.push([z, g]);
            });
            const zk = zs.map(([z]) => z).join(',');
            if (F.z !== zk) { F.z = zk; zs.sort((m, n) => m[0] - n[0]).forEach(([, g]) => A.parts.shuffle.appendChild(g)); }
          }
          // firework: `burst: <time> | {at, rise?, life?} | [...]` = shell (part `fwshell`) climbs `rise` px with a trail (`fwtrail`) for
          // 0.8 s, then the sparks (children of `fwsparks`, data-a = angle, data-k = share of radius R) fly out, droop, twinkle and fade
          if (A.def.firework && A.parts.fwsparks) {
            const { cx, cy, R } = A.def.firework;
            if (A.fw === undefined) A.fw = [...A.parts.fwsparks.children].map(g => [g, +g.dataset.a * Math.PI / 180, +g.dataset.k, +g.dataset.a]);
            let cur = null;
            for (const b of list(a.burst).map(b => ({ t0: T(b && typeof b === 'object' ? b.at : b) ?? 0, rise: b?.rise ?? 420, life: b?.life ?? 2.4 })).sort((u, v) => u.t0 - v.t0)) if (t >= b.t0) cur = b;
            const u = cur ? t - cur.t0 : -1, v = u - 0.8;
            if (cur && u < 0.8) {
              const ky = ease.out(clamp(u / 0.8)), sy = cy + cur.rise * (1 - ky);
              A.parts.fwshell.setAttribute('transform', `translate(${cx} ${sy.toFixed(1)})`); A.parts.fwshell.style.opacity = 1;
              A.parts.fwtrail.setAttribute('y1', sy.toFixed(1)); A.parts.fwtrail.setAttribute('y2', Math.min(cy + cur.rise, sy + 150 * (1 - ky * 0.5)).toFixed(1));
              A.parts.fwtrail.style.opacity = 0.85;
            } else { A.parts.fwshell.style.opacity = 0; A.parts.fwtrail.style.opacity = cur ? Math.max(0, 0.85 - (u - 0.8) * 3).toFixed(2) : 0; }
            const fade = v < 0 ? 0 : 1 - clamp((v - cur.life) / 0.7), ex = v < 0 ? 0 : ease.out(clamp(v / 0.9)), drop = v < 0 ? 0 : 70 * (1 - Math.exp(-v * v / 2.2));
            A.parts.fwflash.style.opacity = v < 0 ? 0 : (1 - clamp(v / 0.55)).toFixed(3);
            A.fw.forEach(([g, ang, k, deg], i) => {
              if (v < 0 || fade <= 0) { g.style.opacity = 0; return; }
              const r = R * k * ex, x = cx + r * Math.cos(ang), y = cy + r * Math.sin(ang) + drop * k;
              g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg})`);
              g.style.opacity = (fade * (v < 1.1 ? 1 : 0.78 + 0.22 * Math.sin(t * 9 + i * 1.7))).toFixed(3);
            });
          }
          // glow: `glow: {at, dur}` = the children of part `glow` (bulbs) switch on one after another, then twinkle softly
          if (A.parts.glow) {
            const gw = a.glow, kg = gw != null ? prog(t, T(gw.at ?? gw) ?? 0, gw.dur || 2) : 0, gs = A.parts.glow.children;
            for (let i = 0; i < gs.length; i++) {
              const v = clamp(kg * gs.length - i);
              gs[i].style.opacity = (v * (0.86 + 0.14 * Math.sin(t * 3.1 + i * 1.3))).toFixed(3);
            }
          }
          // lander: warning lamp blinks + small shake – `alarm: {at, until}`
          if (A.parts.alarm) {
            const al = list(a.alarm).some(c => { const c0 = T(c.at ?? c) ?? 0, c1 = c.until != null ? T(c.until) : 1e9; return t >= c0 && t < c1; });
            A.parts.alarm.style.display = al && (t * 2.6) % 1 < 0.6 ? '' : 'none';
            if (al) { x += Math.sin(t * 38 + A.ph) * 3; deg += Math.sin(t * 29 + A.ph) * 1.6; }
          }
          // pairs: people pop in one by one (`pop`), pair lines draw in order (`link`), a matching pair glows gold (`match`)
          if (A.def.pairs) {
            const pp = a.pop, kp0 = pp ? prog(t, T(pp.at ?? pp) ?? 0, pp.dur || 2) : 1, nds = A.parts.nodes ? A.parts.nodes.children : [];
            for (let i = 0; i < nds.length; i++) {
              const v = Math.max(0, Math.min(1, kp0 * nds.length - i));
              nds[i].style.opacity = v.toFixed(2); nds[i].style.transform = `scale(${(0.4 + 0.6 * ease.out(v) + 0.15 * Math.sin(Math.PI * v)).toFixed(3)})`;
            }
            const L = a.link, kl = L ? prog(t, T(L.at ?? L) ?? 0, L.dur || 3) : 0, ls = A.parts.links ? A.parts.links.children : [];
            for (let i = 0; i < ls.length; i++) ls[i].setAttribute('opacity', (Math.max(0, Math.min(1, kl * ls.length - i)) * 0.75).toFixed(2));
            if (A.parts.match) A.parts.match.setAttribute('opacity', (a.match != null ? ease.out(prog(t, T(a.match.at ?? a.match), 0.5)) : 0).toFixed(3));
          }
          // eyeview: nose fades out with a dashed "selection" (`hide`), selection alone (`mark`), one eye closes and the nose
          // shows (`wink`), both eyes blink (`blink`), a bird crosses the view (`fly`), a blind spot appears and is painted over (`spot`)
          if (A.def.eyeview) {
            const pr = A.parts, at0 = v => T(v && typeof v === 'object' && 'at' in v ? v.at : v) ?? 0;
            const h = a.hide, kh = h ? ease.inOut(prog(t, at0(h), h.dur || 1.3)) : 0;
            const w = a.wink, kw = w ? ease.inOut(prog(t, at0(w), w.dur || 0.35)) * (w.until != null ? 1 - ease.inOut(prog(t, T(w.until), w.dur || 0.35)) : 1) : 0;
            const n0 = a.noseFrom ?? 1, nOp = (n0 + (0.06 - n0) * kh) * (1 - kw);
            if (pr.nose) pr.nose.setAttribute('opacity', nOp.toFixed(3));
            if (pr.noseOne) pr.noseOne.setAttribute('opacity', kw.toFixed(3));
            if (pr.scene) pr.scene.setAttribute('transform', `translate(${(22 * kw).toFixed(1)} 0)`);
            let bl = 0;
            for (const b of [].concat(a.blink ?? [])) { const tb = T(b); if (tb != null && t >= tb && t < tb + 0.3) bl = Math.sin(Math.PI * (t - tb) / 0.3); }
            const lid = (el, k) => { if (el) el.setAttribute('transform', `translate(0 22) scale(1 ${Math.max(0.001, k).toFixed(3)}) translate(0 -22)`); };
            lid(pr.lidL, Math.max(kw, bl)); lid(pr.lidR, bl);
            if (pr.marquee) {
              let m = 0;
              if (h) m = Math.max(m, prog(t, at0(h) - 0.6, 0.3) * (1 - prog(t, at0(h) + (h.dur || 1.3) + 0.2, 0.4)));
              const mk = a.mark; if (mk) m = Math.max(m, prog(t, at0(mk), 0.3) * (mk.until != null ? 1 - prog(t, T(mk.until), 0.4) : 1));
              pr.marquee.setAttribute('opacity', m.toFixed(3)); pr.marquee.setAttribute('stroke-dashoffset', (-t * 40).toFixed(1));
            }
            if (pr.flyer) {
              const f = a.fly, kf = f ? prog(t, at0(f), f.dur || 3.5) : 0, on = f && kf > 0 && kf < 1;
              pr.flyer.setAttribute('opacity', on ? '1' : '0');
              if (on) { const fy = 205 + 40 * kf + Math.sin(kf * 9) * 14, flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 9));
                pr.flyer.setAttribute('transform', `translate(${(40 + 720 * kf).toFixed(1)} ${fy.toFixed(1)}) scale(1.3 ${(1.3 * flap).toFixed(3)})`); }
            }
            if (pr.spot) {
              const sp = a.spot, ks = sp ? prog(t, at0(sp), 0.4) * (sp.fill != null ? 1 - ease.inOut(prog(t, T(sp.fill), 0.9)) : 1) : 0;
              pr.spot.setAttribute('opacity', ks.toFixed(3));
            }
          }
          // flamingo: colour from food – `pink: 0..1 | {from?, to, at, dur} | [...]` (0 = grey-white, 1 = full pink; changes run in
          // order, start value `pinkFrom`, default 1), head down to filter-feed upside down (`feed: {at, until?, deg?}`), neck back to
          // the tail gland for "make-up" (`preen: {at, until?}`), red crop milk drips from the beak (`milk: {at, until?}`)
          if (A.def.flamingo) {
            const pr = A.parts, at0 = v => T(v && typeof v === 'object' && 'at' in v ? v.at : v) ?? 0;
            const mix = (c1, c2, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(c1.substr(i, 2), 16), parseInt(c2.substr(i, 2), 16), k)).toString(16).padStart(2, '0')).join('');
            let pk = typeof a.pink === 'number' ? a.pink : (a.pinkFrom ?? 1);
            for (const c of list(a.pink).filter(c => c && typeof c === 'object').map(c => ({ ...c, t0: at0(c) })).sort((u, v) => u.t0 - v.t0)) {
              if (t < c.t0) break; pk = lerp(c.from ?? pk, c.to ?? 1, ease.inOut(prog(t, c.t0, c.dur || 2)));
            }
            pk = clamp(pk);
            if (A.pk !== pk.toFixed(3)) { A.pk = pk.toFixed(3); A.tints = A.tints || [...A.el.querySelectorAll('[data-c1]')];
              for (const e of A.tints) e.setAttribute(e.dataset.tint || 'fill', mix(e.dataset.c0, e.dataset.c1, pk)); }
            const win = v => { let k = 0, o = null; for (const w of list(v)) { const d = w.dur || 0.8;
              const kk = ease.inOut(prog(t, at0(w), d)) * (w.until != null ? 1 - ease.inOut(prog(t, T(w.until), d)) : 1); if (kk > k) { k = kk; o = w; } } return [k, o]; };
            const [kf, fo] = win(a.feed), [kp] = win(a.preen), [km, mo] = win(a.milk);
            const nd = kf * ((fo && fo.deg) ?? 150) + kf * 5 * Math.sin(t * 3.2 + A.ph) - kp * 96 + kp * 5 * Math.sin(t * 8 + A.ph), tilt = kf * 14 - kp * 3;
            const [nx, ny] = A.def.neckPv, [hx, hy] = A.def.hip;
            if (pr.upper) pr.upper.setAttribute('transform', `rotate(${tilt.toFixed(2)} ${hx} ${hy})`);
            if (pr.neck) pr.neck.setAttribute('transform', `rotate(${nd.toFixed(2)} ${nx} ${ny})`);
            if (pr.milk) {
              pr.milk.setAttribute('opacity', km.toFixed(3));
              if (km > 0) {
                const rp = (p, c, dg) => { const r = dg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
                const tip = rp(rp(A.def.tip, A.def.neckPv, nd), A.def.hip, tilt);
                [...pr.milk.children].forEach((c, i) => { const k = (((t - at0(mo)) / 0.9 + i / 3) % 1 + 1) % 1;
                  c.setAttribute('cx', tip[0].toFixed(1)); c.setAttribute('cy', (tip[1] + 8 + k * 60).toFixed(1)); c.setAttribute('opacity', Math.min(1, k * 6, (1 - k) * 3).toFixed(2)); });
              }
            }
          }
          // onion (half on a board): the knife chops (`cut: {at, until?, speed?}`), each chop sprays a fan of droplets (part `mist`,
          // `spray: false` = without), `knife: false` hides the knife
          if (A.def.onion) {
            const pr = A.parts, c = a.cut, at0 = v => T(v && typeof v === 'object' && 'at' in v ? v.at : v) ?? 0;
            if (pr.knife) pr.knife.style.display = a.knife === false ? 'none' : '';
            const P0 = 0.72 / ((c && c.speed) || 1), c0 = c ? at0(c) : 1e9, c1 = c && c.until != null ? T(c.until) : 1e9;
            const on = t >= c0 && t < c1, ph = on ? ((t - c0) / P0) % 1 : 0;
            const kin = prog(t, c0 - 0.4, 0.4) * (1 - prog(t, c1, 0.4));
            const dy = on ? -44 + 98 * Math.pow(Math.sin(Math.PI * ph), 2) : -44 * kin + (1 - kin) * -44;
            if (pr.knife) pr.knife.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
            if (pr.mist) {
              const ds = pr.mist.children, [ox, oy] = A.def.cutAt, sp = a.spray !== false;
              for (let i = 0; i < ds.length; i++) {
                const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 12543.123) % 1;
                const bt = t - c0 - P0 * 0.5, k = bt / P0 + 0.08 * Math.abs(r2), kk = k - Math.floor(k);
                if (!sp || !on || bt < 0) { ds[i].setAttribute('opacity', '0'); continue; }
                const ang = (-90 + (i % 2 ? 1 : -1) * (12 + 70 * Math.abs(r1))) * Math.PI / 180, dist = (130 + 220 * Math.abs(r2)) * ease.out(kk);
                ds[i].setAttribute('cx', (ox + Math.cos(ang) * dist).toFixed(1));
                ds[i].setAttribute('cy', (oy + Math.sin(ang) * dist + 60 * kk * kk).toFixed(1));
                ds[i].setAttribute('opacity', (Math.min(1, kk * 10) * (1 - kk)).toFixed(2));
              }
            }
          }
          // eye (close-up): `sting` = squint + red veins + tremble, `alarm` = golden nerve signal to the tear gland, gland glows,
          // tears start; `tear: {at, until?}` = tears roll down; `blink: [times]`
          if (A.def.eyeball) {
            const pr = A.parts, at0 = v => T(v && typeof v === 'object' && 'at' in v ? v.at : v) ?? 0;
            const win = (v, d) => { let k = 0; for (const w of list(v)) { const kk = ease.inOut(prog(t, at0(w), d)) * (w && w.until != null ? 1 - ease.inOut(prog(t, T(w.until), d)) : 1); if (kk > k) k = kk; } return k; };
            const ks = win(a.sting, 0.6);
            let bl = 0;
            for (const b of [].concat(a.blink ?? [])) { const tb = T(b); if (tb != null && t >= tb && t < tb + 0.3) bl = Math.sin(Math.PI * (t - tb) / 0.3); }
            const lidK = Math.max(bl, ks * (0.42 + 0.06 * Math.sin(t * 9 + A.ph)));
            if (pr.lid) pr.lid.setAttribute('transform', `translate(0 20) scale(1 ${Math.max(0.001, lidK).toFixed(3)}) translate(0 -20)`);
            if (pr.veins) pr.veins.setAttribute('opacity', (ks * 0.9).toFixed(3));
            const al = a.alarm != null ? at0(a.alarm) : null;
            if (pr.nerve) { const kn = al != null ? prog(t, al, 0.25) * (1 - prog(t, al + 1.6, 0.4)) : 0;
              pr.nerve.setAttribute('opacity', kn.toFixed(3)); pr.nerve.setAttribute('stroke-dashoffset', (t * 60).toFixed(1)); }
            const kg = al != null ? prog(t, al + 0.5, 0.4) : 0;
            if (pr.glandGlow) pr.glandGlow.setAttribute('opacity', (kg * (0.65 + 0.35 * Math.sin(t * 6))).toFixed(3));
            if (pr.gland) pr.gland.setAttribute('transform', `translate(286 50) scale(${(1 + 0.08 * kg * Math.sin(t * 6)).toFixed(3)}) translate(-286 -50)`);
            const tw = a.tear ?? (al != null ? { at: al + 0.7 } : null);
            const tt = tw ? at0(tw) : 1e9, tu = tw && tw.until != null ? T(tw.until) : 1e9, kt = prog(t, tt, 0.5) * (1 - prog(t, tu, 0.5));
            if (pr.wet) pr.wet.setAttribute('opacity', (kt * 0.9).toFixed(3));
            if (pr.tears) [...pr.tears.children].forEach((d, i) => {
              const k = ((t - tt) / 1.5 + i / 3) % 1, live = t >= tt && t < tu + 1.5;
              const x = [92, 268, 130][i], y = 160 + k * 150;
              d.setAttribute('transform', `translate(${x} ${y.toFixed(1)}) scale(${(0.6 + 0.6 * Math.min(1, k * 4)).toFixed(2)})`);
              d.setAttribute('opacity', live && t >= tt + i * 0.35 ? (Math.min(1, k * 8) * Math.min(1, (1 - k) * 3) * Math.max(kt, 0.001)).toFixed(2) : '0');
            });
            A.el.style.translate = ks > 0.01 ? `${(ks * 2.5 * Math.sin(t * 31)).toFixed(2)}px 0` : "";
          }
          // launchtower: catch arms swing shut – `catch: {at, dur}`, open angle `catchFrom` (default 38°)
          if (A.def.chop && A.parts.armU) {
            const cc = a.catch, op = a.catchFrom ?? 38, kc = cc ? ease.inOut(prog(t, T(cc.at ?? cc) ?? 0, cc.dur || 0.8)) : 0, ang = lerp(op, 0, kc);
            const [ux, uy] = P.armU, [lx, ly] = P.armL;
            A.parts.armU.setAttribute('transform', `rotate(${(-ang).toFixed(2)} ${ux} ${uy})`);
            A.parts.armL.setAttribute('transform', `rotate(${ang.toFixed(2)} ${lx} ${ly})`);
          }
          // gut: walls squeeze in pulses (stiff patches harder), the lump turns from round into a cube – `squeeze: {at, dur}`
          if (A.parts.blob && A.def.blob) {
            const sq = a.squeeze, s0 = sq ? (T(sq.at ?? sq) ?? 0) : 1e9, sd = (sq && sq.dur) || 3, [r0, r1] = A.def.blob, [gcx, gcy] = A.def.center;
            const rr = lerp(r0, r1, sq ? ease.inOut(prog(t, s0, sd)) : 0).toFixed(2);
            A.parts.blob.setAttribute('rx', rr); A.parts.blob.setAttribute('ry', rr);
            const pu = clamp(prog(t, s0, 0.3)) * (1 - prog(t, s0 + sd, 0.4)) * (0.5 + 0.5 * Math.sin(t * 8 + A.ph));
            for (const [nm, amp] of [['stiff', 0.07], ['soft', 0.025]]) A.parts[nm]?.setAttribute('transform', `translate(${gcx} ${gcy}) scale(${(1 - amp * pu).toFixed(4)}) translate(${-gcx} ${-gcy})`);
          }
          // tower: lean around the base, stretch upwards, warm glow per side, antenna grows – `lean`/`grow` lists, `heat`, `antenna`
          // balance: `tilt: [{at, deg, dur}]` tips the beam (+ = right side down) from `tiltFrom`; pans stay level at the beam ends
          // storm: `strike: <time> | {at, hold} | [...]` = bolt flashes (≈ 0.45 s, `hold` = stays lit that long), cloud lights up, part `boom` = shock rings spread (thunder; `boom: false` = off)
          if (A.parts.bolt) {
            const ss = list(a.strike).map(c => T(c.at ?? c)).filter(v => v != null);
            let bo = 0, gl = 0, db = 1e9;
            const holds = list(a.strike).map(c => c.hold || 0);
            ss.forEach((s0, i) => {
              const d = t - s0, hd = holds[i]; if (d < 0) return;
              if (hd && d < hd + 0.3) bo = Math.max(bo, d < 0.1 ? 1 : d < 0.16 ? 0.2 : d < hd ? 0.88 + 0.12 * Math.sin(t * 37) : 1 - (d - hd) / 0.3);
              else if (d < 0.45) bo = Math.max(bo, d < 0.1 ? 1 : d < 0.16 ? 0.2 : d < 0.3 ? 1 : 1 - (d - 0.3) / 0.15);
              if (d < 0.9) gl = Math.max(gl, 1 - d / 0.9);
              if (hd && d < hd) gl = Math.max(gl, 0.55 + 0.1 * Math.sin(t * 23));
              db = Math.min(db, d);
            });
            A.parts.bolt.style.opacity = bo.toFixed(3);
            if (A.parts.glow) A.parts.glow.style.opacity = gl.toFixed(3);
            if (A.parts.boom && P.boom && a.boom !== false) {
              const kb = db < 1.5 ? db / 1.5 : 1, [bx, by] = P.boom, sb = lerp(0.35, 1.0, ease.out(kb));
              A.parts.boom.style.opacity = (db < 1.5 ? (1 - kb) * 0.95 * clamp(db / 0.12) : 0).toFixed(3);
              A.parts.boom.setAttribute('transform', `translate(${bx} ${by}) scale(${sb.toFixed(3)}) translate(${-bx} ${-by})`);
            }
          }
          // build: `build: {at, dur}` = parts b0, b1, … appear one after another from below (a building rises layer by layer)
          if (A.parts.b0) {
            const bd = a.build, nAll = Object.keys(A.parts).filter(k => /^b\d+$/.test(k)).length, nB = Math.min(nAll, (bd && bd.upto) || nAll), b0t = bd ? T(bd.at ?? bd) : null, bdur = (bd && bd.dur) || 2;
            for (let i = 0; i < nAll; i++) {  // build.upto = n: only b0 … b(n-1) appear, the rest stays hidden; build.times = [t0, t1, …]
              const bt = bd && bd.times && bd.times[i] != null ? T(bd.times[i]) : null;  // build.times = own start per part
              const k = i >= nB ? 0 : bt != null ? prog(t, bt, 0.45) : bd ? prog(t, b0t + bdur * i / nB, bdur / nB * 1.3) : 1, el = A.parts['b' + i];
              el.style.opacity = clamp(k * 1.6).toFixed(3);
              el.setAttribute('transform', `translate(0 ${((1 - ease.out(k)) * 36).toFixed(1)})`);
            }
          }
          // flow: `flow: {at, until?, speed?}` = dashes run along every path of part `flow` (water in pipes …); `sink: {at, dur}` = part `sinker` grows down from its pivot
          if (A.parts.flow) {
            const fl = a.flow, f0 = fl ? (T(fl.at ?? fl) ?? 0) : 1e9;
            A.parts.flow.style.opacity = fl ? (clamp(prog(t, f0, 0.5)) * (fl.until != null ? 1 - prog(t, T(fl.until), 0.5) : 1)).toFixed(3) : 0;
            const off = (-Math.max(0, t - f0) * ((fl && fl.speed) || 90)).toFixed(1);
            for (const pth of A.parts.flow.querySelectorAll('path')) pth.setAttribute('stroke-dashoffset', off);
          }
          if (A.parts.sinker && P.sinker) {
            const k = a.sink ? ease.out(prog(t, T(a.sink.at ?? a.sink), a.sink.dur || 1.2)) : 1, [sx, sy] = P.sinker;
            A.parts.sinker.setAttribute('transform', `translate(${sx} ${sy}) scale(1 ${Math.max(0.001, k).toFixed(4)}) translate(${-sx} ${-sy})`);
          }
          if (A.def.balance && A.parts.beam) {
            let td = a.tiltFrom ?? 0;
            for (const m of list(a.tilt)) td = lerp(td, m.deg ?? 0, ease.inOut(prog(t, T(m.at) ?? 0, m.dur ?? 1.2)));
            const [bx, by] = P.beam, L = A.def.arm, r = td * Math.PI / 180, ddx = L * (1 - Math.cos(r)), ddy = L * Math.sin(r);
            A.parts.beam.setAttribute('transform', `rotate(${td.toFixed(3)} ${bx} ${by})`);
            if (A.parts.panL) A.parts.panL.setAttribute('transform', `translate(${ddx.toFixed(2)} ${(-ddy).toFixed(2)})`);
            if (A.parts.panR) A.parts.panR.setAttribute('transform', `translate(${(-ddx).toFixed(2)} ${ddy.toFixed(2)})`);
          }
          if (A.def.tower && A.parts.frame) {
            let ld = 0, gk = 1;
            for (const m of list(a.lean)) ld = lerp(ld, m.deg ?? 0, ease.inOut(prog(t, T(m.at) ?? 0, m.dur ?? 1.5)));
            for (const m of list(a.grow)) gk = lerp(gk, m.k ?? 1, ease.inOut(prog(t, T(m.at) ?? 0, m.dur ?? 1.5)));
            const [fx0, fy0] = P.frame;
            A.parts.frame.setAttribute('transform', `rotate(${ld.toFixed(3)} ${fx0} ${fy0}) translate(${fx0} ${fy0}) scale(1 ${gk.toFixed(4)}) translate(${-fx0} ${-fy0})`);
            const hs = { L: 0, R: 0 };
            for (const hh of list(a.heat)) {
              const h0 = T(hh.at ?? hh) ?? 0, hd = hh.dur || 1.2, k = ease.inOut(prog(t, h0, hd)) * (hh.until != null ? 1 - ease.inOut(prog(t, T(hh.until), hd)) : 1);
              for (const sd of hh.side === 'left' ? ['L'] : hh.side === 'right' ? ['R'] : ['L', 'R']) hs[sd] = Math.max(hs[sd], k);
            }
            for (const sd of ['L', 'R']) if (A.parts['hot' + sd]) A.parts['hot' + sd].style.opacity = (0.75 * hs[sd]).toFixed(3);
            if (A.parts.antenna) {
              const an = a.antenna, ka = an === false ? 0 : an && an.at != null ? ease.out(prog(t, T(an.at), an.dur || 1.5)) : 1, [ax, ay] = P.antenna;
              A.parts.antenna.style.display = ka < 0.001 ? 'none' : '';
              A.parts.antenna.setAttribute('transform', `translate(${ax} ${ay}) scale(1 ${Math.max(0.001, ka).toFixed(4)}) translate(${-ax} ${-ay})`);
            }
          }
          if (A.def.waddle && moving > 0) deg += Math.sin(ph) * 8 * moving;
          // rays: turn the part around its pivot (`raySpeed` deg/s); children with `data-upright="x y"` stay upright (notes on a loop)
          if (A.parts.rays) { const ra = t * (a.raySpeed ?? 10); rot(A.parts.rays, ra, P.rays);
            if (A.upr === undefined) A.upr = [...A.parts.rays.querySelectorAll('[data-upright]')].map(e => [e, ...e.dataset.upright.split(' ').map(Number)]);
            for (const [e, ux, uy] of A.upr) e.setAttribute('transform', `rotate(${(-ra).toFixed(2)} ${ux} ${uy})`); }
          // chew: part `jaw` opens and closes around its pivot – `chew: <time> | {at, until}`
          if (A.parts.jaw && P.jaw) { const ch = list(a.chew).some(c => { const c0 = T(c.at ?? c) ?? 0, c1 = c.until != null ? T(c.until) : 1e9; return t >= c0 && t < c1; });
            rot(A.parts.jaw, ch ? 7 * Math.max(0, Math.sin(t * 8 + A.ph)) : 0, P.jaw); }
          if (A.parts.trail) A.parts.trail.setAttribute('stroke-dashoffset', (1 - (a.trail ? ease.inOut(prog(t, T(a.trail.at ?? a.trail), a.trail.dur || 2.5)) : 0)).toFixed(4));
          // jar: pump (air out + gauge down), freeze (ice fades in), boil (bubbles rise) – {at, dur} / {at, until}
          const kp = a.pump ? ease.inOut(prog(t, T(a.pump.at ?? a.pump), a.pump.dur || 3)) : 0;
          if (A.parts.air) A.parts.air.style.opacity = (1 - kp).toFixed(3);
          rot(A.parts.needle, -100 * kp, P.needle);
          if (A.parts.ice) A.parts.ice.style.opacity = (a.freeze ? ease.inOut(prog(t, T(a.freeze.at ?? a.freeze), a.freeze.dur || 2)) : 0).toFixed(3);
          if (A.parts.bubbles) {
            const b0 = a.boil ? T(a.boil.at ?? a.boil) : null, b1 = a.boil?.until != null ? T(a.boil.until) : 1e9;
            A.parts.bubbles.querySelectorAll('circle').forEach((c, i) => {
              const tt = t - (b0 ?? 1e9) - i * 0.17, per = 0.9 + (i % 3) * 0.15;
              if (b0 == null || tt < 0 || t - i * 0.17 > b1 + per) { c.setAttribute('opacity', 0); return; }
              const k = (tt % per) / per; c.setAttribute('transform', `translate(${(Math.sin(tt * 5 + i) * 4).toFixed(1)} ${(-k * 76).toFixed(1)})`);
              c.setAttribute('opacity', (Math.min(1, k * 5, (1 - k) * 4)).toFixed(2));
            });
          }
          // bristle (goosebumps / fur on end – skin, cat): `bristle: <time> | {at, dur, until}` drives the parts in def.bristle
          //   ({part, pivot, rot: [from, to], scale: [[sx, sy], [sx, sy]], shift: [[dx, dy], [dx, dy]], op: [from, to]})
          if (A.def.bristle) {
            const bz = a.bristle; let kb = 0;
            if (bz != null) { kb = ease.inOut(prog(t, T(bz.at ?? bz), bz.dur || 0.8)); if (bz.until != null) kb *= 1 - ease.inOut(prog(t, T(bz.until), bz.dur || 0.8)); }
            for (const d of A.def.bristle) {
              const g = A.parts[d.part]; if (!g) continue;
              const [px, py] = d.pivot || [0, 0], L2 = (u, i) => lerp(u[0][i], u[1][i], kb); let tr = '';
              if (d.shift) tr += `translate(${L2(d.shift, 0).toFixed(2)} ${L2(d.shift, 1).toFixed(2)}) `;
              if (d.rot) tr += `rotate(${lerp(d.rot[0], d.rot[1], kb).toFixed(2)} ${px} ${py}) `;
              if (d.scale) tr += `translate(${px} ${py}) scale(${L2(d.scale, 0).toFixed(4)} ${L2(d.scale, 1).toFixed(4)}) translate(${-px} ${-py})`;
              if (tr) g.setAttribute('transform', tr.trim());
              if (d.op) g.style.opacity = lerp(d.op[0], d.op[1], kb).toFixed(3);
            }
          }
          if (A.parts.halo) A.parts.halo.style.opacity = 0.75 + 0.25 * Math.sin(t * 2.4);
          if (A.parts.surface && A.def.surfaceW && a.rotate) {
            const turn = Math.max(0, t - (T(a.rotateAt) ?? t0)) / a.rotate;  // a.rotate = seconds per full turn
            const off = ((turn * A.def.surfaceW) % A.def.surfaceW) * (a.rotateDir === 'right' ? 1 : -1);
            A.parts.surface.setAttribute('transform', `translate(${(off > 0 ? off - A.def.surfaceW : off).toFixed(2)} 0)`);
          }
          if (P.body && A.parts.body) {
            const br = 1 + Math.sin(t * 2.1 + A.ph) * 0.014, [bx, by] = P.body;
            A.parts.body.setAttribute('transform', `translate(0 ${(-bob).toFixed(2)}) translate(${bx} ${by}) scale(1 ${br.toFixed(4)}) translate(${-bx} ${-by})`);
          }
          // lungs (torso): breathe in and out – `breathe` = amplitude (figure default, e.g. 0.06)
          if (P.lungs && A.parts.lungs) { const k = 1 + (a.breathe ?? A.def.breathe ?? 0.05) * Math.sin(t * 2.4 + A.ph), [lx, ly] = P.lungs; A.parts.lungs.setAttribute('transform', `translate(${lx} ${ly}) scale(${k.toFixed(4)}) translate(${-lx} ${-ly})`); }
          if (P.tail) A.parts.tail?.setAttribute('transform', `translate(0 ${(-bob).toFixed(2)}) rotate(${(A.def.swim ? 11 * Math.sin(t * (6 + 4 * moving) + A.ph) : 13 * Math.sin(t * 2.4 + A.ph) - 3).toFixed(2)} ${P.tail[0]} ${P.tail[1]})`);
          if (P.fin) rot(A.parts.fin, Math.sin(t * 2.2 + A.ph) * 6, P.fin);
          const nod = Math.sin(t * 1.4 + A.ph) * 3 + (a.restless ? Math.sin(t * 6.5 + A.ph) * 5 : 0) + nz * (a.nuzzle?.tilt ?? 12) + Math.sin(ph * 2) * 2 * moving;
          if (P.head) A.parts.head?.setAttribute('transform', `translate(0 ${(-bob * 0.8).toFixed(2)}) rotate(${nod.toFixed(2)} ${P.head[0]} ${P.head[1]})`);
          const e = (t + A.ph * 2.1) % 2.9; rot(A.parts.ear, e < 0.35 ? -24 * Math.sin(Math.PI * e / 0.35) : 0, P.ear);
          const b = (t + A.ph * 1.7) % 3.3; if (A.parts.lid) A.parts.lid.style.display = b < 0.15 ? '' : 'none';
          const pk = walks ? clamp((t - t0) / 0.15) : ease.back(prog(t, t0, 0.5));
          let op = walks ? pk : clamp(prog(t, t0, 0.5) * 2.2);
          if (a.exit != null) op *= 1 - prog(t, T(a.exit), 0.45);
          A.el.style.opacity = op;
          sc *= walks ? 1 : lerp(0.6, 1, pk);
          const ty = A.anchor === 'center' ? y - A.def.h / 2 : y - A.def.h;
          A.el.style.transform = `translate(${x - A.def.w / 2}px, ${ty}px) rotate(${deg.toFixed(2)}deg) scale(${A.flip * sc}, ${sc})`;
          if (A.shadow) { A.shadow.style.opacity = op; A.shadow.style.transform = `translate(${x - A.def.w * 0.31 * A.s}px, ${A.gy - 14}px)`; }
          if (A.ring) {
            const rk = ease.out(prog(t, T(a.highlight), 0.5)); const rw = A.def.w * 0.8 * A.s;
            const ry = A.anchor === 'center' ? y + A.def.h * 0.5 * A.s : A.gy;
            A.ring.style.opacity = rk * op; A.ring.style.width = rw + 'px'; A.ring.style.height = rw * 0.22 + 'px';
            A.ring.style.transform = `translate(${x - rw / 2}px, ${ry - rw * 0.11}px) scale(${lerp(0.7, 1, rk)})`;
            A.ring.style.boxShadow = `0 0 ${30 + 18 * Math.sin(t * 4)}px rgba(90,180,255,0.9), inset 0 0 24px rgba(90,180,255,0.5)`;
            A.el.style.filter = rk > 0 ? `drop-shadow(0 0 ${14 + 20 * rk}px rgba(120,200,255,${0.35 + 0.5 * rk}))` : '';
          }
        }
        for (const L of labels) { const k = prog(t, T(L.l.at) ?? 0.4, 0.5) * (L.l.until != null ? 1 - prog(t, T(L.l.until), 0.4) : 1); rise(L.e, k, 20); }
        for (const f of fx) f(t);
      } };
    },

    outro(p, d) {
      const root = h('div', 'scene');
      const v = visual(p.visual || 'sparkles', 170);
      const title = h('div', 'title md', fmt(p.title));
      const sub = p.sub ? h('div', 'sub', fmt(p.sub)) : null;
      const btn = h('div', 'follow', `${(TL.icons && TL.icons['bell']) || ''}<span>${fmt(p.cta)}</span>`);
      root.append(v, title); if (sub) root.append(sub); root.append(btn);
      return { root, update(t) {
        pop(v, prog(t, 0, 0.6));
        rise(title, prog(t, 0.2, 0.6)); if (sub) rise(sub, prog(t, 0.5, 0.6));
        const k = prog(t, 0.8, 0.6); pop(btn, k);
        if (k >= 1) btn.style.transform = `scale(${1 + 0.035 * Math.sin((t - 1.4) * 4)})`;
      } };
    },
  };

  /* ---------------- background ---------------- */
  const canvas = $('#bg'); canvas.width = 1080; canvas.height = 1920; const ctx = canvas.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const particles = Array.from({ length: 70 }, () => ({ x: rnd() * 1080, y: rnd() * 1920, r: 1 + rnd() * 2.6, sp: 8 + rnd() * 22, ph: rnd() * 6.28, a: 0.2 + rnd() * 0.5 }));
  const blobs = [
    { x: 300, y: 600, r: 620, c: '37,99,235', a: 0.30, fx: 0.11, fy: 0.07 },
    { x: 820, y: 1250, r: 560, c: '14,165,233', a: 0.20, fx: 0.08, fy: 0.12 },
    { x: 540, y: 1700, r: 700, c: '30,64,175', a: 0.22, fx: 0.06, fy: 0.05 },
  ];
  function drawBg(t) {
    const g = ctx.createRadialGradient(540, 760, 50, 540, 900, 1500);
    g.addColorStop(0, '#0b2150'); g.addColorStop(0.45, '#061433'); g.addColorStop(1, '#01040b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    for (const b of blobs) {
      const x = b.x + Math.sin(t * b.fx * 6.28) * 120, y = b.y + Math.cos(t * b.fy * 6.28) * 90;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, b.r);
      rg.addColorStop(0, `rgba(${b.c},${b.a})`); rg.addColorStop(1, `rgba(${b.c},0)`);
      ctx.fillStyle = rg; ctx.fillRect(0, 0, 1080, 1920);
    }
    // faint grid
    ctx.strokeStyle = 'rgba(120,170,255,0.045)'; ctx.lineWidth = 1;
    const off = (t * 12) % 90;
    for (let y = -90 + off; y < 1920; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }
    for (let x = 0; x < 1080; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1920); ctx.stroke(); }
    for (const p of particles) {
      const y = ((p.y - t * p.sp) % 1920 + 1920) % 1920; const x = p.x + Math.sin(t * 0.6 + p.ph) * 14;
      const a = p.a * (0.6 + 0.4 * Math.sin(t * 1.7 + p.ph));
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fillStyle = `rgba(170,210,255,${a})`; ctx.fill();
    }
    const v = ctx.createRadialGradient(540, 960, 600, 540, 960, 1250);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, 1080, 1920);
  }

  /* ---------------- build ---------------- */
  $('#kicker').textContent = TL.header.kicker;
  $('#cat').textContent = TL.header.category ? '· ' + TL.header.category : '';
  $('#brand').textContent = TL.brand || '';
  const host = $('#scenes');
  const built = TL.scenes.map(sc => {
    const b = SCENES[sc.type] ? SCENES[sc.type](sc.p, sc.end - sc.start) : SCENES.text({ text: sc.type }, sc.end - sc.start);
    host.appendChild(b.root); return { ...b, sc };
  });

  const capBox = $('#captions'); let capIdx = -1; let capWords = [];
  function renderCaptions(t) {
    const caps = TL.captions; let idx = -1;
    for (let i = 0; i < caps.length; i++) { if (t >= caps[i].s && t < caps[i].hold) { idx = i; break; } }
    if (idx !== capIdx) {
      capIdx = idx; capBox.innerHTML = '';
      if (idx >= 0) {
        const chunk = h('div', 'chunk');
        capWords = caps[idx].words.map((w, i) => { const s = h('span', 'w', esc(w.t)); chunk.appendChild(s); if (i < caps[idx].words.length - 1) chunk.appendChild(document.createTextNode(' ')); return s; });
        capBox.appendChild(chunk);
      } else capWords = [];
    }
    if (idx >= 0) {
      const c = caps[idx];
      const k = ease.out(prog(t, c.s, 0.18));
      capBox.firstChild.style.opacity = k; capBox.firstChild.style.transform = `translateY(${(1 - k) * 16}px)`;
      c.words.forEach((w, i) => { capWords[i].className = 'w ' + (t >= w.e ? 'past' : t >= w.s ? 'now' : 'future'); });
    }
  }

  window.renderAt = function (t) {
    drawBg(t);
    $('#progress i').style.width = (clamp(t / TL.duration) * 100) + '%';
    const hk = ease.out(prog(t, 0, 0.6)); $('#header').style.opacity = hk; $('#header').style.transform = `translateY(${(1 - hk) * -20}px)`;
    for (const b of built) {
      const { start, end } = b.sc;
      if (t < start - 0.01 || t > end + 0.01) { b.root.style.opacity = 0; b.root.style.display = 'none'; continue; }
      b.root.style.display = 'flex';
      const lt = t - start;
      const fin = ease.out(clamp(lt / 0.3)), fout = clamp((end - t) / 0.22);
      b.root.style.opacity = Math.min(fin, fout);
      b.root.style.transform = `translateY(${(1 - fin) * 30 - (1 - fout) * 30}px)`;
      b.update(lt);
    }
    renderCaptions(t);
  };

  window.PLAYER_READY = document.fonts.ready.then(() => { window.renderAt(0); return true; });

  // Preview mode in a normal browser: ?play
  if (location.search.includes('play')) {
    const t0 = performance.now(); const loop = () => { const t = (performance.now() - t0) / 1000 % TL.duration; window.renderAt(t); requestAnimationFrame(loop); }; loop();
  }
})();
