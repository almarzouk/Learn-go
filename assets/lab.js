/* Go Academy interactive labs: a small SVG scene engine, a code-reading runner and the lesson lab shell. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {icon, icons, el} = window.goAcademy;
  const nf = Intl.NumberFormat('ar');
  const arabic = /[\u0600-\u06FF]/;
  const ui = {
    replay: 'M4 12a8 8 0 1 0 2.3-5.6 M4 4v4h4',
    next: 'M15 6l-6 6 6 6',
    prev: 'M9 6l6 6-6 6',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
    lesson: 'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4',
    target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    check: 'M5 12l5 5 9-10'
  };
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function svg(tag, attrs = {}, parent) {
    const node = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attrs)) if (value != null) node.setAttribute(name, value);
    if (parent) parent.append(node);
    return node;
  }
  function text(parent, x, y, value, cls = '', anchor = 'middle') {
    const node = svg('text', {x, y, 'text-anchor': anchor, class: cls}, parent);
    node.textContent = value;
    if (arabic.test(String(value))) node.setAttribute('direction', 'rtl');
    return node;
  }

  /* ---------------- Scene engine ---------------- */
  const NUMERIC = ['x', 'y', 'w', 'h', 'x1', 'x2', 'r', 'hl'];
  class Scene {
    constructor(spec, host, onCaption) {
      this.spec = spec;
      this.onCaption = onCaption;
      const box = spec.view || [760, 420];
      const [w, h] = box.slice(-2);
      const origin = box.length === 4 ? box.slice(0, 2).join(' ') : '0 0';
      const linked = Object.values(spec.items).some(item => item.href);
      this.svg = svg('svg', {viewBox: `${origin} ${w} ${h}`, class: 'scene', role: linked ? 'group' : 'img', direction: 'ltr'});
      this.svg.style.direction = 'ltr';
      if (spec.mobileView) {
        const narrow = matchMedia('(max-width: 720px)');
        const fit = () => this.svg.setAttribute('viewBox', narrow.matches ? spec.mobileView.join(' ') : `${origin} ${w} ${h}`);
        narrow.addEventListener('change', fit);
        fit();
      }
      this.layerZones = svg('g', {}, this.svg);
      this.layerEdges = svg('g', {}, this.svg);
      this.layerItems = svg('g', {}, this.svg);
      this.layerTop = svg('g', {}, this.svg);
      host.append(this.svg);
      this.nodes = {};
      this.props = {};
      this.order = Object.keys(spec.items);
      for (const id of this.order) this.create(id, spec.items[id]);
      this.token = 0;
      this.drawAll();
    }
    layerFor(kind) {
      if (kind === 'zone') return this.layerZones;
      if (kind === 'edge' || kind === 'span') return this.layerEdges;
      if (kind === 'token') return this.layerTop;
      return this.layerItems;
    }
    create(id, props) {
      const g = svg('g', {class: 'item ' + props.kind, 'data-id': id}, this.layerFor(props.kind));
      if (this.spec.mobileHide?.includes(id)) g.setAttribute('data-mobile-hide', '');
      this.nodes[id] = g;
      this.props[id] = {...props};
      if (props.info) {
        g.setAttribute('data-hover', '');
        g.setAttribute('tabindex', '0');
        const show = () => this.onCaption?.([props.name || props.label || props.title || props.text || '', this.props[id].info], true);
        g.addEventListener('mouseenter', show);
        g.addEventListener('focus', show);
        if (props.href) {
          const open = () => { location.href = (window.goAcademy.base || '') + props.href; };
          g.setAttribute('role', 'link');
          g.setAttribute('aria-label', props.name || props.label || props.top || '');
          g.addEventListener('click', open);
          g.addEventListener('keydown', event => { if (event.key === 'Enter') open(); });
        } else g.addEventListener('click', show);
      }
    }
    initial() {
      const state = {};
      for (const id of this.order) state[id] = {...this.spec.items[id]};
      return state;
    }
    snapshot() {
      const state = {};
      for (const id of this.order) state[id] = {...this.props[id]};
      return state;
    }
    applyInstant(state) {
      this.token++;
      for (const id of Object.keys(state)) {
        if (!this.props[id]) this.create(id, state[id]), this.order.push(id);
        this.props[id] = {...state[id]};
      }
      for (const id of this.order) if (!state[id]) this.props[id] = {...this.props[id], hide: true};
      this.drawAll(true);
    }
    /* Animate to a partial state. Numeric props tween, others switch at once. */
    async set(partial, ms = 650) {
      const token = this.token;
      const from = {};
      const to = {};
      for (const [id, change] of Object.entries(partial)) {
        if (id === 'caption') continue;
        if (!this.props[id]) { this.create(id, {kind: change.kind || 'text', ...change}); this.order.push(id); }
        const before = this.props[id];
        const merged = {...before, ...change};
        from[id] = {};
        to[id] = {};
        for (const name of NUMERIC) {
          if (typeof change[name] === 'number' && typeof before[name] === 'number' && change[name] !== before[name] && name !== 'hl') {
            from[id][name] = before[name];
            to[id][name] = change[name];
            merged[name] = before[name];
          }
        }
        this.props[id] = merged;
        if (change.pulse) this.pulse(id);
      }
      if (partial.caption) this.onCaption?.(partial.caption);
      this.drawAll();
      const moving = Object.keys(to).filter(id => Object.keys(to[id]).length);
      if (!moving.length || reduceMotion || ms === 0) {
        for (const id of moving) Object.assign(this.props[id], to[id]);
        this.drawAll();
        return;
      }
      const start = performance.now();
      await new Promise(resolve => {
        const frame = now => {
          if (token !== this.token) return resolve();
          const t = Math.min(1, (now - start) / ms);
          const k = ease(t);
          for (const id of moving) {
            for (const name of Object.keys(to[id])) this.props[id][name] = from[id][name] + (to[id][name] - from[id][name]) * k;
          }
          this.drawMoving(moving);
          if (t < 1) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      });
    }
    pulse(id) {
      const g = this.nodes[id];
      if (!g || reduceMotion) return;
      const inner = g.firstElementChild;
      if (!inner) return;
      inner.classList.remove('pulse');
      void inner.getBBox?.();
      requestAnimationFrame(() => inner.classList.add('pulse'));
    }
    drawMoving(ids) {
      for (const id of ids) this.position(id);
      for (const id of this.order) if (this.props[id].kind === 'edge' || this.props[id].kind === 'span') this.draw(id);
    }
    drawAll(force) {
      for (const id of this.order) this.draw(id, force);
    }
    position(id) {
      const p = this.props[id];
      const g = this.nodes[id];
      if (p.kind === 'edge' || p.kind === 'span') return;
      g.setAttribute('transform', `translate(${p.x || 0} ${p.y || 0})`);
      if (p.kind === 'box' || p.kind === 'zone' || p.kind === 'code') {
        const sig = [p.w, p.h].join();
        if (g.dataset.size !== sig) this.draw(id, true);
      }
    }
    classes(p) {
      return 'item ' + p.kind + ' ' + (p.cls || '') + (p.hide ? ' hide' : '') + (p.dim ? ' dim' : '');
    }
    draw(id, force) {
      const p = this.props[id];
      const g = this.nodes[id];
      g.setAttribute('class', this.classes(p));
      const sig = JSON.stringify(p, (k, v) => (k === 'x' || k === 'y') && p.kind !== 'edge' ? undefined : v);
      if (!force && g.dataset.sig === sig) { this.position(id); return; }
      const previous = g.dataset.lines ? JSON.parse(g.dataset.lines) : null;
      g.dataset.sig = sig;
      g.replaceChildren();
      const drawer = this['draw_' + p.kind];
      if (drawer) drawer.call(this, g, p, previous);
      this.position(id);
    }
    anchor(ref) {
      if (Array.isArray(ref)) return {x: ref[0], y: ref[1], rx: 0, ry: 0};
      const p = this.props[ref];
      if (!p) return {x: 0, y: 0, rx: 0, ry: 0};
      if (p.kind === 'tile') { const w = p.w || 92; return {x: p.x, y: p.y + (p.d ?? 16) / 2, rx: w / 2 + 4, ry: w / 4 + (p.d ?? 16) / 2 + 4, ellipse: true}; }
      if (p.kind === 'token') return {x: p.x, y: p.y, rx: (p.w ? p.w / 2 : p.r || 15) + 3, ry: (p.r || 15) + 3};
      if (p.kind === 'box') return {x: p.x, y: p.y, rx: (p.w || 80) / 2 + 3, ry: (p.h || 46) / 2 + 3};
      if (p.kind === 'text') return {x: p.x, y: p.y - 5, rx: 12, ry: 10};
      return {x: p.x || 0, y: p.y || 0, rx: 0, ry: 0};
    }
    clip(a, toward) {
      const dx = toward.x - a.x;
      const dy = toward.y - a.y;
      if (!a.rx || (!dx && !dy)) return {x: a.x, y: a.y};
      let k;
      if (a.ellipse) k = 1 / Math.sqrt((dx * dx) / (a.rx * a.rx) + (dy * dy) / (a.ry * a.ry));
      else k = Math.min(a.rx / Math.abs(dx || 1e-9), a.ry / Math.abs(dy || 1e-9));
      k = Math.min(k, 1);
      return {x: a.x + dx * k, y: a.y + dy * k};
    }
    draw_edge(g, p) {
      const A = this.anchor(p.from);
      const B = this.anchor(p.to);
      const bend = p.bend || 0;
      const mx = (A.x + B.x) / 2;
      const my = (A.y + B.y) / 2;
      const len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
      const nx = -(B.y - A.y) / len;
      const ny = (B.x - A.x) / len;
      const c = {x: mx + nx * bend, y: my + ny * bend};
      const a = this.clip(A, bend ? c : B);
      const b = this.clip(B, bend ? c : A);
      const path = bend ? `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}` : `M${a.x} ${a.y} L${b.x} ${b.y}`;
      svg('path', {d: path, class: 'edge ' + (p.cls || '')}, g);
      if (p.arrow !== false) {
        const tx = b.x - (bend ? c.x : a.x);
        const ty = b.y - (bend ? c.y : a.y);
        const tl = Math.hypot(tx, ty) || 1;
        const ux = tx / tl, uy = ty / tl;
        const s = 8;
        const head = `M${b.x} ${b.y} L${b.x - ux * s - uy * s * .55} ${b.y - uy * s + ux * s * .55} L${b.x - ux * s + uy * s * .55} ${b.y - uy * s - ux * s * .55}Z`;
        const color = p.cls?.includes('muted') ? 'var(--line-strong)' : p.cls?.includes('teal') ? 'var(--teal)' : p.cls?.includes('bad') ? 'var(--bad)' : 'var(--accent-bright)';
        svg('path', {d: head, fill: color, stroke: 'none'}, g);
      }
      if (p.label) {
        const lx = bend ? (a.x + 2 * c.x + b.x) / 4 : (a.x + b.x) / 2;
        const ly = (bend ? (a.y + 2 * c.y + b.y) / 4 : (a.y + b.y) / 2) + (p.ly || 0) + (p.lx ? 0 : 0);
        const width = String(p.label).length * (arabic.test(p.label) ? 6.6 : 7.2) + 12;
        svg('rect', {x: lx + (p.lx || 0) - width / 2, y: ly - 11, width, height: 20, rx: 6, class: 'edge-label-bg'}, g);
        text(g, lx + (p.lx || 0), ly + 4, p.label, 'edge-label');
      }
    }
    draw_tile(g, p) {
      const w = p.w || 92;
      const a = w / 2;
      const b = w / 4;
      const t = p.d ?? 16;
      const body = svg('g', {}, g);
      svg('path', {d: `M${-a} 0 L0 ${b} L0 ${b + t} L${-a} ${t}Z`, class: 'face-l'}, body);
      svg('path', {d: `M${a} 0 L0 ${b} L0 ${b + t} L${a} ${t}Z`, class: 'face-r'}, body);
      svg('path', {d: `M0 ${-b} L${a} 0 L0 ${b} L${-a} 0Z`, class: 'face-top'}, body);
      if (p.top) {
        const size = p.topSize || Math.max(11, Math.min(w * .2, 22 - String(p.top).length * .8));
        const label = svg('text', {class: 'top-text', 'text-anchor': 'middle', transform: 'matrix(0.894 -0.447 0.894 0.447 0 0)', y: size * .35, 'font-size': size}, body);
        label.textContent = p.top;
      }
      if (p.label) text(g, 0, b + t + 21, p.label, 'tile-label t-big');
      if (p.sub) text(g, 0, b + t + 39, p.sub, 't-muted t-small');
    }
    /* A solid isometric block. a and b are the half-extents of the top face along its two axes. */
    draw_slab(g, p) {
      const [ax, ay] = [p.a, p.a / 2];
      const [bx, by] = [p.b, p.b / 2];
      const t = p.d ?? 40;
      const body = svg('g', {}, g);
      const right = [ax - bx, ay + by], left = [-ax - bx, by - ay], top = [bx - ax, -ay - by], far = [ax + bx, ay - by];
      svg('path', {d: `M${left} L${right} L${right[0]} ${right[1] + t} L${left[0]} ${left[1] + t}Z`, class: 'face-l'}, body);
      svg('path', {d: `M${far} L${right} L${right[0]} ${right[1] + t} L${far[0]} ${far[1] + t}Z`, class: 'face-r'}, body);
      svg('path', {d: `M${top} L${far} L${right} L${left}Z`, class: 'face-top'}, body);
      if (p.side) {
        const label = svg('text', {class: 'side-text', 'text-anchor': 'middle', 'font-size': p.sideSize || 15, transform: `matrix(0.894 -0.447 0 1 ${(far[0] + right[0]) / 2} ${(far[1] + right[1]) / 2 + (p.sideY ?? 22)})`}, body);
        label.textContent = p.side;
        label.setAttribute('direction', 'rtl');
      }
    }
    draw_box(g, p) {
      const w = p.w || 80;
      const h = p.h || 46;
      g.dataset.size = [p.w, p.h].join();
      const body = svg('g', {}, g);
      if (p.shadow !== false) svg('rect', {x: -w / 2, y: -h / 2 + 5, width: w, height: h, rx: 9, class: 'box-shadow'}, body);
      svg('rect', {x: -w / 2, y: -h / 2, width: w, height: h, rx: 9, class: 'box-body'}, body);
      if (p.title) text(g, p.titleX ?? 0, -h / 2 - 9, p.title, 'box-title');
      if (p.text != null) {
        const lines = String(p.text).split('\n');
        lines.forEach((line, i) => text(body, 0, 5 + (i - (lines.length - 1) / 2) * 17, line, 'box-text' + (arabic.test(line) ? ' ar' : '') + (p.size === 'small' ? ' t-small' : '')));
      }
      if (p.sub) text(g, 0, h / 2 + (p.shadow === false ? 17 : 22), p.sub, 't-muted t-small');
    }
    draw_token(g, p) {
      const r = p.r || 15;
      const body = svg('g', {}, g);
      if (p.w) svg('rect', {x: -p.w / 2, y: -r, width: p.w, height: r * 2, rx: r}, body);
      else svg('circle', {r}, body);
      if (p.text != null) text(body, 0, 4.5, p.text);
      if (p.label) text(g, 0, r + 17, p.label, 't-muted t-small');
    }
    draw_text(g, p) {
      const lines = String(p.text ?? '').split('\n');
      lines.forEach((line, i) => text(g, 0, i * (p.lh || 18), line, p.cls ? '' : '', p.anchor || 'middle'));
      g.querySelectorAll('text').forEach(node => node.setAttribute('class', (p.tcls || '') + (p.mono ? ' t-mono' : '')));
    }
    draw_zone(g, p) {
      g.dataset.size = [p.w, p.h].join();
      svg('rect', {x: 0, y: 0, width: p.w, height: p.h, rx: 14, class: 'zone ' + (p.cls || '')}, g);
      if (p.title) text(g, p.w / 2, 22, p.title, 'zone-title');
    }
    draw_span(g, p) {
      const y = p.y;
      const tick = p.up ? -7 : 7;
      svg('path', {d: `M${p.x1} ${y - tick} L${p.x1} ${y} L${p.x2} ${y} L${p.x2} ${y - tick}`, class: 'span-line'}, g);
      if (p.text) text(g, (p.x1 + p.x2) / 2, y + (p.up ? -10 : 19), p.text, 'span-text');
    }
    draw_code(g, p) {
      const lines = p.lines || String(p.code || '').split('\n');
      const lh = 19;
      const w = p.w || 300;
      const h = 34 + lines.length * lh + 8;
      g.dataset.size = [p.w, p.h].join();
      svg('rect', {x: 0, y: 0, width: w, height: h, rx: 10, class: 'code-bg'}, g);
      for (const [i, color] of ['#e06c5a', '#e8b04f', '#6db37a'].entries()) svg('circle', {cx: 14 + i * 12, cy: 14, r: 3.6, fill: color}, g);
      if (p.title) text(g, 52, 18, p.title, 'code-title', 'start');
      if (p.hl) svg('rect', {x: 2, y: 34 + (p.hl - 1) * lh - 2, width: w - 4, height: lh, class: 'code-hl'}, g);
      const longest = Math.max(...lines.map(line => line.replace(/\t/g, '  ').length), 1);
      const fontSize = Math.min(13.5, (w - 34) / (longest * .61));
      lines.forEach((line, i) => {
        text(g, 18, 34 + i * lh + 12, String(i + 1), 'code-num', 'end');
        const node = text(g, 26, 34 + i * lh + 12, line.replace(/\t/g, '  '), 'code-text', 'start');
        node.style.fontSize = fontSize + 'px';
        node.setAttribute('direction', 'ltr');
        node.setAttribute('xml:space', 'preserve');
      });
    }
    draw_term(g, p, previous) {
      const lines = p.lines || [];
      const lh = 19;
      const w = p.w || 260;
      const h = Math.max(p.h || 0, 30 + lines.length * lh + 10);
      svg('rect', {x: 0, y: 0, width: w, height: h, rx: 10, fill: '#171310', stroke: 'var(--ink)', 'stroke-width': 1}, g);
      text(g, 12, 19, p.title || 'terminal', 'code-title', 'start');
      const typedBefore = previous?.length || 0;
      g.dataset.lines = JSON.stringify(lines);
      const longest = Math.max(...lines.map(line => line.length), 1);
      const fontSize = Math.min(13.5, (w - 24) / (longest * .61));
      lines.forEach((line, i) => {
        const node = text(g, 12, 30 + (i + 1) * lh - 4, '', 'code-text', 'start');
        node.style.fontSize = fontSize + 'px';
        node.setAttribute('direction', 'ltr');
        node.setAttribute('xml:space', 'preserve');
        if (line.startsWith('$')) node.style.fill = '#8fd19e';
        if (i < typedBefore || reduceMotion) { node.textContent = line; return; }
        let n = 0;
        const delay = (i - typedBefore) * Math.min(500, line.length * 22 + 120);
        setTimeout(() => {
          const timer = setInterval(() => {
            n += 1;
            node.textContent = line.slice(0, n);
            if (n >= line.length) clearInterval(timer);
          }, 22);
        }, delay);
      });
    }
  }

  /* ---------------- Code runner (generic example steps) ---------------- */
  function codeLines(raw) {
    return raw.replace(/\n$/, '').split('\n');
  }
  function paintGo(line) {
    const frag = document.createDocumentFragment();
    const token = /("(?:[^"\\]|\\.)*"|`[^`]*`|\/\/.*$|\b(?:package|import|func|var|const|return|if|else|for|range|type|struct|defer|switch|case|default|break|continue|go|select|chan|interface|map|nil|true|false)\b)/g;
    let end = 0;
    for (const match of line.matchAll(token)) {
      frag.append(line.slice(end, match.index));
      frag.append(el('span', {className: match[0].startsWith('//') ? 'com' : /^["`]/.test(match[0]) ? 'str' : 'kw', textContent: match[0]}));
      end = match.index + match[0].length;
    }
    frag.append(line.slice(end));
    return frag;
  }
  class Runner {
    constructor(host) {
      this.host = host;
      this.root = el('div', {className: 'runner'});
      host.append(this.root);
      this.token = 0;
    }
    clear() { this.token++; this.root.replaceChildren(); }
    async concepts(terms, highlight) {
      const token = ++this.token;
      this.root.replaceChildren();
      const row = el('div', {className: 'concepts'});
      this.root.append(row);
      const tiles = terms.map(term => {
        const s = svg('svg', {viewBox: '-60 -34 120 80', 'aria-hidden': 'true'});
        svg('path', {d: 'M-50 0 L0 25 L0 41 L-50 16Z', class: 'face-l', stroke: 'currentColor'}, s);
        svg('path', {d: 'M50 0 L0 25 L0 41 L50 16Z', class: 'face-r'}, s);
        svg('path', {d: 'M0 -25 L50 0 L0 25 L-50 0Z', class: 'face-top'}, s);
        s.querySelectorAll('path').forEach(path => path.setAttribute('style', 'stroke:var(--ink);stroke-width:1.3'));
        const tile = el('div', {className: 'chip-tile'}, s, el('code', {textContent: term}));
        row.append(tile);
        return tile;
      });
      for (const tile of tiles) {
        if (token !== this.token) return;
        tile.classList.add('in');
        await sleep(reduceMotion ? 0 : 260);
      }
      if (!highlight) return;
      for (let round = 0; round < 1; round++) {
        for (const [i, tile] of tiles.entries()) {
          if (token !== this.token) return;
          tiles.forEach(other => other.classList.toggle('on', other === tile));
          highlight(terms[i], i);
          await sleep(reduceMotion ? 0 : 1500);
        }
      }
      if (token === this.token) tiles.forEach(tile => tile.classList.remove('on'));
    }
    async run({code, language, output, command, file, session}) {
      const token = ++this.token;
      this.root.replaceChildren();
      if (session && !code) {
        /* A terminal-only example: type each command, then print what it printed. */
        const term = el('div', {className: 'term', dir: 'ltr'});
        term.setAttribute('aria-live', 'polite');
        this.root.append(el('div', {className: 'window'}, el('div', {className: 'window-bar'}, el('i'), el('i'), el('i'), el('span', {textContent: file || 'terminal'})), term));
        await this.type(term, session, token);
        return;
      }
      const lines = codeLines(code);
      const list = el('div', {className: 'code-lines'});
      list.setAttribute('aria-label', 'الكود سطراً سطراً');
      const rows = lines.map(line => {
        const row = el('div');
        const text = line.replace(/\t/g, '    ');
        if (language === 'go') row.append(paintGo(text));
        else if (window.goAcademy?.tokens) for (const [kind, value] of window.goAcademy.tokens(text, language)) row.append(kind ? el('span', {className: {comment: 'com', string: 'str', keyword: 'kw'}[kind], textContent: value}) : value);
        else row.textContent = text;
        list.append(row);
        return row;
      });
      const bar = el('div', {className: 'window-bar'}, el('i'), el('i'), el('i'), el('span', {textContent: file + ' · قراءة سطراً سطراً'}));
      const term = el('div', {className: 'term', dir: 'ltr'});
      term.setAttribute('aria-live', 'polite');
      const win = el('div', {className: 'window'}, bar, list);
      this.root.append(win);
      if (command || session) this.root.append(el('div', {className: 'window'}, el('div', {className: 'window-bar'}, el('i'), el('i'), el('i'), el('span', {textContent: 'terminal'})), term));
      let start = lines.findIndex(line => /^func main\(\)|^func Test|^func Benchmark|^func Example|^fn main\(/.test(line));
      if (start < 0) start = lines.findIndex(line => /^func /.test(line));
      if (start < 0) start = 0;
      const focus = [];
      for (let i = start; i < lines.length; i++) if (lines[i].trim() && lines[i].trim() !== '}' && lines[i].trim() !== ')') focus.push(i);
      const pace = Math.max(110, Math.min(420, 4200 / Math.max(focus.length, 1)));
      for (const i of focus) {
        if (token !== this.token) return;
        rows.forEach((row, j) => row.classList.toggle('hl', j === i));
        const top = rows[i].offsetTop - list.clientHeight / 2;
        list.scrollTo({top, behavior: reduceMotion ? 'auto' : 'smooth'});
        await sleep(reduceMotion ? 0 : pace);
      }
      rows.forEach(row => row.classList.remove('hl'));
      if (token !== this.token) return;
      if (session) { await this.type(term, session, token); return; }
      if (!command) return;
      await this.type(term, [{prompt: true, text: command}, ...(output ? output.split('\n').map(text => ({text})) : [{text: '', cursor: true}])], token);
    }
    async type(term, lines, token) {
      term.replaceChildren();
      for (const line of lines) {
        const row = el('div');
        if (!line.prompt && !line.text && !line.cursor) row.append('\u00a0');
        if (line.prompt) row.append(el('span', {className: 'prompt', textContent: '$ '}));
        const span = el('span');
        row.append(span);
        term.append(row);
        if (line.cursor) { span.append(el('span', {className: 'cursor'})); continue; }
        if (reduceMotion) { span.textContent = line.text; continue; }
        for (let n = 1; n <= line.text.length; n++) {
          if (token !== this.token) return;
          span.textContent = line.text.slice(0, n);
          await sleep(line.prompt ? 28 : 12);
        }
        await sleep(line.prompt ? 280 : 60);
      }
    }
  }

  /* ---------------- Reading the lesson notes ---------------- */
  function sections(article) {
    const list = [];
    let currentSection = null;
    for (const node of article.children) {
      if (node.tagName === 'H2') {
        currentSection = {title: node.textContent.trim(), id: node.id, nodes: []};
        list.push(currentSection);
      } else if (currentSection) currentSection.nodes.push(node);
    }
    return list;
  }
  const find = (list, pattern) => list.find(section => pattern.test(section.title));
  function htmlOf(nodes, limit = 2) {
    return nodes.filter(node => node.tagName === 'P' || node.tagName === 'UL' || node.tagName === 'OL').slice(0, limit).map(node => node.outerHTML).join('');
  }
  function firstSentence(textValue, max = 70) {
    const sentence = textValue.trim().split(/(?<=[.؟!])\s/)[0];
    return sentence.length > max ? sentence.slice(0, max).replace(/\s+\S*$/, '') + '…' : sentence;
  }
  function exampleStep(section, tag) {
    const pre = section.nodes.find(node => node.tagName === 'PRE' || node.querySelector?.('pre'));
    const preNode = pre?.tagName === 'PRE' ? pre : pre?.querySelector('pre');
    if (!preNode) return null;
    const code = preNode.querySelector('code');
    const raw = code?.dataset.raw || code?.textContent || '';
    const language = [...(code?.classList || [])].find(name => name.startsWith('language-'))?.slice(9) || 'text';
    const before = section.nodes.filter(node => node.tagName === 'P' && node.compareDocumentPosition(preNode) & Node.DOCUMENT_POSITION_FOLLOWING);
    const after = section.nodes.filter(node => node.tagName === 'P' && !node.classList.contains('aside') && !node.classList.contains('unverified') && node.compareDocumentPosition(preNode) & Node.DOCUMENT_POSITION_PRECEDING);
    let output = '';
    for (const p of after) {
      if (/الناتج|يطبع|المخرجات/.test(p.textContent)) {
        const codes = [...p.querySelectorAll('code')].map(node => node.textContent);
        if (codes.length) { output = codes.join('\n'); break; }
      }
    }
    let command = null;
    let file = 'main.go';
    if (language === 'go') {
      if (/func Test|func Benchmark|func Fuzz/.test(raw) && !/func main\(\)/.test(raw)) { command = 'go test ./...'; file = 'main_test.go'; }
      else if (/func main\(\)/.test(raw)) command = 'go run main.go';
    } else file = {sql: 'query.sql', bash: 'terminal', sh: 'terminal', yaml: 'config.yaml', dockerfile: 'Dockerfile', json: 'data.json', text: 'notes.txt'}[language] || language;
    /* Lessons outside the Go track state the file and show the real terminal session beside the code. */
    let session = null;
    const termNode = preNode.classList.contains('terminal') ? preNode : section.nodes.find(node => node !== preNode && node.tagName === 'PRE' && node.classList.contains('terminal'));
    if (preNode.dataset.file || termNode) {
      if (preNode.dataset.file) file = preNode.dataset.file;
      if (termNode) {
        const text = termNode.querySelector('code')?.dataset.raw || termNode.textContent;
        session = text.replace(/\n$/, '').split('\n').map(line => line.startsWith('$ ') ? {prompt: true, text: line.slice(2)} : {text: line});
        if (termNode === preNode) file = 'terminal';
      }
      command = null;
    }
    const description = before.map(p => p.outerHTML).join('') || '';
    const learnText = before[0]?.textContent || section.title;
    return {
      kind: 'code',
      title: section.title,
      tag,
      tagClass: 'code',
      body: description,
      insight: after.map(p => p.innerHTML).join(' ') || null,
      learn: firstSentence(learnText, 46),
      code: session && termNode === preNode ? '' : raw,
      language,
      output: command ? output : '',
      command,
      file,
      session
    };
  }
  function genericSteps(article) {
    const list = sections(article);
    const steps = [];
    const intro = list[0];
    const goals = find(list.slice(1), /أهداف/);
    const why = find(list, /أهمية/);
    const mechanics = find(list, /آلية العمل|الصيغة|كيف يعمل|المسار/);
    const terms = [];
    for (const node of (mechanics || intro)?.nodes || []) for (const code of node.querySelectorAll?.('code') || []) {
      const value = code.textContent.trim();
      if (value && value.length <= 32 && !terms.includes(value)) terms.push(value);
    }
    if (intro) steps.push({kind: 'concepts', terms: terms.slice(0, 5), title: 'الفكرة الأساسية', tag: 'مفهوم', body: htmlOf(intro.nodes) + (goals ? htmlOf(goals.nodes, 1) : ''), insight: why ? why.nodes.find(node => node.tagName === 'P')?.innerHTML : null, learn: 'الفكرة وسبب الحاجة إليها'});
    if (mechanics && mechanics !== intro) steps.push({kind: 'concepts', highlight: true, terms: terms.slice(0, 5), title: 'آلية العمل', tag: 'مفهوم', body: htmlOf(mechanics.nodes, 3), learn: 'الصيغة وآلية العمل'});
    const examples = [[/مبتدئ/, 'مثال مبتدئ'], [/متوسط/, 'مثال متوسط'], [/مهني/, 'مثال مهني'], [/إنتاجي|Production/i, 'مثال إنتاجي']];
    const numbered = document.body.dataset.track ? list.filter(section => /^example-\d/.test(section.id)) : [];
    for (const section of numbered) {
      const step = exampleStep(section, 'مثال');
      const title = section.title.replace(/^مثال:\s*/, '');
      if (step) steps.push({...step, title, learn: title});
    }
    for (const [pattern, tag] of numbered.length ? [] : examples) {
      const section = find(list, pattern);
      const step = section && exampleStep(section, tag);
      if (step) steps.push(step);
    }
    const comparison = find(list, /مقارنة/);
    const excellent = comparison?.nodes.flatMap(node => [...(node.querySelectorAll?.('li') || [])]).find(li => /Excellent/.test(li.textContent));
    const last = [...steps].reverse().find(step => step.kind === 'code');
    if (excellent && last) last.insight = (last.insight ? last.insight + '<br>' : '') + '<b>الأفضل:</b> ' + excellent.innerHTML.replace(/<strong>Excellent<\/strong>\s*—\s*/, '');
    const challenge = find(list, /تحدي/);
    if (challenge) {
      const solution = challenge.nodes.find(node => node.tagName === 'DETAILS' || node.querySelector?.('details'));
      const pre = solution?.querySelector('pre');
      const code = pre?.querySelector('code');
      const prompt = challenge.nodes.find(node => node.tagName === 'P');
      if (prompt) steps.push({kind: code ? 'challenge' : 'concepts', terms: terms.slice(0, 3), title: 'تحدي العمل', tag: 'تطبيق', tagClass: 'ok', body: prompt.outerHTML + '<p>فكّر في الحل أولاً، ثم اعرضه في المختبر وقارنه بحلك.</p>', learn: 'تطبيق على مشكلة عمل', code: code?.dataset.raw || code?.textContent, language: [...(code?.classList || [])].find(name => name.startsWith('language-'))?.slice(9) || 'go', file: pre?.dataset.file});
    }
    return steps;
  }

  /* ---------------- Lab shell ---------------- */
  /* The tile shown when a lesson's opening names no code: the lesson's own English term, if it fits on a tile. */
  const lessonTerm = () => { const term = document.querySelector('.term')?.textContent.trim(); return term && term.length <= 24 ? term : document.body.dataset.track || 'go'; };
  class Lab {
    constructor({host, steps, scene, info, nextHref, nextLabel, minutes, barHost, onComplete}) {
      this.onComplete = onComplete;
      this.steps = steps;
      this.host = host;
      this.sceneSpec = scene;
      this.index = 0;
      this.visited = new Set([0]);
      this.nextHref = nextHref;
      this.nextLabel = nextLabel;
      const stage = el('div', {className: 'lab-stage'});
      this.stageInner = el('div', {className: 'stage-inner'});
      this.caption = el('p', {className: 'lab-caption'});
      this.caption.setAttribute('aria-live', 'polite');
      this.actions = el('div', {className: 'lab-actions'});
      stage.append(this.stageInner, this.caption, this.actions);
      this.stepCard = el('div', {className: 'step-card'});
      this.stepCard.setAttribute('aria-live', 'polite');
      const learnList = el('ol');
      this.learnCount = el('span');
      const learnCard = el('div', {className: 'learn-card'}, el('h3', {}, icon(ui.target), 'ماذا ستتعلم', this.learnCount), learnList);
      this.learnItems = steps.map(step => {
        const dot = el('span', {className: 'dot'});
        const item = el('li', {}, dot, el('span', {textContent: step.learn || step.title}));
        learnList.append(item);
        return item;
      });
      const side = el('div', {className: 'lab-side'}, this.stepCard, learnCard);
      host.append(stage, side);
      if (scene) {
        this.sceneHost = el('div', {className: 'scene-host'});
        this.stageInner.append(this.sceneHost);
        this.scene = new Scene(scene, this.sceneHost, caption => this.setCaption(caption));
        this.states = [];
        let state = this.scene.initial();
        for (const step of steps) {
          for (const frame of this.framesOf(step)) state = merge(state, frame.set || {});
          this.states.push(state);
        }
        this.base = this.scene.initial();
      }
      this.runnerHost = el('div', {className: 'runner-host'});
      this.stageInner.append(this.runnerHost);
      this.runner = new Runner(this.runnerHost);
      this.bar = el('div', {className: 'lab-bar'});
      this.bar.setAttribute('aria-label', 'خطوات المختبر');
      const badge = el('span', {className: 'badge'}, icon(ui.lesson));
      this.bar.append(el('div', {className: 'info'}, badge, el('div', {}, el('small', {textContent: info.small}), el('strong', {textContent: info.title}))));
      const tabs = el('div', {className: 'steps', role: 'group'});
      tabs.setAttribute('aria-label', 'اختر خطوة');
      this.tabs = steps.map((step, i) => {
        const button = el('button', {type: 'button'}, el('i', {textContent: nf.format(i + 1)}), el('span', {textContent: ' ' + step.title}));
        button.setAttribute('aria-label', 'الخطوة ' + nf.format(i + 1) + ': ' + step.title);
        button.addEventListener('click', () => this.go(i, true));
        tabs.append(button);
        return button;
      });
      this.prevButton = el('button', {type: 'button', className: 'prev'}, icon(ui.prev));
      this.prevButton.setAttribute('aria-label', 'الخطوة السابقة');
      this.prevButton.addEventListener('click', () => this.go(this.index - 1, true));
      this.nextButton = el('button', {type: 'button', className: 'primary next'});
      this.nextButton.addEventListener('click', () => {
        if (this.index < this.steps.length - 1) this.go(this.index + 1, true);
        else if (this.nextHref) location.href = this.nextHref;
      });
      this.bar.append(tabs, el('div', {className: 'nav'}, this.prevButton, this.nextButton));
      if (barHost) this.bar.classList.add('inline');
      (barHost || document.body).append(this.bar);
      host.addEventListener('keydown', event => {
        if (event.target.closest('input,textarea')) return;
        const rtl = getComputedStyle(host).direction === 'rtl';
        if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) { this.go(this.index + 1, false); event.preventDefault(); }
        if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) { this.go(this.index - 1, false); event.preventDefault(); }
      });
      host.tabIndex = -1;
      this.go(0, false);
      this.watchVisibility();
    }
    framesOf(step) {
      if (step.frames) return step.frames;
      if (step.set) return [{set: step.set}];
      return [];
    }
    watchVisibility() {
      if (!('IntersectionObserver' in window)) return;
      this.started = false;
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting && !this.started) { this.started = true; this.play(); }
      }, {threshold: .35});
      observer.observe(this.host);
    }
    setCaption(caption) {
      this.caption.replaceChildren();
      if (!caption) return;
      const part = (tag, value, html) => {
        const node = el(tag, html ? {innerHTML: value} : {textContent: value});
        node.dir = arabic.test(node.textContent) ? 'rtl' : 'ltr';
        return node;
      };
      if (Array.isArray(caption)) {
        if (caption[0]) this.caption.append(part('b', caption[0]));
        if (caption[1]) this.caption.append(part('span', caption[1], true));
      } else this.caption.append(part('span', caption, true));
    }
    go(i, scroll) {
      if (i < 0 || i >= this.steps.length) return;
      this.index = i;
      this.visited.add(i);
      if (this.visited.size === this.steps.length) this.onComplete?.();
      this.render();
      if (scroll) {
        const rect = this.host.getBoundingClientRect();
        if (rect.top < 0 || rect.top > innerHeight * .5) this.host.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'start'});
      }
      this.play();
    }
    render() {
      const step = this.steps[this.index];
      const total = this.steps.length;
      const meta = el('div', {className: 'step-meta'}, el('span', {}, 'الخطوة ', el('b', {textContent: nf.format(this.index + 1)}), ' من ' + nf.format(total)), el('span', {className: 'tag ' + (step.tagClass || ''), textContent: step.tag || 'مفهوم'}));
      const body = el('div', {className: 'step-body', innerHTML: step.body || ''});
      const card = el('div', {className: 'step-enter'}, meta, el('h2', {textContent: step.title}), body);
      if (step.insight) card.append(el('div', {className: 'insight'}, el('strong', {}, icon(ui.spark), 'فكرة مهمة'), el('div', {innerHTML: step.insight})));
      /* Short code stays on one line; a long command may wrap so a narrow card never overflows. */
      card.querySelectorAll('code').forEach(code => code.classList.toggle('long', code.textContent.length > 26));
      this.stepCard.replaceChildren(card);
      this.tabs.forEach((tab, i) => {
        if (i === this.index) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      });
      this.learnItems.forEach((item, i) => {
        item.className = i === this.index ? 'now' : this.visited.has(i) ? 'on' : '';
        item.querySelector('.dot').className = 'dot' + (this.visited.has(i) && i !== this.index ? ' done' : '') + (i === this.index ? ' here' : '');
      });
      this.learnCount.textContent = nf.format(this.visited.size) + '/' + nf.format(total);
      this.prevButton.disabled = this.index === 0;
      const last = this.index === total - 1;
      this.nextButton.replaceChildren(el('span', {textContent: last ? (this.nextHref ? this.nextLabel || 'الدرس التالي' : 'انتهى المختبر') : 'التالي'}), icon(ui.next));
      this.nextButton.disabled = last && !this.nextHref;
      /* Centre the current tab last, once the buttons beside the strip have their final width. */
      const tab = this.tabs[this.index];
      if (this.bar.classList.contains('inline')) {
        /* An inline bar must not pull the page to itself, so only its own strip scrolls. */
        const strip = tab.parentElement.getBoundingClientRect();
        const box = tab.getBoundingClientRect();
        tab.parentElement.scrollLeft += box.left - strip.left - (strip.width - box.width) / 2;
      } else tab.scrollIntoView?.({block: 'nearest', inline: 'center'});
    }
    async play() {
      const step = this.steps[this.index];
      const token = (this.playToken = (this.playToken || 0) + 1);
      this.actions.replaceChildren();
      const replay = el('button', {type: 'button', className: 'icon-btn'}, icon(ui.replay));
      replay.setAttribute('aria-label', 'أعد تشغيل الحركة');
      replay.title = 'أعد تشغيل الحركة';
      replay.addEventListener('click', () => this.play());
      this.actions.append(replay);
      const usesScene = this.scene && !['code', 'concepts', 'challenge'].includes(step.kind);
      if (this.sceneHost) this.sceneHost.hidden = !usesScene;
      this.runnerHost.hidden = usesScene;
      this.setCaption(step.caption || null);
      if (usesScene) {
        this.runner.clear();
        this.scene.applyInstant(this.index ? this.states[this.index - 1] : this.base);
        if (step.caption) this.setCaption(step.caption);
        await sleep(reduceMotion ? 0 : 250);
        for (const frame of this.framesOf(step)) {
          if (token !== this.playToken) return;
          await this.scene.set(frame.set || {}, frame.ms ?? 650);
          if (token !== this.playToken) return;
          if (frame.caption) this.setCaption(frame.caption);
          await sleep(reduceMotion ? 0 : frame.wait ?? 350);
        }
        for (const action of step.actions || []) {
          const button = el('button', {type: 'button', className: action.primary ? 'primary' : '', textContent: action.label});
          button.addEventListener('click', async () => {
            if (action.goto != null) return this.go(action.goto, false);
            for (const frame of action.frames || []) {
              await this.scene.set(frame.set || {}, frame.ms ?? 650);
              if (frame.caption) this.setCaption(frame.caption);
              await sleep(reduceMotion ? 0 : frame.wait ?? 250);
            }
            action.run?.(this.scene, this);
          });
          this.actions.append(button);
        }
        step.run?.(this.scene, this);
        return;
      }
      if (step.kind === 'concepts') {
        this.setCaption(step.terms?.length ? ['', step.highlight ? 'تتبّع كل عنصر وهو يضيء، واقرأ دوره في بطاقة الخطوة.' : 'هذه أهم العناصر التي سيستخدمها الدرس.'] : null);
        await this.runner.concepts(step.terms?.length ? step.terms : [lessonTerm()], step.highlight ? term => this.setCaption(['', '<code>' + term.replace(/</g, '&lt;') + '</code>']) : null);
      } else if (step.kind === 'code') {
        this.setCaption(['', step.session && !step.code ? 'يُكتب كل أمر ثم يظهر ناتجه كما سُجّل عند تشغيله.' : step.command || step.session ? 'يضيء كل سطر بترتيب قراءته، ثم يظهر أمر التشغيل والناتج كما في الدرس.' : 'يضيء كل سطر بترتيب قراءته.']);
        await this.runner.run(step);
      } else if (step.kind === 'challenge') {
        this.runner.clear();
        const reveal = el('button', {type: 'button', className: 'primary', textContent: 'اعرض الحل'});
        reveal.addEventListener('click', () => {
          reveal.remove();
          this.runner.run({code: step.code, language: step.language, file: step.file || 'solution.go', command: null});
        });
        this.actions.append(reveal);
        this.runner.root.append(el('div', {className: 'concepts'}, el('p', {className: 'lab-caption', textContent: 'اكتب حلك في محررك أولاً، ثم اضغط «اعرض الحل» لتقارن.'})));
      }
    }
    play_external() { this.play(); }
  }
  function merge(state, partial) {
    const next = {...state};
    for (const [id, change] of Object.entries(partial)) {
      if (id === 'caption') continue;
      next[id] = {...(next[id] || {kind: change.kind || 'text'}), ...change};
      delete next[id].pulse;
    }
    return next;
  }

  /* ---------------- Public API ---------------- */
  const GoLab = window.GoLab = {Scene, Runner, labs: {}, scenes: {}};
  GoLab.lesson = async ({main, lab, article, base, lessons, index, minutes, neighbours}) => {
    const url = main.dataset.lesson;
    for (const code of article.querySelectorAll('pre code')) code.dataset.raw ??= code.textContent;
    if (!document.body.dataset.track) await loadLabs(base);
    const custom = GoLab.labs[url];
    const generic = genericSteps(article);
    let steps = generic;
    let scene = null;
    if (custom) {
      scene = custom;
      steps = custom.steps.map(step => ({tag: 'مفهوم', ...step}));
      if (custom.withExamples !== false) steps = steps.concat(generic.filter(step => step.kind === 'code').slice(0, custom.examples ?? 2));
    }
    if (!steps.length) { lab.remove(); return; }
    const info = {small: 'الدرس ' + nf.format(index + 1) + ' من ' + nf.format(lessons.length) + ' · ' + nf.format(minutes) + ' دقائق', title: main.querySelector('h1').textContent};
    new Lab({host: lab, steps, scene, info, nextHref: neighbours.next ? base + neighbours.next.url : null, minutes});
  };
  /* Beginner projects: the page embeds its build stages as JSON. */
  GoLab.project = ({main, lab}) => {
    const data = document.getElementById('project-steps');
    let spec = null;
    try { spec = JSON.parse(data?.textContent || 'null'); } catch { spec = null; }
    if (!spec?.steps?.length) { lab.remove(); return; }
    const steps = spec.steps.map(step => ({kind: 'code', tagClass: 'code', language: 'go', file: 'main.go', ...step}));
    const info = {small: spec.small || '', title: main.querySelector('h1').textContent};
    new Lab({host: lab, steps, scene: null, info, nextHref: spec.next || null, nextLabel: 'المشروع التالي'});
  };
  /* Track pages: the first lab of a track, drawn from track-labs.js. */
  GoLab.track = async ({lab, base, onComplete}) => {
    await loadLabs(base);
    const spec = GoLab.labs[lab.dataset.trackLab];
    if (!spec) { lab.remove(); return; }
    const steps = spec.steps.map(step => ({tag: 'مفهوم', ...step}));
    new Lab({host: lab, steps, scene: spec, info: {small: 'المختبر الأول', title: spec.title}, nextHref: '#quiz', nextLabel: 'اختبر فهمك', barHost: lab.parentElement, onComplete});
  };
  GoLab.mountAll = async base => {
    await loadLabs(base);
    for (const host of document.querySelectorAll('[data-lab]')) {
      const spec = GoLab.scenes[host.dataset.lab];
      if (!spec) continue;
      const caption = host.querySelector('.hint') || el('p', {className: 'hint'});
      const sceneHost = el('div');
      host.prepend(sceneHost);
      if (!caption.parentNode && spec.hint !== false) host.append(caption);
      const scene = new Scene(spec, sceneHost, value => {
        caption.replaceChildren();
        if (Array.isArray(value)) caption.append(el('b', {textContent: value[0]}), ' ', el('span', {textContent: value[1]}));
      });
      scene.svg.setAttribute('aria-label', spec.label || '');
      spec.run?.(scene);
    }
  };
  let loading;
  function loadLabs(base) {
    loading ??= new Promise(resolve => {
      const script = el('script', {src: base + 'assets/' + ((document.body.dataset.track || 'go') === 'go' ? 'labs.js' : 'track-labs.js')});
      script.addEventListener('load', resolve);
      script.addEventListener('error', resolve);
      document.head.append(script);
    });
    return loading;
  }
})();
