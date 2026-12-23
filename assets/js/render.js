/* ==========================================================================
   Data binding — renders window.SITE_CONTENT into the static page.
   Loaded after assets/data/content.js and before main.js.
   The HTML in index.html doubles as a no-JavaScript fallback / first paint.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.SITE_CONTENT;
  if (!C || typeof C !== 'object') return;

  var doc = document;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var rich = function (value) { return esc(value).replace(/\r?\n/g, '<br>'); };
  var str = function (value) { return value == null ? '' : String(value); };
  var arr = function (value) { return Array.isArray(value) ? value : []; };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  var M = C.meta || {};
  var P = C.profile || {};
  var A = C.about || {};
  var S = C.skills || {};
  var E = C.experience || {};
  var K = C.contact || {};
  var projects = arr(C.projects);

  /* ---------- Meta ---------- */
  if (str(M.title).trim()) doc.title = str(M.title);
  function setMeta(attr, key, value) {
    if (value == null) return;
    var el = $('meta[' + attr + '="' + key + '"]');
    if (!el) {
      el = doc.createElement('meta');
      el.setAttribute(attr, key);
      doc.head.appendChild(el);
    }
    el.setAttribute('content', str(value));
  }
  setMeta('name', 'description', M.description);
  setMeta('name', 'author', M.author || P.name);
  setMeta('property', 'og:title', M.title);
  setMeta('property', 'og:description', M.description);
  var canonical = $('link[rel="canonical"]');
  if (canonical && str(M.siteUrl).trim()) canonical.setAttribute('href', str(M.siteUrl).trim());
  var ogUrl = $('meta[property="og:url"]');
  if (ogUrl && str(M.siteUrl).trim()) ogUrl.setAttribute('content', str(M.siteUrl).trim());

  /* ---------- Profile / hero ---------- */
  $$('.logo-name').forEach(function (el) { el.textContent = str(P.brand) || 'lin-yizhou'; });
  var host = str(P.host) || str(P.brand) || 'lin-yizhou';
  var name = str(P.name);
  var role = str(P.role);

  var eyebrowText = $('.hero-eyebrow .eyebrow-text');
  if (eyebrowText) eyebrowText.textContent = str(P.statusEn);
  var eyebrowSub = $('.hero-eyebrow .eyebrow-sub');
  if (eyebrowSub) eyebrowSub.textContent = [role, str(P.availability)].filter(Boolean).join(' · ');
  var heroHi = $('.hero-hi');
  if (heroHi) heroHi.textContent = str(P.greeting);
  var heroName = $('.hero-name');
  if (heroName) heroName.innerHTML = esc(name) + '<span class="hero-period" aria-hidden="true">.</span>';
  var roleMain = $('.role-main');
  if (roleMain) roleMain.textContent = role;
  var roleEn = $('.role-en');
  if (roleEn) roleEn.textContent = str(P.roleEn).trim() ? '/ ' + str(P.roleEn) : '';
  var tagline = $('.hero-tagline');
  if (tagline) {
    tagline.innerHTML = esc(P.taglinePrefix) + (str(P.taglineHighlight) ? '<strong>' + esc(P.taglineHighlight) + '</strong>' : '') + esc(P.taglineSuffix);
  }
  var heroDesc = $('.hero-desc');
  if (heroDesc) {
    heroDesc.innerHTML = esc(P.heroDesc1) + (str(P.heroDesc2).trim() ? '<br class="desktop-break">' + esc(P.heroDesc2) : '');
  }
  var statsEl = $('.hero-stats');
  if (statsEl) {
    statsEl.innerHTML = arr(P.stats).map(function (s) {
      return '<div class="stat"><dt class="stat-label">' + esc(s.label) + '</dt><dd class="stat-value">' + esc(s.value) +
        (str(s.suffix) ? '<span class="stat-suffix">' + esc(s.suffix) + '</span>' : '') + '</dd></div>';
    }).join('');
  }

  /* ---------- Hero terminal intro ---------- */
  var terminalTitle = $('.terminal .win-title');
  if (terminalTitle) terminalTitle.textContent = 'visitor@' + host + ': ~/resume';
  var sticker = $('.terminal-sticker');
  if (sticker) sticker.textContent = str(P.terminalSticker);
  var terminalInput = $('#terminalInput');
  if (terminalInput && str(P.terminalPlaceholder)) terminalInput.setAttribute('placeholder', str(P.terminalPlaceholder));
  $$('.terminal-prompt .tp-host').forEach(function (el) { el.textContent = host; });
  var terminalOutput = $('#terminalOutput');
  if (terminalOutput) {
    var welcome = arr(P.terminalWelcome);
    var html = '<p style="animation-delay:.08s"><span class="tp-user">visitor</span><span class="tp-at">@</span><span class="tp-host">' +
      esc(host) + '</span><span class="tp-path">:~$</span> <span class="tp-cmd typed-cmd">' + esc(P.terminalCommand) + '</span></p>';
    welcome.forEach(function (line, i) {
      var type = str(line && line.type) || 'plain';
      var text = rich(line && line.text);
      var body;
      if (type === 'ok') body = '<span class="term-ok">[ok]</span> <span class="term-muted">' + text + '</span>';
      else if (type === 'arrow') body = '<span class="term-arrow">→</span> ' + text;
      else if (type === 'highlight') body = '<span class="term-arrow">→</span> <span class="term-status">' + text + '</span>';
      else if (type === 'comment') body = '<span class="term-comment"># ' + text + '</span>';
      else body = text;
      var delay = (0.92 + i * 0.26).toFixed(2);
      html += '<p style="animation-delay:' + delay + 's">' + body + '</p>';
    });
    terminalOutput.innerHTML = html;
  }

  /* ---------- About ---------- */
  var aboutLead = $('.about-lead');
  if (aboutLead) {
    aboutLead.innerHTML = esc(A.leadGreeting) + '<strong>' + esc(name) + '</strong>。' + (str(A.leadLine).trim() ? '<br>' + esc(A.leadLine) : '');
  }
  if (aboutLead) {
    $$('.about-copy > p:not(.about-lead)').forEach(function (p) { p.remove(); });
    var htmlParagraphs = arr(A.paragraphs).map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');
    if (htmlParagraphs) aboutLead.insertAdjacentHTML('afterend', htmlParagraphs);
  }
  var principlesEl = $('.principles');
  if (principlesEl) {
    principlesEl.innerHTML = arr(A.principles).map(function (item, i) {
      return '<li><span class="principle-num" aria-hidden="true">' + pad2(i + 1) + '</span><div><h3>' + esc(item.title) + '</h3><p>' + rich(item.text) + '</p></div></li>';
    }).join('');
  }
  var code = $('.code-pre code');
  if (code) {
    var lines = [];
    lines.push('<span class="cl">{</span>');
    arr(A.facts).forEach(function (fact, fi) {
      var comma = fi === arr(A.facts).length - 1 ? '' : '<span class="tp">,</span>';
      var key = esc(JSON.stringify(str(fact.key)));
      var isList = Array.isArray(fact.value) || fact.type === 'list';
      if (isList) {
        var values = arr(fact.value);
        lines.push('<span class="cl">  <span class="tk">' + key + '</span><span class="tp">:</span> <span class="tp">[</span></span>');
        values.forEach(function (v, vi) {
          lines.push('<span class="cl">    <span class="ts">' + esc(JSON.stringify(str(v))) + '</span>' + (vi === values.length - 1 ? '' : '<span class="tp">,</span>') + '</span>');
        });
        lines.push('<span class="cl">  <span class="tp">]</span>' + comma + '</span>');
      } else {
        lines.push('<span class="cl">  <span class="tk">' + key + '</span><span class="tp">:</span> <span class="ts">' + esc(JSON.stringify(str(fact.value))) + '</span>' + comma + '</span>');
      }
    });
    lines.push('<span class="cl">}</span>');
    code.innerHTML = lines.join('');
    var footLocation = $('.code-foot span:last-child');
    if (footLocation) footLocation.textContent = 'Ln ' + lines.length + ', Col 2';
  }

  /* ---------- Skills ---------- */
  var skillsGrid = $('.skills-grid');
  if (skillsGrid) {
    skillsGrid.innerHTML = arr(S.categories).map(function (cat, ci) {
      var rows = arr(cat.items).map(function (item) {
        var level = Math.max(0, Math.min(100, Number(item.level) || 0));
        return '<li class="skill-row" style="--level: ' + level + '%">' +
          '<div class="skill-meta"><span class="skill-name">' + esc(item.name) + '</span><span class="skill-val">' + level + '%</span></div>' +
          '<div class="skill-meter" aria-hidden="true"><span class="skill-fill"></span></div></li>';
      }).join('');
      return '<article class="skill-card">' +
        '<p class="skill-kicker"><span>' + pad2(ci + 1) + '</span> // ' + esc(cat.kicker) + '</p>' +
        '<h3 class="skill-title">' + esc(cat.title) + '</h3>' +
        '<p class="skill-desc">' + esc(cat.desc) + '</p>' +
        '<ul class="skill-list">' + rows + '</ul></article>';
    }).join('');
  }
  var toolboxList = $('.toolbox-list');
  if (toolboxList) {
    toolboxList.innerHTML = arr(S.tools).map(function (tool) { return '<li>' + esc(tool) + '</li>'; }).join('');
  }

  /* ---------- Projects: preview illustrations ---------- */
  function dashVisual(p) {
    var gid = 'pulse-' + str(p.id).replace(/[^a-zA-Z0-9-]/g, '');
    return '<div class="project-visual project-visual--dash" aria-hidden="true"><div class="pv-window dash">' +
      '<div class="dash-head"><div class="dash-brand"><span class="dash-mark"><i></i><i></i><i></i></span>' + esc(p.title) + '</div>' +
      '<div class="dash-status"><span class="dash-live"><i></i>LIVE</span><span class="dash-clock">14:32:08</span></div></div>' +
      '<div class="dash-content"><div class="dash-kpis">' +
      '<div class="dash-kpi"><span class="kpi-label">今日请求</span><div class="kpi-main"><strong>128.4k</strong><small class="good">↑ 12.6%</small></div></div>' +
      '<div class="dash-kpi"><span class="kpi-label">平均延迟</span><div class="kpi-main"><strong>86ms</strong><small class="good">↓ 8.2%</small></div></div>' +
      '<div class="dash-kpi"><span class="kpi-label">服务可用性</span><div class="kpi-main"><strong>99.98%</strong><small class="warm">stable</small></div></div>' +
      '</div><div class="dash-chart"><div class="dash-chart-head"><span>实时吞吐量 <small>req/s</small></span><span class="dash-legend"><i class="lg lg-green"></i>今日<i class="lg lg-amber"></i>昨日</span></div>' +
      '<div class="dash-canvas"><svg viewBox="0 0 480 140" preserveAspectRatio="none" focusable="false"><defs>' +
      '<linearGradient id="' + gid + '-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6ee7a8" stop-opacity=".34"/><stop offset="100%" stop-color="#6ee7a8" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + gid + '-line" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stop-color="#34c988"/><stop offset="100%" stop-color="#b6f7d2"/></linearGradient></defs>' +
      '<g stroke="rgba(205,240,222,.075)" stroke-width="1"><line x1="0" y1="24" x2="480" y2="24"/><line x1="0" y1="52" x2="480" y2="52"/><line x1="0" y1="80" x2="480" y2="80"/><line x1="0" y1="108" x2="480" y2="108"/></g>' +
      '<path d="M0 118 C20 112 34 92 58 96 C82 100 92 74 116 80 C140 86 150 56 174 64 C198 72 208 88 230 76 C252 64 262 38 286 46 C310 54 322 68 346 56 C370 44 378 24 402 32 C426 40 442 20 462 16 L480 12 L480 140 L0 140 Z" fill="url(#' + gid + '-area)"/>' +
      '<path d="M0 124 C30 122 48 110 76 114 C104 118 118 104 146 108 C174 112 190 96 218 100 C246 104 262 86 290 90 C318 94 338 82 366 78 C394 74 416 60 444 56 L480 50" fill="none" stroke="#ffc46b" stroke-opacity=".52" stroke-width="1.6" stroke-dasharray="3 6" vector-effect="non-scaling-stroke"/>' +
      '<path d="M0 118 C20 112 34 92 58 96 C82 100 92 74 116 80 C140 86 150 56 174 64 C198 72 208 88 230 76 C252 64 262 38 286 46 C310 54 322 68 346 56 C370 44 378 24 402 32 C426 40 442 20 462 16 L480 12" fill="none" stroke="url(#' + gid + '-line)" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="462" cy="16" r="4" fill="#d6fbe5" stroke="#6ee7a8" stroke-opacity=".35" stroke-width="6" vector-effect="non-scaling-stroke"/></svg></div></div></div></div></div>';
  }

  function codeIdent(title) {
    var raw = str(title).replace(/[^a-zA-Z0-9_]/g, '');
    if (!raw) raw = 'Project';
    if (/^[0-9]/.test(raw)) raw = 'P' + raw;
    return raw;
  }

  function editorVisual(p) {
    var ident = codeIdent(p.title);
    var collabName = (str(P.alias).trim().split(/\s+/)[0] || 'You').replace(/[^a-zA-Z0-9_\u4e00-\u9fa5-]/g, '');
    return '<div class="project-visual project-visual--editor" aria-hidden="true"><div class="pv-window editor">' +
      '<div class="editor-bar"><div class="editor-tabs"><span class="editor-tab is-active">README.md</span><span class="editor-tab">Preview</span></div><span class="editor-sync"><i></i>Synced</span></div>' +
      '<div class="editor-panes"><div class="editor-source">' +
      '<div class="ed-line"><span class="ln">1</span><span class="md-h1"># ' + esc(p.title) + '</span></div>' +
      '<div class="ed-line"><span class="ln">2</span>&nbsp;</div>' +
      '<div class="ed-line"><span class="ln">3</span><span class="md-quote">&gt; 让写作回归纯粹。</span></div>' +
      '<div class="ed-line"><span class="ln">4</span>&nbsp;</div>' +
      '<div class="ed-line"><span class="ln">5</span><span class="md-marker">- </span><span class="md-strong">**本地优先**</span>，离线可用</div>' +
      '<div class="ed-line"><span class="ln">6</span><span class="md-marker">- </span><span class="md-strong">**实时协作**</span>，丝滑同步</div>' +
      '<div class="ed-line"><span class="ln">7</span><span class="md-marker">- </span><span class="md-strong">**插件系统**</span>，自由扩展</div>' +
      '<div class="ed-line"><span class="ln">8</span>&nbsp;</div>' +
      '<div class="ed-line"><span class="ln">9</span><span class="md-fence">```ts</span></div>' +
      '<div class="ed-line"><span class="ln">10</span><span class="md-kw">const</span> flow = <span class="md-kw">new</span> <span class="md-fn">' + esc(ident) + '</span>()</div>' +
      '<div class="ed-line"><span class="ln">11</span><span class="md-fence">```</span></div></div>' +
      '<div class="editor-preview"><span class="live-tag"><i></i>PREVIEW</span><h4>' + esc(p.title) + '</h4><p class="preview-quote">让写作回归纯粹。</p>' +
      '<ul class="preview-list"><li><i></i>本地优先，离线可用</li><li><i></i>实时协作，丝滑同步</li><li><i></i>插件系统，自由扩展</li></ul>' +
      '<div class="preview-code"><span class="c-kw">const</span> flow = <span class="c-kw">new</span> <span class="c-fn">' + esc(ident) + '</span>()</div>' +
      '<span class="collab-cursor collab-cursor--one"><i></i>' + esc(collabName) + '</span><span class="collab-cursor collab-cursor--two"><i></i>Mia</span></div></div></div></div>';
  }

  function tripVisual(p) {
    return '<div class="project-visual project-visual--trip" aria-hidden="true"><div class="pv-window trip">' +
      '<div class="trip-bar"><div class="trip-brand"><span class="trip-logo"></span>' + esc(p.title) + '</div><div class="trip-people"><span class="av av-1">舟</span><span class="av av-2">M</span><span class="av av-3">K</span><span class="av av-4">+2</span><span class="trip-saved"><i></i>已同步</span></div></div>' +
      '<div class="trip-main"><div class="trip-side"><p class="trip-overline">TOKYO · 5 DAYS · 4 TRAVELERS</p><h4 class="trip-title">东京 · 秋日漫游</h4><div class="trip-tabs"><span>Day 1</span><span class="is-active">Day 2</span><span>Day 3</span></div>' +
      '<ul class="trip-list"><li><span class="trip-time">09:30</span><span class="trip-num">1</span><div><strong>浅草寺</strong><small>雷门 · 仲见世通</small></div></li><li><span class="trip-time">12:10</span><span class="trip-num trip-num--2">2</span><div><strong>筑地市场</strong><small>午餐 · 海鲜丼</small></div></li><li><span class="trip-time">15:00</span><span class="trip-num trip-num--3">3</span><div><strong>teamLab Planets</strong><small>丰洲 · 已预约入场</small></div></li></ul></div>' +
      '<div class="trip-map"><svg viewBox="0 0 300 280" preserveAspectRatio="xMidYMid slice" focusable="false"><rect width="300" height="280" fill="#0b1714"/><g fill="rgba(110,231,168,.055)" stroke="rgba(110,231,168,.09)" stroke-width="1"><path d="M16 30 L94 18 L106 64 L34 78 Z"/><path d="M196 154 L262 136 L282 188 L216 206 Z"/><path d="M42 240 L98 230 L106 266 L52 274 Z"/><path d="M150 18 L190 12 L202 52 L162 60 Z"/></g><g fill="none" stroke="rgba(214,240,225,.085)" stroke-width="5" stroke-linecap="round"><path d="M-10 118 C70 100 150 124 310 78"/><path d="M102 -10 C118 70 152 160 230 290"/><path d="M-10 228 C90 206 180 222 310 186"/><path d="M232 -10 C222 50 244 90 300 130"/></g><path d="M-20 250 C50 215 105 262 165 238 S252 182 320 198" fill="none" stroke="rgba(80,180,215,.14)" stroke-width="32" stroke-linecap="round"/><path d="M-20 250 C50 215 105 262 165 238 S252 182 320 198" fill="none" stroke="rgba(130,215,235,.08)" stroke-width="16" stroke-linecap="round"/><path d="M88 196 C110 180 122 164 136 146 S166 116 180 104 S192 90 198 86" fill="none" stroke="rgba(255,196,107,.24)" stroke-width="2" stroke-linecap="round"/><path class="route-dash" d="M88 196 C110 180 122 164 136 146 S166 116 180 104 S192 90 198 86" fill="none" stroke="#ffc46b" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 10"/><g class="map-pin"><circle cx="88" cy="196" r="17" fill="none" stroke="rgba(110,231,168,.28)" stroke-width="1"/><circle cx="88" cy="196" r="11" fill="#102a1f" stroke="#6ee7a8" stroke-width="1.5"/><text x="88" y="199.5" text-anchor="middle" fill="#eafff2" font-size="9.5" font-weight="700">1</text></g><g class="map-pin"><circle cx="136" cy="146" r="11" fill="#0f2730" stroke="#67d9f0" stroke-width="1.5"/><text x="136" y="149.5" text-anchor="middle" fill="#eafcff" font-size="9.5" font-weight="700">2</text></g><g class="map-pin"><circle cx="198" cy="86" r="11" fill="#2e2715" stroke="#ffc46b" stroke-width="1.5"/><text x="198" y="89.5" text-anchor="middle" fill="#fff7e6" font-size="9.5" font-weight="700">3</text></g><g class="map-label"><rect x="64" y="214" width="48" height="19" rx="9.5"/><text x="88" y="227" text-anchor="middle">浅草寺</text></g><g class="map-label"><rect x="108" y="162" width="56" height="19" rx="9.5"/><text x="136" y="175" text-anchor="middle">筑地市场</text></g><g class="map-label"><rect x="170" y="53" width="56" height="19" rx="9.5"/><text x="198" y="66" text-anchor="middle">teamLab</text></g></svg><div class="map-controls"><span>+</span><span>−</span></div></div></div></div></div>';
  }

  function terminalVisual(p) {
    var tags = arr(p.tags).filter(function (t) { return str(t).trim(); }).slice(0, 6).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    return '<div class="project-visual project-visual--terminal" aria-hidden="true"><div class="pv-window term-art">' +
      '<div class="term-art-bar"><span class="term-art-dots"><i></i><i></i><i></i></span><span class="term-art-file">' + esc(p.id) + '.app — zsh</span><span class="term-art-sig">127.0.0.1</span></div>' +
      '<div class="term-art-body"><p class="term-art-cmd"><span class="ta-arrow">$</span> <span class="ta-dir">~/projects/' + esc(p.id) + '</span> <span class="ta-run">./launch --preview</span></p>' +
      '<p class="term-art-title">' + esc(p.title) + '</p><p class="term-art-sub">' + esc(p.subtitle) + '</p>' +
      (tags ? '<div class="term-art-tags">' + tags + '</div>' : '') +
      '<div class="term-art-meter"><span></span></div><p class="term-art-ok"><span>[ok]</span> compiled successfully <em>in 1.2s</em></p></div></div></div>';
  }

  function projectVisual(p) {
    if (p.visual === 'dash') return dashVisual(p);
    if (p.visual === 'editor') return editorVisual(p);
    if (p.visual === 'trip') return tripVisual(p);
    return terminalVisual(p);
  }

  function caseData(p) {
    var c = p.case || {};
    var contributions = arr(c.contributions).filter(function (x) { return str(x.title).trim() || str(x.text).trim(); });
    var facts = arr(c.facts).filter(function (x) { return str(x.label).trim() || str(x.value).trim(); });
    var results = arr(c.results).filter(function (x) { return str(x.value).trim() || str(x.label).trim(); });
    var has = Boolean(str(c.lead).trim() || str(c.challenge).trim() || contributions.length || results.length || facts.length);
    return { raw: c, contributions: contributions, facts: facts, results: results, has: has };
  }

  function dialogHtml(p, index) {
    var c = p.case || {};
    var cd = caseData(p);
    if (!cd.has) return '';
    var pid = str(p.id);
    var tags = arr(c.tags).filter(function (t) { return str(t).trim(); });
    if (!tags.length) tags = arr(p.tags).filter(function (t) { return str(t).trim(); });
    var factsHtml = cd.facts.length ? '<dl class="case-facts">' + cd.facts.map(function (f) {
      return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
    }).join('') + '</dl>' : '';
    var tagsHtml = tags.length ? '<ul class="tag-list" aria-label="技术栈">' + tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '';
    var challengeHtml = str(c.challenge).trim() ? '<section class="case-block"><h3><span class="h-prompt">$</span> cat challenge.md</h3><p>' + rich(c.challenge) + '</p></section>' : '';
    var contribHtml = cd.contributions.length ? '<section class="case-block"><h3><span class="h-prompt">$</span> cat contribution.md</h3><ul class="case-list">' + cd.contributions.map(function (x) {
      var t = str(x.title).trim();
      return '<li>' + (t ? '<strong>' + esc(t) + '</strong>：' : '') + rich(x.text) + '</li>';
    }).join('') + '</ul></section>' : '';
    var resultsHtml = cd.results.length ? '<section class="case-block"><h3><span class="h-prompt">$</span> cat results.log</h3><div class="case-metrics">' + cd.results.map(function (r) {
      return '<div><strong>' + esc(r.value) + '</strong><span>' + esc(r.label) + (str(r.note).trim() ? '<br>' + esc(r.note) : '') + '</span></div>';
    }).join('') + '</div></section>' : '';
    var leadHtml = str(c.lead).trim() ? '<p class="case-lead">' + rich(c.lead) + '</p>' : '';
    var closeSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    return '<dialog class="case-dialog" id="case-' + esc(pid) + '" aria-labelledby="caseTitle-' + esc(pid) + '"><div class="dialog-inner">' +
      '<button class="dialog-close" type="button" data-dialog-close aria-label="关闭案例详情">' + closeSvg + '</button>' +
      '<header class="case-header"><p class="case-kicker"><span>CASE STUDY</span> / ' + pad2(index + 1) + '</p><h2 id="caseTitle-' + esc(pid) + '">' + esc(p.title) + '<span>' + esc(p.subtitle) + '</span></h2>' +
      leadHtml + factsHtml + tagsHtml + '</header>' +
      '<div class="case-body">' + challengeHtml + contribHtml + resultsHtml + '</div>' +
      '<footer class="case-footer"><span class="case-end" aria-hidden="true">— end of case study —</span><button class="btn btn-outline btn-sm" type="button" data-dialog-close>关闭 <span class="key-hint" aria-hidden="true">ESC</span></button></footer>' +
      '</div></dialog>';
  }

  var projectsGrid = $('.projects-grid');
  if (projectsGrid) {
    projectsGrid.innerHTML = projects.map(function (p, i) {
      var layout = ['featured', 'compact', 'wide'].indexOf(p.layout) >= 0 ? p.layout : 'compact';
      var pid = str(p.id);
      var cd = caseData(p);
      var results = arr(p.results).map(function (r) {
        return '<li><strong>' + esc(r.value) + '</strong><span>' + esc(r.label) + '</span></li>';
      }).join('');
      var tags = arr(p.tags).filter(function (t) { return str(t).trim(); }).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      var top = [pad2(i + 1), str(p.flag).trim()].filter(Boolean).join(' · ');
      return '<article class="project-card project-card--' + layout + ' reveal" style="--d:' + Math.min(i * 90, 270) + 'ms">' +
        projectVisual(p) +
        '<div class="project-body"><div class="project-topline"><span class="project-idx">' + esc(top) + '</span><span class="project-year">' + esc(p.year) + '</span></div>' +
        '<h3 class="project-title">' + esc(p.title) + '</h3><p class="project-subtitle">' + esc(p.subtitle) + '</p>' +
        '<p class="project-desc">' + rich(p.desc) + '</p>' +
        (results ? '<ul class="project-results" aria-label="项目成果">' + results + '</ul>' : '') +
        (tags ? '<ul class="tag-list" aria-label="技术栈">' + tags + '</ul>' : '') +
        '<div class="project-foot">' +
        (cd.has ? '<button class="case-link" type="button" data-case="' + esc(pid) + '" aria-haspopup="dialog">查看案例研究<span class="case-arrow" aria-hidden="true">→</span></button>' : '') +
        (str(p.role).trim() ? '<span class="project-role">' + esc(p.role) + '</span>' : '') +
        '</div></div></article>';
    }).join('');
  }

  var oldDialogs = $$('.case-dialog');
  oldDialogs.forEach(function (d) { d.remove(); });
  var dialogsHtml = projects.map(dialogHtml).join('');
  if (dialogsHtml) {
    var toastEl = $('#toast');
    if (toastEl) toastEl.insertAdjacentHTML('beforebegin', dialogsHtml);
    else doc.body.insertAdjacentHTML('beforeend', dialogsHtml);
  }

  /* ---------- Experience ---------- */
  var logTitle = $('.log-window .win-title');
  if (logTitle) logTitle.textContent = host + '@career: ~/experience — git log --graph --decorate';
  var gitLog = $('.git-log');
  if (gitLog) {
    gitLog.innerHTML = arr(E.commits).map(function (c) {
      var bullets = arr(c.bullets).filter(function (b) { return str(b).trim(); });
      return '<li class="commit' + (c.head ? ' commit--current' : '') + '"><span class="commit-node" aria-hidden="true"></span>' +
        '<div class="commit-meta"><span class="commit-hash">commit ' + esc(c.hash) + '</span>' +
        (str(c.ref).trim() ? '<span class="commit-ref' + (c.head ? ' commit-ref--head' : '') + '">' + esc(c.ref) + '</span>' : '') +
        '<span class="commit-date">' + esc(c.date) + '</span></div>' +
        '<h3 class="commit-title">' + (str(c.tag).trim() ? '<span class="commit-tag">' + esc(c.tag) + '</span> ' : '') + esc(c.title) +
        (str(c.org).trim() ? ' <span class="commit-org">' + esc(c.org) + '</span>' : '') + '</h3>' +
        (bullets.length ? '<ul class="commit-list">' + bullets.map(function (b) { return '<li>' + rich(b) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('');
  }
  var logSummary = $('.log-summary');
  if (logSummary) logSummary.innerHTML = '<span class="log-plus" aria-hidden="true">+</span> ' + esc(E.summary) + '<span class="log-caret" aria-hidden="true">▌</span>';

  /* ---------- Contact ---------- */
  var kicker = $('.contact-kicker');
  if (kicker) {
    kicker.innerHTML = '<span class="status-dot" aria-hidden="true"></span><span>' + esc(K.kickerEn) + '</span><span class="eyebrow-sep" aria-hidden="true">/</span><span class="contact-kicker-sub">' + esc(K.kickerSub) + '</span>';
  }
  var heading = $('.contact-heading');
  if (heading) heading.innerHTML = esc(K.headingLine1) + '<br><span>' + esc(K.headingHighlight) + '</span>';
  var contactDesc = $('.contact-desc');
  if (contactDesc) contactDesc.innerHTML = rich(K.desc);
  var email = str(K.email).trim();
  var mailto = 'mailto:' + email + (str(K.emailSubject).trim() ? '?subject=' + encodeURIComponent(str(K.emailSubject).trim()) : '');
  var mailBtn = $('.contact-actions .btn-primary');
  if (mailBtn) mailBtn.setAttribute('href', mailto);
  var copyBtn = $('.contact-actions .js-copy');
  if (copyBtn) { copyBtn.dataset.copy = email; copyBtn.dataset.label = '邮箱'; }
  var channelsEl = $('.contact-channels');
  if (channelsEl) {
    var channelItems = arr(K.channels).map(function (ch) {
      var key = esc(ch.key);
      if (ch.copy) {
        return '<li><span class="channel-key">' + key + '</span><span class="channel-val">' + esc(ch.value) + '</span>' +
          '<button class="copy-inline js-copy" type="button" data-copy="' + esc(ch.value) + '" data-label="' + esc(ch.copyLabel || ch.key || '内容') + '" aria-label="复制' + esc(ch.copyLabel || ch.key || '内容') + '">[复制]</button></li>';
      }
      var href = str(ch.href).trim();
      var ext = ch.external || /^https?:\/\//i.test(href);
      return '<li><span class="channel-key">' + key + '</span><a class="channel-link" href="' + esc(href || '#') + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(ch.value) + (ext ? '<span aria-hidden="true"> ↗</span>' : '') + '</a></li>';
    }).join('');
    channelItems += '<li><span class="channel-key">email</span><a class="channel-link" href="' + esc(mailto) + '">' + esc(email) + '</a></li>';
    channelsEl.innerHTML = channelItems;
  }
  var pingWin = $('.ping-window');
  if (pingWin) {
    var pingTitle = $('.win-title', pingWin);
    if (pingTitle) pingTitle.textContent = 'recruiter@' + host + ': ~/hire-me';
    $$('.tp-host', pingWin).forEach(function (el) { el.textContent = host; });
    var pingCommand = $('.ping-command', pingWin);
    if (pingCommand) pingCommand.innerHTML = '<span class="tp-path">$</span> ./hire_me.sh --role <span class="term-status">"' + esc(role) + '"</span>';
    var pingRows = $('.ping-rows', pingWin);
    if (pingRows) pingRows.innerHTML = arr(K.matchRows).map(function (r) {
      return '<p class="ping-row"><span class="ping-key"><span class="ping-ok">[✓]</span> ' + esc(r.label) + '</span><span class="ping-dots" aria-hidden="true"></span><span class="ping-val">' + esc(r.value) + '</span></p>';
    }).join('');
    var pingNext = $('.ping-next', pingWin);
    if (pingNext) pingNext.innerHTML = '<span class="term-arrow">→</span> ' + esc(K.nextBefore) + '<a href="' + esc(mailto) + '">' + esc(K.nextLinkText) + '</a>' + esc(K.nextAfter);
  }

  /* ---------- Footer ---------- */
  var footerCopy = $('.footer-copy');
  if (footerCopy) footerCopy.innerHTML = '© <span id="year">' + new Date().getFullYear() + '</span> ' + esc(name) + ' · ' + esc(M.footerText);
  var footerDemo = $('.footer-demo');
  if (footerDemo) {
    if (str(M.demoNotice).trim()) {
      footerDemo.hidden = false;
      footerDemo.innerHTML = '<span aria-hidden="true">// </span>' + esc(M.demoNotice);
    } else {
      footerDemo.hidden = true;
      footerDemo.textContent = '';
    }
  }
})();
