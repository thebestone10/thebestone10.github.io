/* ==========================================================================
   ~/admin — visual content manager for the resume site
   Pure vanilla JS + GitHub REST API (Contents). No backend, no dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var attr = esc;
  var clone = function (obj) { return JSON.parse(JSON.stringify(obj)); };
  var str = function (v) { return v == null ? '' : String(v); };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };
  var TODAY = new Date();

  var API = 'https://api.github.com';
  var TOKEN_KEY = 'resume_admin_token_v1';
  var CONFIG_KEY = 'resume_admin_config_v1';
  var DEFAULTS = { repo: 'thebestone10/thebestone10.github.io', branch: 'main', path: 'assets/data/content.js' };

  var state = {
    token: null,
    repo: DEFAULTS.repo,
    branch: DEFAULTS.branch,
    path: DEFAULTS.path,
    sha: null,
    data: null,
    offline: false,
    dirty: false,
    busy: false,
    saveError: false,
    active: 'basic',
    lastCommit: null
  };

  /* ---------- DOM references ---------- */
  var loginView = $('#loginView');
  var editorView = $('#editorView');
  var editActions = $('#editActions');
  var loginForm = $('#loginForm');
  var loginRepo = $('#loginRepo');
  var loginBranch = $('#loginBranch');
  var loginPath = $('#loginPath');
  var loginToken = $('#loginToken');
  var loginRemember = $('#loginRemember');
  var loginError = $('#loginError');
  var btnConnect = $('#btnConnect');
  var btnConnectText = $('#btnConnectText');
  var btnOffline = $('#btnOffline');
  var statusWrap = $('#repoStatus');
  var statusText = $('#statusText');
  var dirtyPill = $('#dirtyPill');
  var commitInput = $('#commitMessage');
  var btnSave = $('#btnSave');
  var btnReload = $('#btnReload');
  var btnLogout = $('#btnLogout');
  var btnExport = $('#btnExport');
  var btnImportTrigger = $('#btnImportTrigger');
  var importFile = $('#importFile');
  var formRoot = $('#formRoot');
  var saveBanner = $('#saveBanner');
  var sideRepo = $('#sideRepo');
  var sectionNav = $('#sectionNav');
  var adminToast = $('#adminToast');
  var editorLoading = $('#editorLoading');
  var toastTimer = null;

  /* ---------- Storage ---------- */
  function storageGet(store, key) { try { return window[store].getItem(key); } catch (e) { return null; } }
  function storageSet(store, key, value) { try { window[store].setItem(key, value); } catch (e) { /* private mode */ } }
  function storageRemove(store, key) { try { window[store].removeItem(key); } catch (e) { /* ignore */ } }
  function readToken() { return storageGet('sessionStorage', TOKEN_KEY) || storageGet('localStorage', TOKEN_KEY) || ''; }
  function writeToken(token, remember) {
    storageRemove('sessionStorage', TOKEN_KEY);
    storageRemove('localStorage', TOKEN_KEY);
    if (!token) return;
    if (remember) storageSet('localStorage', TOKEN_KEY, token);
    else storageSet('sessionStorage', TOKEN_KEY, token);
  }
  function clearStoredToken() { writeToken('', false); }
  function saveConfig() {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify({ repo: state.repo, branch: state.branch, path: state.path, remember: !!loginRemember.checked }));
    } catch (e) { /* ignore */ }
  }

  /* ---------- UI feedback ---------- */
  function toast(message, type, duration) {
    if (!adminToast) return;
    adminToast.textContent = message;
    adminToast.dataset.type = type || 'ok';
    adminToast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { adminToast.classList.remove('is-visible'); }, duration || 2600);
  }
  function setBanner(type, html) {
    if (!saveBanner) return;
    if (!html) { saveBanner.hidden = true; saveBanner.innerHTML = ''; return; }
    saveBanner.hidden = false;
    saveBanner.dataset.type = type || 'info';
    saveBanner.innerHTML = html;
  }
  function setLoginError(message) {
    if (!loginError) return;
    if (!message) { loginError.hidden = true; loginError.textContent = ''; return; }
    loginError.hidden = false;
    loginError.textContent = message;
  }
  function setStatus(text, mode) {
    statusText.textContent = text;
    statusWrap.classList.toggle('is-offline', mode === 'offline');
    statusWrap.classList.toggle('is-error', mode === 'error');
  }

  function updateUI() {
    var hasData = Boolean(state.data);
    if (editActions) editActions.hidden = !hasData;
    if (!hasData) { setStatus('等待连接 GitHub', 'idle'); return; }

    if (state.offline) {
      setStatus('离线模式 · 仅编辑本地草稿', 'offline');
      dirtyPill.dataset.state = 'dirty';
      dirtyPill.textContent = '离线草稿 · 不会上传';
      btnSave.hidden = true;
      btnReload.hidden = true;
      commitInput.hidden = true;
      btnLogout.textContent = '退出离线';
    } else {
      setStatus(state.repo + ' · ' + state.branch, 'ok');
      btnSave.hidden = false;
      btnReload.hidden = false;
      commitInput.hidden = false;
      btnLogout.textContent = '断开';
      if (state.busy) {
        dirtyPill.dataset.state = 'saving';
        dirtyPill.textContent = '正在提交…';
      } else if (state.saveError) {
        dirtyPill.dataset.state = 'error';
        dirtyPill.textContent = '保存失败 · 草稿已保留';
      } else if (state.dirty) {
        dirtyPill.dataset.state = 'dirty';
        dirtyPill.textContent = '有未保存的更改';
      } else {
        dirtyPill.dataset.state = 'clean';
        dirtyPill.textContent = '已同步';
      }
      btnSave.disabled = !state.dirty || state.busy;
      btnSave.textContent = state.busy ? '保存中…' : '保存并发布';
      btnReload.disabled = state.busy;
      btnLogout.disabled = state.busy;
      commitInput.disabled = state.busy;
    }
    if (editorLoading) editorLoading.hidden = true;
    if (sideRepo) sideRepo.innerHTML = state.offline ? '本地草稿 · 未连接仓库' : esc(state.repo) + '<br>' + esc(state.branch) + ' · ' + esc(state.path);
  }

  function markDirty() {
    if (!state.data) return;
    state.dirty = true;
    state.saveError = false;
    if (!state.offline) setBanner('', '');
    updateUI();
  }

  /* ---------- GitHub Contents API ---------- */
  function encodePath(path) {
    return String(path).split('/').filter(Boolean).map(encodeURIComponent).join('/');
  }
  function toBase64(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }
  function fromBase64(base64) {
    var clean = String(base64 || '').replace(/\s+/g, '');
    var binary = atob(clean);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }
  function serializeContentFile(data) {
    return '/*\n * 网站内容数据源（示例内容，可在 /admin.html 可视化编辑后保存，也可直接改本文件）。\n * 注意：window.SITE_CONTENT = { ... }; 的格式由后台读写，请保留这一层包装。\n */\nwindow.SITE_CONTENT = ' + JSON.stringify(data, null, 2) + ';\n';
  }
  function parseContentFile(text) {
    var marker = 'window.SITE_CONTENT';
    // Use the last occurrence: the explanatory header comment also mentions
    // the marker, while the real assignment comes after it.
    var pos = text.lastIndexOf(marker);
    if (pos < 0) throw new Error('内容文件格式不符合预期：找不到 window.SITE_CONTENT。');
    var eq = text.indexOf('=', pos);
    if (eq < 0) throw new Error('内容文件格式不符合预期：缺少赋值符号。');
    var raw = text.slice(eq + 1).trim();
    if (raw.charAt(raw.length - 1) === ';') raw = raw.slice(0, -1).trim();
    try { return JSON.parse(raw); } catch (e) { throw new Error('内容文件不是合法的 JSON：' + e.message); }
  }

  function friendlyError(error) {
    var status = error && error.status;
    var raw = (error && error.message) || '未知错误';
    if (status === 401) return '令牌无效或已过期（HTTP 401）。请重新生成令牌后再连接。';
    if (status === 403) return '令牌权限不足，或当前令牌无权访问该仓库（HTTP 403）。请确认已选中该仓库并授予 Contents: Read and write。原始信息：' + raw;
    if (status === 404) return '找不到仓库、分支或内容文件（HTTP 404）。请检查仓库名、分支和文件路径，并确认令牌已授权访问该仓库。';
    if (status === 409) return 'GitHub 上的内容已有更新（HTTP 409）。请先点击「重新加载」获取最新版本，再重新应用你的修改。';
    if (status === 422) return 'GitHub 无法处理这次提交（HTTP 422）。原始信息：' + raw;
    return raw;
  }

  async function githubRequest(method, apiPath, body) {
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + state.token,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (body) headers['Content-Type'] = 'application/json';
    var response;
    try {
      response = await fetch(API + apiPath, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    } catch (networkError) {
      var err = new Error('网络请求失败：无法连接 api.github.com。请检查网络或代理后重试。');
      err.status = 0;
      throw err;
    }
    var text = await response.text();
    var payload = null;
    try { payload = text ? JSON.parse(text) : null; } catch (e) { payload = null; }
    if (!response.ok) {
      var apiErr = new Error((payload && payload.message) || ('GitHub API 返回 HTTP ' + response.status));
      apiErr.status = response.status;
      throw apiErr;
    }
    return payload;
  }
  function contentsApiPath() {
    return '/repos/' + state.repo + '/contents/' + encodePath(state.path);
  }

  async function fetchContent() {
    var file = await githubRequest('GET', contentsApiPath() + '?ref=' + encodeURIComponent(state.branch));
    if (!file || typeof file.content !== 'string') {
      if (file && file.type === 'file' && typeof file.download_url === 'string') {
        // Files larger than 1 MB omit inline content — not expected here.
        throw new Error('内容文件较大，无法直接读取。请确认路径指向 assets/data/content.js。');
      }
      throw new Error('读取到的不是普通文件，请检查内容文件路径。');
    }
    var text = fromBase64(file.content);
    var data = parseContentFile(text);
    validateShape(data);
    return { data: data, sha: file.sha };
  }

  /* ---------- Content validation ---------- */
  function validateShape(data) {
    if (!data || typeof data !== 'object') throw new Error('内容数据为空或格式不正确。');
    var missing = [];
    if (!data.meta || typeof data.meta !== 'object') missing.push('meta');
    if (!data.profile || typeof data.profile !== 'object') missing.push('profile');
    if (!data.about || typeof data.about !== 'object') missing.push('about');
    if (!data.skills || typeof data.skills !== 'object') missing.push('skills');
    if (!Array.isArray(data.projects)) missing.push('projects');
    if (!data.experience || typeof data.experience !== 'object') missing.push('experience');
    if (!data.contact || typeof data.contact !== 'object') missing.push('contact');
    if (missing.length) throw new Error('内容文件缺少必要的数据结构：' + missing.join('、') + '。');
  }
  function validateContent(data) {
    var errors = [];
    if (!data || typeof data !== 'object') return ['内容数据格式错误。'];
    if (!data.meta || !str(data.meta.title).trim()) errors.push('浏览器标题（meta.title）不能为空。');
    if (!data.profile || !str(data.profile.name).trim()) errors.push('展示名称 / 姓名（profile.name）不能为空。');
    if (!Array.isArray(data.projects)) errors.push('projects 必须是数组，请点击「重新加载」。');
    else {
      var seen = Object.create(null);
      data.projects.forEach(function (p, i) {
        var id = str(p.id).trim();
        var n = i + 1;
        if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) errors.push('第 ' + n + ' 个项目的 ID「' + id + '」不合法：只能使用小写字母、数字和连字符，且以字母或数字开头。');
        else if (seen[id]) errors.push('项目 ID「' + id + '」重复了，请保证每个项目 ID 唯一。');
        else seen[id] = true;
        if (!str(p.title).trim()) errors.push('第 ' + n + ' 个项目缺少项目名称。');
      });
    }
    if (data.contact && !str(data.contact.email).trim()) errors.push('联系邮箱（contact.email）不能为空。');
    if (data.skills && !Array.isArray(data.skills.categories)) errors.push('技能分类数据异常，请点击「重新加载」。');
    if (data.experience && !Array.isArray(data.experience.commits)) errors.push('经历数据异常，请点击「重新加载」。');
    return errors;
  }

  /* ---------- Connect / offline / logout ---------- */
  async function connect() {
    if (state.busy) return;
    var repo = loginRepo.value.trim();
    var branch = loginBranch.value.trim();
    var path = loginPath.value.trim().replace(/^\/+/, '');
    var token = loginToken.value.trim();
    setLoginError('');
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) { setLoginError('仓库格式应为「所有者/仓库名」，例如 thebestone10/thebestone10.github.io。'); loginRepo.focus(); return; }
    if (!branch) { setLoginError('请填写分支名称，通常为 main。'); loginBranch.focus(); return; }
    if (!path) { setLoginError('请填写内容文件路径，例如 assets/data/content.js。'); loginPath.focus(); return; }
    if (!token) { setLoginError('请粘贴你的 GitHub 访问令牌（Fine-grained personal access token）。'); loginToken.focus(); return; }

    state.busy = true;
    state.token = token;
    state.repo = repo;
    state.branch = branch;
    state.path = path;
    state.offline = false;
    btnConnect.classList.add('is-loading');
    btnConnectText.textContent = '正在连接 GitHub…';
    try {
      var loaded = await fetchContent();
      state.data = clone(loaded.data);
      state.sha = loaded.sha;
      state.offline = false;
      state.dirty = false;
      state.saveError = false;
      state.lastCommit = null;
      state.active = 'basic';
      writeToken(token, loginRemember.checked);
      saveConfig();
      loginToken.value = '';
      enterEditor();
      toast('[ok] 已连接并加载最新内容', 'ok');
    } catch (error) {
      state.token = null;
      state.data = null;
      if (error && error.status === 401) { clearStoredToken(); loginToken.value = ''; }
      setLoginError(friendlyError(error));
    } finally {
      state.busy = false;
      btnConnect.classList.remove('is-loading');
      btnConnectText.textContent = '连接并加载内容';
      updateUI();
    }
  }

  function enterEditor() {
    loginView.hidden = true;
    editorView.hidden = false;
    editActions.hidden = false;
    renderNav();
    renderSection();
    if (state.offline) {
      setBanner('info', '<strong>离线编辑模式：</strong>所有修改只保存在当前页面的草稿中，刷新或关闭后不会保留到 GitHub。你可以体验全部增删改功能，点击右上角「导出备份」保存 JSON，或「退出离线」后连接仓库发布。');
    } else {
      setBanner('', '');
    }
    updateUI();
    window.scrollTo(0, 0);
  }

  function startOffline() {
    var seed = window.SITE_CONTENT;
    if (!seed || typeof seed !== 'object') { setLoginError('本地示例内容没有加载成功，无法进入离线模式。'); return; }
    try { validateShape(seed); } catch (e) { setLoginError(e.message); return; }
    state.token = null;
    state.offline = true;
    state.data = clone(seed);
    state.sha = null;
    state.dirty = false;
    state.busy = false;
    state.saveError = false;
    state.lastCommit = null;
    state.active = 'basic';
    setLoginError('');
    enterEditor();
    toast('[ok] 已进入离线编辑模式（不会上传）', 'warn', 3200);
  }

  function leaveEditor(message) {
    state.data = null;
    state.token = null;
    state.offline = false;
    state.dirty = false;
    state.busy = false;
    state.sha = null;
    state.lastCommit = null;
    editorView.hidden = true;
    loginView.hidden = false;
    editActions.hidden = true;
    formRoot.innerHTML = '';
    setBanner('', '');
    setStatus('等待连接 GitHub', 'idle');
    window.scrollTo(0, 0);
    if (message) toast(message, 'ok');
  }

  function logout() {
    if (state.dirty && !window.confirm('还有未保存的修改，确定要断开吗？未保存的修改会丢失。')) return;
    if (state.busy) return;
    clearStoredToken();
    loginToken.value = '';
    leaveEditor(state.offline ? '已退出离线模式' : '已断开连接，浏览器中保存的令牌已清除');
  }

  async function reloadFromGitHub() {
    if (state.offline || state.busy) return;
    if (state.dirty && !window.confirm('重新加载会丢弃当前未保存的修改，确定继续吗？')) return;
    state.busy = true; state.saveError = false; updateUI(); setBanner('info', '正在从 GitHub 读取最新内容…');
    try {
      var loaded = await fetchContent();
      state.data = clone(loaded.data);
      state.sha = loaded.sha;
      state.dirty = false;
      renderSection();
      setBanner('', '');
      toast('[ok] 已加载 GitHub 上的最新内容', 'ok');
    } catch (error) {
      state.saveError = false;
      setBanner('error', '重新加载失败：' + esc(friendlyError(error)));
      toast('重新加载失败', 'error');
    } finally { state.busy = false; updateUI(); }
  }

  /* ---------- Save to GitHub ---------- */
  async function save() {
    if (state.offline) { toast('离线模式不会上传，请先导出备份或连接仓库。', 'warn'); return; }
    if (state.busy || !state.data) return;
    var errors = validateContent(state.data);
    if (errors.length) {
      setBanner('error', '<strong>保存前请先修正以下 ' + errors.length + ' 个问题：</strong><br>' + errors.map(function (e) { return '• ' + esc(e); }).join('<br>'));
      toast('请先修正表单中标出的问题', 'error', 3000);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!state.dirty) { toast('当前没有需要保存的修改。', 'warn'); return; }
    state.busy = true; state.saveError = false; updateUI();
    setBanner('info', '正在把修改提交到 GitHub…');
    var message = commitInput.value.trim() || 'content: update site via visual editor';
    try {
      var text = serializeContentFile(state.data);
      var body = { message: message, content: toBase64(text), branch: state.branch };
      if (state.sha) body.sha = state.sha;
      var result = await githubRequest('PUT', contentsApiPath(), body);
      state.sha = result.content.sha;
      state.dirty = false;
      state.saveError = false;
      state.lastCommit = result.commit || null;
      var commitUrl = (result.commit && result.commit.html_url) || ('https://github.com/' + state.repo + '/commit/' + ((result.commit && result.commit.sha) || ''));
      setBanner('info', '<strong>已成功提交到 GitHub。</strong> GitHub Pages 正在自动构建，通常 1–3 分钟后线上生效。<a href="' + esc(commitUrl) + '" target="_blank" rel="noopener noreferrer">查看本次提交 ↗</a><br><span class="banner-sub">可以继续编辑；下次保存会基于最新版本。</span>');
      toast('[ok] 已保存并发布到 GitHub，稍等片刻即可在线看到更新', 'ok', 3800);
    } catch (error) {
      state.saveError = true;
      setBanner('error', '<strong>保存失败：</strong>' + esc(friendlyError(error)) + '<br>你的修改仍保留在当前页面，请不要刷新；排除问题后再次点击「保存并发布」。');
      toast('保存失败，修改仍保留在当前页面', 'error', 3600);
    } finally {
      state.busy = false;
      updateUI();
    }
  }

  /* ---------- Export / import ---------- */
  function exportBackup() {
    if (!state.data) return;
    var blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = doc.createElement('a');
    var stamp = TODAY.getFullYear() + pad2(TODAY.getMonth() + 1) + pad2(TODAY.getDate());
    a.href = url;
    a.download = 'resume-content-' + stamp + '.json';
    doc.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    toast('[ok] 已导出 JSON 备份', 'ok');
  }

  function importBackup(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        validateShape(parsed);
        var errs = validateContent(parsed);
        if (errs.length) throw new Error(errs.join(' '));
        if (state.dirty && !window.confirm('导入备份会覆盖当前未保存的草稿，确定继续吗？')) return;
        state.data = clone(parsed);
        state.dirty = true;
        state.saveError = false;
        renderSection();
        updateUI();
        if (state.offline) setBanner('info', '<strong>已导入备份到离线草稿。</strong>修改只保存在当前页面；可继续编辑并导出，或退出离线后连接仓库发布。');
        else setBanner('info', '<strong>已导入备份为当前草稿。</strong>请逐项检查，确认无误后点击右上角「保存并发布」才会写入 GitHub。');
        toast('[ok] 导入成功，保存并发布后才会生效', 'ok', 3200);
      } catch (error) {
        setBanner('error', '<strong>导入失败：</strong>' + esc(error.message || '文件不是有效的 JSON 备份。'));
        toast('导入失败：备份文件格式不正确', 'error', 3400);
      }
    };
    reader.onerror = function () { toast('读取文件失败，请重试', 'error'); };
    reader.readAsText(file, 'utf-8');
  }

  /* ---------- Field helpers ---------- */
  function field(label, path, value, opts) {
    opts = opts || {};
    var cls = 'af-input' + (opts.mono ? ' af-mono' : '');
    var control;
    var common = ' data-bind="' + path + '" placeholder="' + attr(opts.placeholder || '') + '"' + (opts.attrs ? ' ' + opts.attrs : '');
    if (opts.textarea) {
      control = '<textarea class="' + cls + '" rows="' + (opts.rows || 3) + '"' + common + '>' + esc(value) + '</textarea>';
    } else {
      control = '<input class="' + cls + '" type="' + (opts.type || 'text') + '" value="' + attr(value) + '"' + common + '>';
    }
    return '<label class="af-field"><span class="af-label">' + label + '</span>' + control + (opts.hint ? '<span class="af-hint">' + opts.hint + '</span>' : '') + '</label>';
  }
  function checkbox(label, path, checked) {
    return '<label class="af-check"><input type="checkbox" data-bind="' + path + '" data-boolean' + (checked ? ' checked' : '') + '><span>' + label + '</span></label>';
  }
  function selectField(label, path, value, options, opts) {
    opts = opts || {};
    var html = '<label class="af-field"><span class="af-label">' + label + '</span><select class="af-input' + (opts.mono ? ' af-mono' : '') + '" data-bind="' + path + '">';
    options.forEach(function (opt) {
      html += '<option value="' + attr(opt[0]) + '"' + (String(value) === String(opt[0]) ? ' selected' : '') + '>' + esc(opt[1]) + '</option>';
    });
    html += '</select>' + (opts.hint ? '<span class="af-hint">' + opts.hint + '</span>' : '') + '</label>';
    return html;
  }
  function grid(cols, html) { return '<div class="af-grid-' + cols + '">' + html + '</div>'; }
  function group(num, title, sub, inner) {
    return '<section class="af-group"><div class="af-group-head"><span class="af-group-num">' + esc(num) + '</span><div><h2 class="af-group-title">' + title + '</h2>' + (sub ? '<p class="af-group-sub">' + sub + '</p>' : '') + '</div></div>' + inner + '</section>';
  }
  function subhead(title, hint) { return '<div class="af-subhead">' + title + (hint ? '<small>' + hint + '</small>' : '') + '</div>'; }

  function rowButtons(path, index, length, label) {
    return '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="' + path + '" data-index="' + index + '" title="上移" aria-label="上移 ' + attr(label || '此项') + '"' + (index === 0 ? ' disabled' : '') + '>↑</button>' +
      '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="' + path + '" data-index="' + index + '" title="下移" aria-label="下移 ' + attr(label || '此项') + '"' + (index === length - 1 ? ' disabled' : '') + '>↓</button>' +
      '<button type="button" class="af-mini af-danger" data-action="remove" data-path="' + path + '" data-index="' + index + '" data-label="' + attr(label || '此项') + '" title="删除" aria-label="删除 ' + attr(label || '此项') + '">✕</button>';
  }
  function itemButtons(path, index, length, label) {
    return '<div class="af-item-actions">' +
      '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="' + path + '" data-index="' + index + '" title="上移" aria-label="上移 ' + attr(label || '此项') + '"' + (index === 0 ? ' disabled' : '') + '>↑</button>' +
      '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="' + path + '" data-index="' + index + '" title="下移" aria-label="下移 ' + attr(label || '此项') + '"' + (index === length - 1 ? ' disabled' : '') + '>↓</button>' +
      '<button type="button" class="af-mini af-danger" data-action="remove" data-path="' + path + '" data-index="' + index + '" data-label="' + attr(label || '此项') + '" title="删除这一项">删除</button></div>';
  }
  function addButton(path, kind, label) {
    return '<button type="button" class="af-add" data-action="add" data-path="' + path + '" data-kind="' + kind + '">+ ' + esc(label) + '</button>';
  }
  function stringArray(path, items, opts) {
    opts = opts || {};
    var html = '';
    if (!items.length) html += '<p class="af-empty">' + esc(opts.empty || '暂无内容，点击下方按钮添加。') + '</p>';
    items.forEach(function (item, i) {
      var common = ' data-bind="' + path + '.' + i + '" placeholder="' + attr(opts.placeholder || '') + '"';
      var control = opts.textarea
        ? '<textarea class="af-input" rows="' + (opts.rows || 2) + '"' + common + '>' + esc(item) + '</textarea>'
        : '<input class="af-input' + (opts.mono ? ' af-mono' : '') + '" type="text" value="' + attr(item) + '"' + common + '>';
      html += '<div class="af-string-row">' + control + '<div class="af-row-actions">' + rowButtons(path, i, items.length, opts.label || (opts.textarea ? '段落' : '项目')) + '</div></div>';
    });
    if (opts.addLabel !== false) html += '<div class="af-add-row">' + addButton(path, 'string', opts.addLabel || '添加一项') + '</div>';
    return html;
  }

  /* ---------- Section: basic ---------- */
  function renderBasic() {
    var d = state.data, M = d.meta || (d.meta = {}), P = d.profile || (d.profile = {});
    P.stats = arr(P.stats);
    var html = '';
    html += group('01', '站点与页脚信息', '决定浏览器标题、搜索结果摘要、分享卡片与页脚署名。',
      field('浏览器标题 / 分享标题', 'meta.title', M.title, { hint: '建议格式：你的名字 · 目标职位｜个人简历' }) +
      field('页面描述（SEO 与分享摘要）', 'meta.description', M.description, { textarea: true, rows: 3 }) +
      grid(2, field('作者署名', 'meta.author', M.author) + field('正式网址（可选）', 'meta.siteUrl', M.siteUrl, { mono: true, placeholder: 'https://你的用户名.github.io/', hint: '用于 canonical / og:url，当前已填 deployed 地址。' })) +
      field('页脚说明文字', 'meta.footerText', M.footerText, { hint: '显示在 © 年份 你的名字 · 之后。' }) +
      field('页脚示例提示', 'meta.demoNotice', M.demoNotice, { textarea: true, rows: 2, hint: '这是示例简历时保留提醒；全部换成真实信息后，<strong>清空此栏</strong>即可隐藏整行提示。' })
    );

    html += group('02', '身份与首屏主标题', '姓名、求职方向与首屏徽标。改动后会自动同步到导航、页脚与终端自我介绍。',
      grid(2, field('展示名称 / 姓名', 'profile.name', P.name, { placeholder: '你的名字' }) + field('英文名 / 拼音', 'profile.alias', P.alias, { placeholder: '例如 Lin Yizhou' })) +
      grid(2, field('首屏问候语', 'profile.greeting', P.greeting, { placeholder: '你好，我是' }) + field('求职方向 / 职位名称', 'profile.role', P.role, { placeholder: '例如 前端开发工程师' })) +
      grid(3, field('英文职位', 'profile.roleEn', P.roleEn, { placeholder: 'Front-End Developer' }) + field('状态标识（英文）', 'profile.statusEn', P.statusEn, { placeholder: 'OPEN TO WORK' }) + field('到岗状态', 'profile.availability', P.availability, { placeholder: '随时到岗' })) +
      grid(2, field('终端 / Logo 名称', 'profile.brand', P.brand, { mono: true, hint: '导航栏 Logo 显示为 ~/这个值' }) + field('终端主机名', 'profile.host', P.host, { mono: true, hint: '终端提示符 visitor@主机名 与多个窗口标题会使用它。' }))
    );

    html += group('03', '首屏标语与简介', '大标题下的一句定位语和两行简介。',
      grid(3,
        field('标语前半段', 'profile.taglinePrefix', P.taglinePrefix, { placeholder: '把复杂的问题，写成' }) +
        field('绿色高亮词', 'profile.taglineHighlight', P.taglineHighlight, { placeholder: '简洁', hint: '会显示为绿色并加粗，可留空。' }) +
        field('标语后半段', 'profile.taglineSuffix', P.taglineSuffix, { placeholder: '的界面。' })
      ) +
      field('简介第一句', 'profile.heroDesc1', P.heroDesc1, { textarea: true, rows: 2 }) +
      field('简介第二句', 'profile.heroDesc2', P.heroDesc2, { textarea: true, rows: 2, hint: '桌面端会在两句之间换行；第二句留空则只显示第一句。' })
    );

    var statsHtml = '';
    if (!P.stats.length) statsHtml += '<p class="af-empty">暂无数字亮点，点击下方按钮添加。</p>';
    P.stats.forEach(function (s, i) {
      statsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">亮点 ' + pad2(i + 1) + '</span><div class="af-item-actions">' +
        '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="profile.stats" data-index="' + i + '" title="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="profile.stats" data-index="' + i + '" title="下移"' + (i === P.stats.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="af-mini af-danger" data-action="remove" data-path="profile.stats" data-index="' + i + '" data-label="' + attr(s.label || '数字亮点') + '">删除</button></div></div>' +
        grid(3,
          field('数字', 'profile.stats.' + i + '.value', s.value, { placeholder: '3' }) +
          field('后缀符号', 'profile.stats.' + i + '.suffix', s.suffix, { placeholder: '可填 +、%、或留空' }) +
          field('说明文字', 'profile.stats.' + i + '.label', s.label, { placeholder: '年开发经验' })
        ) + '</div>';
    });
    statsHtml += '<div class="af-add-row">' + addButton('profile.stats', 'stat', '添加一个数字亮点') + '</div>';
    html += group('04', '首屏数字亮点', '首屏底部 3 个左右的数据更有说服力；写你真实的数据。', statsHtml);

    return html;
  }

  /* ---------- Section: terminal ---------- */
  function renderTerminal() {
    var P = state.data.profile || (state.data.profile = {});
    P.terminalWelcome = arr(P.terminalWelcome);
    var typeOptions = [['ok', '成功行 [ok]（绿色标签）'], ['arrow', '箭头说明 →（普通文字）'], ['highlight', '箭头强调 →（琥珀色文字）'], ['comment', '注释行 #（灰绿色）'], ['plain', '普通文本']];
    var html = '';
    html += group('01', '终端首屏外观', '访问者打开首页时看到的终端标题、启动命令与开机输出。',
      grid(2,
        field('启动命令', 'profile.terminalCommand', P.terminalCommand, { mono: true, placeholder: './say-hello', hint: '会以打字动画显示在 visitor@主机名:~$ 之后。' }) +
        field('右上角状态贴纸', 'profile.terminalSticker', P.terminalSticker, { mono: true, placeholder: '{ "open_to_work": true }' })
      ) +
      field('输入框占位文字', 'profile.terminalPlaceholder', P.terminalPlaceholder, { placeholder: '输入 help' })
    );
    var linesHtml = '';
    if (!P.terminalWelcome.length) linesHtml += '<p class="af-empty">还没有欢迎语，点击下方按钮添加一行。</p>';
    P.terminalWelcome.forEach(function (line, i) {
      linesHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">第 ' + pad2(i + 1) + ' 行输出</span><div class="af-item-actions">' +
        '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="profile.terminalWelcome" data-index="' + i + '" title="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="profile.terminalWelcome" data-index="' + i + '" title="下移"' + (i === P.terminalWelcome.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="af-mini af-danger" data-action="remove" data-path="profile.terminalWelcome" data-index="' + i + '" data-label="第 ' + (i + 1) + ' 行欢迎语">删除</button></div></div>' +
        grid(2,
          selectField('样式', 'profile.terminalWelcome.' + i + '.type', line.type || 'plain', typeOptions) +
          field('文案', 'profile.terminalWelcome.' + i + '.text', line.text, { textarea: true, rows: 2, placeholder: '输入这一行终端要显示的文字' })
        ) + '</div>';
    });
    linesHtml += '<div class="af-add-row">' + addButton('profile.terminalWelcome', 'terminalLine', '添加一行欢迎语') + '</div>';
    html += group('02', '开机欢迎语', '启动命令之后逐行出现的输出。可以自由增删、调整顺序与样式；支持多行长文本。', linesHtml);

    html += group('03', '终端命令读取的资料', 'whoami、contact、hire-me 等可输入命令会实时读取这里的资料，请与页面正文保持一致。',
      field('当前求职状态', 'profile.jobStatus', P.jobStatus, { placeholder: '开放全职机会，1 个月内到岗', hint: 'whoami 与 cat profile.json 会显示这一句。' }) +
      grid(2,
        field('经验简述', 'profile.experienceShort', P.experienceShort, { placeholder: '3.5 年经验', hint: 'whoami 中的经验展示。' }) +
        field('地点简述', 'profile.locationShort', P.locationShort, { placeholder: '上海 / 远程', hint: 'whoami 中的地点展示。' })
      )
    );
    return html;
  }

  /* ---------- Section: about ---------- */
  function renderAbout() {
    var A = state.data.about || (state.data.about = {});
    A.paragraphs = arr(A.paragraphs); A.principles = arr(A.principles); A.facts = arr(A.facts);
    var html = '';
    html += group('01', '开场白', '「关于我」区域最醒目的两行文字；姓名取自基本信息。',
      field('第一行问候（姓名之前）', 'about.leadGreeting', A.leadGreeting, { placeholder: '你好，我是', hint: '渲染效果：问候语 + <strong>绿色姓名</strong> + 。' }) +
      field('第二行定位语', 'about.leadLine', A.leadLine, { textarea: true, rows: 2, placeholder: '一名把用户体验放在第一位的前端开发工程师。' })
    );
    html += group('02', '个人简介段落', '每个段落会自动成为一个 &lt;p&gt; 文本块，建议 2–4 段，每段 2–3 行。',
      stringArray('about.paragraphs', A.paragraphs, { textarea: true, rows: 3, placeholder: '写一段关于你的经历、专长或工作方式……', addLabel: '添加一个段落', label: '段落' })
    );
    var principlesHtml = '';
    if (!A.principles.length) principlesHtml += '<p class="af-empty">暂无工作原则，点击下方按钮添加。</p>';
    A.principles.forEach(function (p, i) {
      principlesHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">原则 ' + pad2(i + 1) + '</span><div class="af-item-actions">' +
        '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="about.principles" data-index="' + i + '" title="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="about.principles" data-index="' + i + '" title="下移"' + (i === A.principles.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="af-mini af-danger" data-action="remove" data-path="about.principles" data-index="' + i + '" data-label="' + attr(p.title || '工作原则') + '">删除</button></div></div>' +
        field('标题', 'about.principles.' + i + '.title', p.title, { placeholder: '例如 体验优先' }) +
        field('说明', 'about.principles.' + i + '.text', p.text, { textarea: true, rows: 2, placeholder: '用一句话解释这条原则。' }) + '</div>';
    });
    principlesHtml += '<div class="af-add-row">' + addButton('about.principles', 'principle', '添加一条工作原则') + '</div>';
    html += group('03', '工作原则', '左侧正文下方的编号条目，建议 3 条左右。', principlesHtml);

    var factsHtml = '<p class="af-section-lead">右侧代码风格 <code class="af-inline-code">{ } profile.json</code> 卡片里的字段。可自由增删键值对；<strong>列表类型</strong>会渲染为 JSON 数组。键名建议用英文，值支持中文。</p>';
    if (!A.facts.length) factsHtml += '<p class="af-empty">暂无档案字段，点击下方按钮添加。</p>';
    A.facts.forEach(function (f, i) {
      var isList = Array.isArray(f.value) || f.type === 'list';
      var valueHtml;
      if (isList) {
        var values = Array.isArray(f.value) ? f.value : [];
        valueHtml = subhead('列表项', '每个数组元素占一行') + stringArray('about.facts.' + i + '.value', values, { textarea: false, placeholder: '列表项内容', addLabel: '添加列表项', label: '列表项' });
      } else {
        valueHtml = field('字段值', 'about.facts.' + i + '.value', f.value, { placeholder: '字段值，例如 上海 · 支持远程' });
      }
      factsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">字段 ' + pad2(i + 1) + ' · ' + esc(f.key || 'newKey') + '</span><div class="af-item-actions">' +
        '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="about.facts" data-index="' + i + '" title="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="about.facts" data-index="' + i + '" title="下移"' + (i === A.facts.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="af-mini af-danger" data-action="remove" data-path="about.facts" data-index="' + i + '" data-label="' + attr(f.key || '字段') + '">删除</button></div></div>' +
        grid(2,
          field('键名 Key', 'about.facts.' + i + '.key', f.key, { mono: true, placeholder: '例如 location' }) +
          '<label class="af-field"><span class="af-label">值类型 <small>Type</small></span><select class="af-input af-mono" data-fact-type="about.facts.' + i + '"><option value="string"' + (!isList ? ' selected' : '') + '>文本 string</option><option value="list"' + (isList ? ' selected' : '') + '>列表 list</option></select><span class="af-hint">切换为列表时，文本会按中英文逗号自动拆分。</span></label>'
        ) + valueHtml + '</div>';
    });
    factsHtml += '<div class="af-add-row">' + addButton('about.facts', 'fact', '添加一个档案字段') + '</div>';
    html += group('04', 'JSON 档案卡字段', '关于我右侧的代码卡片。', factsHtml);
    return html;
  }

  /* ---------- Section: skills ---------- */
  function renderSkills() {
    var S = state.data.skills || (state.data.skills = {});
    S.categories = arr(S.categories); S.tools = arr(S.tools);
    var catsHtml = '<p class="af-section-lead">每个分类渲染为一张卡片。熟练度是 0–100 的整数；终端里的 <code class="af-inline-code">skills</code> 命令会读取分类 key 与技能名称。</p>';
    if (!S.categories.length) catsHtml += '<p class="af-empty">暂无技能分类，点击下方按钮添加。</p>';
    S.categories.forEach(function (cat, ci) {
      cat.items = arr(cat.items);
      var itemsHtml = '';
      if (!cat.items.length) itemsHtml += '<p class="af-empty">暂无技能条目。</p>';
      cat.items.forEach(function (item, ii) {
        itemsHtml += '<div class="af-inline-item">' +
          '<input class="af-input" type="text" data-bind="skills.categories.' + ci + '.items.' + ii + '.name" value="' + attr(item.name) + '" placeholder="技能名称，例如 TypeScript" aria-label="技能名称">' +
          '<input class="af-input af-level" type="number" min="0" max="100" step="1" data-bind="skills.categories.' + ci + '.items.' + ii + '.level" data-num data-clamp="100" value="' + attr(item.level) + '" aria-label="熟练度 0 到 100" title="熟练度 0–100">' +
          '<div class="af-row-actions">' + rowButtons('skills.categories.' + ci + '.items', ii, cat.items.length, item.name || '技能') + '</div></div>';
      });
      itemsHtml += '<div class="af-add-row">' + addButton('skills.categories.' + ci + '.items', 'skillItem', '添加技能') + '</div>';
      catsHtml += '<div class="af-item"><div class="af-item-head"><div class="af-item-title"><span class="af-item-tag af-item-tag--amber">分类 ' + pad2(ci + 1) + '</span><span>' + esc(cat.title || '未命名分类') + '</span><span class="af-item-tag">' + esc(cat.key || 'key') + '</span></div>' + itemButtons('skills.categories', ci, S.categories.length, cat.title || '技能分类') + '</div>' +
        grid(2, field('分类 key', 'skills.categories.' + ci + '.key', cat.key, { mono: true, placeholder: '例如 frontend', hint: '终端 skills 命令显示的目录名。' }) + field('分类角标（英文）', 'skills.categories.' + ci + '.kicker', cat.kicker, { mono: true, placeholder: '例如 FRONTEND' })) +
        grid(2, field('分类标题', 'skills.categories.' + ci + '.title', cat.title, { placeholder: '例如 界面与交互' }) + field('一句话说明', 'skills.categories.' + ci + '.desc', cat.desc, { placeholder: '这张卡片的副标题' })) +
        subhead('技能条目 <small>名称与熟练度（0–100）</small>') + itemsHtml + '</div>';
    });
    catsHtml += '<div class="af-add-row">' + addButton('skills.categories', 'skillCategory', '添加一个技能分类') + '</div>';
    var html = group('01', '技能分类卡片', '支持任意数量分类，每个分类内可自由增删技能条目。', catsHtml);
    html += group('02', '常用工具带', '技能卡片下方的一行小标签（DAILY DRIVERS）。', stringArray('skills.tools', S.tools, { placeholder: '工具名称，例如 Git', addLabel: '添加工具', label: '工具' }));
    return html;
  }

  /* ---------- Section: projects ---------- */
  var LAYOUT_OPTIONS = [['featured', '大卡片（占 7 列，适合重点项目）'], ['compact', '小卡片（占 5 列，适合次要项目）'], ['wide', '横向宽卡片（占整行，插画在左文字在右）']];
  var VISUAL_OPTIONS = [['terminal', '通用终端风（推荐新项目，自动显示项目名称/副标题/标签）'], ['dash', '数据面板插画（实时监控类项目）'], ['editor', '代码编辑器插画（文档 / 开发工具类项目）'], ['trip', '行程地图插画（旅行 / 地图类项目）']];
  function renderProjects() {
    var projects = arr(state.data.projects);
    state.data.projects = projects;
    var html = '<section class="af-group"><div class="af-group-head"><span class="af-group-num">PROJECTS</span><div><h2 class="af-group-title">项目作品与案例弹窗</h2><p class="af-group-sub">每个项目由「卡片信息」「装饰插画」「可选的案例研究弹窗」组成。卡片顺序就是页面展示顺序，终端 <code>projects</code> / <code>open</code> 命令会自动同步。</p></div></div>';
    if (!projects.length) html += '<p class="af-empty">暂时没有项目。点击下方按钮添加第一个项目；保存后首页会隐藏整个项目列表中的卡片与弹窗。</p>';

    projects.forEach(function (p, pi) {
      p.results = arr(p.results); p.tags = arr(p.tags);
      if (!p.case || typeof p.case !== 'object') p.case = {};
      p.case.facts = arr(p.case.facts); p.case.contributions = arr(p.case.contributions); p.case.results = arr(p.case.results); p.case.tags = arr(p.case.tags);
      var pre = 'projects.' + pi + '.';
      var resultsHtml = '';
      if (!p.results.length) resultsHtml += '<p class="af-empty">还没有亮点数字。留空时卡片不显示数字行。</p>';
      p.results.forEach(function (r, ri) {
        resultsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">亮点 ' + pad2(ri + 1) + '</span><div class="af-item-actions">' +
          '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="' + pre + 'results" data-index="' + ri + '" title="上移"' + (ri === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="' + pre + 'results" data-index="' + ri + '" title="下移"' + (ri === p.results.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" class="af-mini af-danger" data-action="remove" data-path="' + pre + 'results" data-index="' + ri + '" data-label="' + attr(r.label || '亮点数字') + '">删除</button></div></div>' +
          grid(2, field('数字 / 成果', pre + 'results.' + ri + '.value', r.value, { placeholder: '例如 -46%' }) + field('指标说明', pre + 'results.' + ri + '.label', r.label, { placeholder: '例如 首屏加载耗时' })) + '</div>';
      });
      resultsHtml += '<div class="af-add-row">' + addButton(pre + 'results', 'projectResult', '添加亮点数字') + '</div>';

      var factsHtml = '';
      if (!p.case.facts.length) factsHtml += '<p class="af-empty">暂无事实信息。可添加角色、周期、团队规模等。</p>';
      p.case.facts.forEach(function (f, fi) {
        factsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">信息 ' + pad2(fi + 1) + '</span><div class="af-item-actions">' +
          '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="' + pre + 'case.facts" data-index="' + fi + '" title="上移"' + (fi === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="' + pre + 'case.facts" data-index="' + fi + '" title="下移"' + (fi === p.case.facts.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" class="af-mini af-danger" data-action="remove" data-path="' + pre + 'case.facts" data-index="' + fi + '" data-label="' + attr(f.label || '事实信息') + '">删除</button></div></div>' +
          grid(2, field('标签', pre + 'case.facts.' + fi + '.label', f.label, { placeholder: '例如 角色' }) + field('内容', pre + 'case.facts.' + fi + '.value', f.value, { placeholder: '例如 前端负责人' })) + '</div>';
      });
      factsHtml += '<div class="af-add-row">' + addButton(pre + 'case.facts', 'caseFact', '添加事实信息') + '</div>';

      var contribHtml = '';
      if (!p.case.contributions.length) contribHtml += '<p class="af-empty">暂无贡献条目。可以按「挑战 → 我做了什么 → 成果」讲清一个案例。</p>';
      p.case.contributions.forEach(function (c, ci) {
        contribHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">贡献 ' + pad2(ci + 1) + '</span><div class="af-item-actions">' +
          '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="' + pre + 'case.contributions" data-index="' + ci + '" title="上移"' + (ci === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="' + pre + 'case.contributions" data-index="' + ci + '" title="下移"' + (ci === p.case.contributions.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" class="af-mini af-danger" data-action="remove" data-path="' + pre + 'case.contributions" data-index="' + ci + '" data-label="' + attr(c.title || '贡献条目') + '">删除</button></div></div>' +
          field('小标题（可选，会加粗显示）', pre + 'case.contributions.' + ci + '.title', c.title, { placeholder: '例如 渲染管线重构' }) +
          field('具体内容', pre + 'case.contributions.' + ci + '.text', c.text, { textarea: true, rows: 3, placeholder: '做了什么、怎么做的、带来了什么改变？' }) + '</div>';
      });
      contribHtml += '<div class="af-add-row">' + addButton(pre + 'case.contributions', 'contribution', '添加一条贡献') + '</div>';

      var caseResultsHtml = '';
      if (!p.case.results.length) caseResultsHtml += '<p class="af-empty">暂无成果数据。弹窗会展示更有说服力的量化结果。</p>';
      p.case.results.forEach(function (r, ri) {
        caseResultsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">成果 ' + pad2(ri + 1) + '</span><div class="af-item-actions">' +
          '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="' + pre + 'case.results" data-index="' + ri + '" title="上移"' + (ri === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="' + pre + 'case.results" data-index="' + ri + '" title="下移"' + (ri === p.case.results.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button type="button" class="af-mini af-danger" data-action="remove" data-path="' + pre + 'case.results" data-index="' + ri + '" data-label="' + attr(r.label || '成果数据') + '">删除</button></div></div>' +
          grid(3,
            field('成果数值', pre + 'case.results.' + ri + '.value', r.value, { placeholder: '例如 -46%' }) +
            field('指标名称', pre + 'case.results.' + ri + '.label', r.label, { placeholder: '例如 首屏加载耗时' }) +
            field('补充说明', pre + 'case.results.' + ri + '.note', r.note, { placeholder: '例如 2.3s → 1.2s（可留空）' })
          ) + '</div>';
      });
      caseResultsHtml += '<div class="af-add-row">' + addButton(pre + 'case.results', 'caseResult', '添加上报成果') + '</div>';

      html += '<div class="af-item"><div class="af-item-head"><div class="af-item-title"><span class="af-item-tag af-item-tag--amber">项目 ' + pad2(pi + 1) + '</span><span>' + esc(p.title || '未命名项目') + '</span><span class="af-item-tag">' + esc(p.id || 'no-id') + '</span></div>' + itemButtons('projects', pi, projects.length, p.title || '项目') + '</div>' +
        grid(2,
          field('项目名称', pre + 'title', p.title, { placeholder: '例如 MyDashboard' }) +
          field('项目 ID', pre + 'id', p.id, { mono: true, placeholder: '例如 my-dashboard', hint: '只能使用小写字母、数字、连字符；需唯一。终端可用 <code>open 这个ID</code> 打开案例。' })
        ) +
        field('副标题 / 一句话定位', pre + 'subtitle', p.subtitle, { placeholder: '例如 企业级实时数据监控平台' }) +
        grid(3,
          field('角标', pre + 'flag', p.flag, { placeholder: '例如 FEATURED、OPEN SOURCE', hint: '显示在卡片左上角编号之后，可留空。' }) +
          field('年份 / 时间', pre + 'year', p.year, { placeholder: '例如 2025' }) +
          field('我的角色', pre + 'role', p.role, { placeholder: '例如 前端负责人' })
        ) +
        grid(2,
          selectField('卡片尺寸与位置', pre + 'layout', p.layout || 'compact', LAYOUT_OPTIONS, { hint: '推荐组合：大卡片 + 数据面板；小卡片 + 编辑器；宽卡片 + 行程地图或任意插画。' }) +
          selectField('预览插画风格', pre + 'visual', p.visual || 'terminal', VISUAL_OPTIONS, { hint: '插画是纯装饰示例（aria-hidden）。前三种定制插画内含示例文字/数据，只有标题会跟随项目名称；通用终端风适合任何新项目。' })
        ) +
        field('项目描述', pre + 'desc', p.desc, { textarea: true, rows: 3, placeholder: '这个项目解决了什么问题？你做了什么？用 2–4 句话讲清楚。' }) +
        '<div class="af-subgroup">' + subhead('卡片亮点数字', '显示在项目描述下方，建议 2 个') + resultsHtml + '</div>' +
        '<div class="af-subgroup">' + subhead('技术栈标签', '显示在卡片底部，也会用于通用终端插画的标签') + stringArray(pre + 'tags', p.tags, { placeholder: '技术名称，例如 React', addLabel: '添加技术标签', label: '技术标签' }) + '</div>' +
        '<div class="af-subgroup">' + subhead('案例研究弹窗 <span class="af-pill-note">可选</span>', '填写任意内容后卡片自动出现「查看案例研究」按钮；全部留空则隐藏弹窗入口') +
          field('案例概述 Lead', pre + 'case.lead', p.case.lead, { textarea: true, rows: 3, placeholder: '用一段话概述项目背景、规模与你的目标。' }) +
          '<div class="af-subgroup">' + subhead('项目事实', '角色 / 周期 / 团队 / 类型等') + factsHtml + '</div>' +
          field('挑战与背景 Challenge', pre + 'case.challenge', p.case.challenge, { textarea: true, rows: 3, placeholder: '当时遇到了什么问题或挑战？' }) +
          '<div class="af-subgroup">' + subhead('我的贡献 Contributions', '标题加粗 + 具体说明') + contribHtml + '</div>' +
          '<div class="af-subgroup">' + subhead('成果数据 Results', '数值 + 指标名称 + 可选补充说明') + caseResultsHtml + '</div>' +
          '<div class="af-subgroup">' + subhead('弹窗内技术栈标签', '留空时将自动沿用卡片技术栈标签') + stringArray(pre + 'case.tags', p.case.tags, { placeholder: '技术名称，例如 TypeScript', addLabel: '添加案例技术标签', label: '技术标签' }) + '</div>' +
        '</div></div>';
    });

    html += '<div class="af-add-row">' + addButton('projects', 'project', '添加一个新项目') + '</div></section>';
    return html;
  }

  /* ---------- Section: experience ---------- */
  function renderExperience() {
    var E = state.data.experience || (state.data.experience = {});
    E.commits = arr(E.commits);
    var html = '';
    html += group('01', '履历总结', '显示在 git log 窗口最底部的那一行总结。',
      field('总结文字', 'experience.summary', E.summary, { placeholder: '例如 3 段经历 · 3.5+ 年 · 持续 commit 中', hint: '前面的绿色 + 与末尾闪烁光标会自动保留。' })
    );
    var commitsHtml = '<p class="af-section-lead">每一段经历渲染成一个 git commit 节点。建议把当前最新的一段标记为「当前最新」，其余取消勾选。</p>';
    if (!E.commits.length) commitsHtml += '<p class="af-empty">暂无经历，点击下方按钮添加。</p>';
    E.commits.forEach(function (c, i) {
      c.bullets = arr(c.bullets);
      var pre = 'experience.commits.' + i + '.';
      commitsHtml += '<div class="af-item"><div class="af-item-head"><div class="af-item-title"><span class="af-item-tag af-item-tag--amber">经历 ' + pad2(i + 1) + '</span><span>' + esc(c.title || '未命名经历') + '</span>' + (c.head ? '<span class="af-item-tag">HEAD</span>' : '') + '</div>' + itemButtons('experience.commits', i, E.commits.length, c.title || '经历') + '</div>' +
        grid(2,
          field('职位 / 学位名称', pre + 'title', c.title, { placeholder: '例如 前端开发工程师' }) +
          field('公司 / 组织 / 学校', pre + 'org', c.org, { placeholder: '例如 @ 星云科技', hint: '显示在标题后的绿色文字，可省略 @。' })
        ) +
        grid(3,
          field('提交哈希（装饰）', pre + 'hash', c.hash, { mono: true, placeholder: '例如 a3f9c2e' }) +
          field('分支 / 引用标签（装饰）', pre + 'ref', c.ref, { mono: true, placeholder: '例如 HEAD -> main 或 intern/2022' }) +
          field('时间段', pre + 'date', c.date, { placeholder: '例如 2023.07 — 至今' })
        ) +
        grid(2,
          field('commit 类型前缀', pre + 'tag', c.tag, { mono: true, placeholder: '例如 feat:、intern:、edu:' }) +
          '<div class="af-field"><span class="af-label">节点高亮</span>' + checkbox('标记为当前最新经历（节点会发光，引用标签高亮）', pre + 'head', !!c.head) + '</div>'
        ) +
        '<div class="af-subgroup">' + subhead('职责与成果要点', '每一条渲染为一个项目符号；建议以动词开头并写清结果') +
          stringArray(pre + 'bullets', c.bullets, { textarea: true, rows: 2, placeholder: '负责…… / 通过……将……提升/降低……', addLabel: '添加一条要点', label: '经历要点' }) + '</div></div>';
    });
    commitsHtml += '<div class="af-add-row">' + addButton('experience.commits', 'commit', '添加一段经历') + '</div>';
    html += group('02', '经历条目（git log）', '工作、实习、教育、竞赛或开源经历都可以放在这里，顺序即展示顺序。', commitsHtml);
    return html;
  }

  /* ---------- Section: contact ---------- */
  function renderContact() {
    var K = state.data.contact || (state.data.contact = {});
    K.matchRows = arr(K.matchRows); K.channels = arr(K.channels);
    var html = '';
    html += group('01', '联系区标题与介绍', '首页底部大面板左侧的文案。',
      grid(2, field('状态英文标签', 'contact.kickerEn', K.kickerEn, { placeholder: 'OPEN TO WORK' }) + field('状态补充说明', 'contact.kickerSub', K.kickerSub, { placeholder: '随时可以聊聊' })) +
      grid(2, field('主标题第一行', 'contact.headingLine1', K.headingLine1, { placeholder: '有好机会，或好想法？' }) + field('绿色强调行', 'contact.headingHighlight', K.headingHighlight, { placeholder: '我们聊聊。' })) +
      field('介绍段落', 'contact.desc', K.desc, { textarea: true, rows: 3, placeholder: '说明你正在寻找的机会、欢迎的合作方式与回复时效。' })
    );

    html += group('02', '邮件与行动按钮', '这里填写的邮箱会同时用于大按钮、复制按钮、渠道列表与终端命令。',
      grid(2,
        field('联系邮箱', 'contact.email', K.email, { mono: true, placeholder: 'you@example.com', hint: '真实的邮箱地址；更换后所有邮件按钮自动更新。' }) +
        field('邮件主题（可选）', 'contact.emailSubject', K.emailSubject, { placeholder: '来自个人主页的联系', hint: '点击「发邮件给我」时自动填入主题。' })
      ) +
      '<div class="af-subgroup">' + subhead('终端里的下一步提示', '拼接成：下一步：<a>发一封邮件</a>，聊聊……') +
      grid(2, field('链接前文字', 'contact.nextBefore', K.nextBefore, { placeholder: '下一步：' }) + field('链接文字', 'contact.nextLinkText', K.nextLinkText, { placeholder: '发一封邮件' })) +
      field('链接后文字', 'contact.nextAfter', K.nextAfter, { placeholder: '，聊聊我们能一起做什么。' }) + '</div>'
    );

    var rowsHtml = '';
    if (!K.matchRows.length) rowsHtml += '<p class="af-empty">暂无演示行，点击下方按钮添加。</p>';
    K.matchRows.forEach(function (r, i) {
      rowsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">演示行 ' + pad2(i + 1) + '</span><div class="af-item-actions">' +
        '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="contact.matchRows" data-index="' + i + '" title="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="contact.matchRows" data-index="' + i + '" title="下移"' + (i === K.matchRows.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="af-mini af-danger" data-action="remove" data-path="contact.matchRows" data-index="' + i + '" data-label="' + attr(r.label || '演示行') + '">删除</button></div></div>' +
        grid(2, field('左侧标签', 'contact.matchRows.' + i + '.label', r.label, { placeholder: '例如 期望地点' }) + field('右侧数值', 'contact.matchRows.' + i + '.value', r.value, { placeholder: '例如 上海 / 远程' })) + '</div>';
    });
    rowsHtml += '<div class="af-add-row">' + addButton('contact.matchRows', 'matchRow', '添加一行演示信息') + '</div>';
    html += group('03', '匹配度终端演示', '联系区右侧终端里的绿色检查行。这些属于趣味性演示数据，请按真实情况修改，或全部删除。', rowsHtml);

    var channelsHtml = '<p class="af-section-lead">显示在联系按钮下方的终端风渠道列表。<strong>邮箱会永远自动追加在最后</strong>，不需要在这里重复添加。可添加博客、掘金、LinkedIn、电话、微信等任意渠道；勾选「可复制」会显示 [复制] 按钮并复制右侧的值。</p>';
    if (!K.channels.length) channelsHtml += '<p class="af-empty">暂无额外渠道，点击下方按钮添加。</p>';
    K.channels.forEach(function (ch, i) {
      var pre = 'contact.channels.' + i + '.';
      channelsHtml += '<div class="af-nested-item"><div class="af-nested-head"><span class="af-nested-title">渠道 ' + pad2(i + 1) + ' · ' + esc(ch.key || 'link') + '</span><div class="af-item-actions">' +
        '<button type="button" class="af-mini" data-action="move" data-dir="-1" data-path="contact.channels" data-index="' + i + '" title="上移"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="af-mini" data-action="move" data-dir="1" data-path="contact.channels" data-index="' + i + '" title="下移"' + (i === K.channels.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="af-mini af-danger" data-action="remove" data-path="contact.channels" data-index="' + i + '" data-label="' + attr(ch.key || '渠道') + '">删除</button></div></div>' +
        grid(2,
          field('渠道名称 key', pre + 'key', ch.key, { mono: true, placeholder: '例如 github、wechat、blog' }) +
          field('显示的值', pre + 'value', ch.value, { mono: true, placeholder: '例如 github.com/你的用户名' })
        ) +
        field('跳转链接 href（可选）', pre + 'href', ch.href, { mono: true, placeholder: '例如 https://github.com/你的用户名 或 mailto:you@example.com', hint: '仅链接类型需要；复制类型可以留空。' }) +
        checkbox('在新标签页打开链接（外部链接）', pre + 'external', !!ch.external) +
        checkbox('点击后显示「[复制]」按钮（复制上面的显示值）', pre + 'copy', !!ch.copy) +
        field('复制成功提示名称（可选）', pre + 'copyLabel', ch.copyLabel, { placeholder: '例如 微信号、博客地址', hint: '勾选可复制时用于提示，如「微信号已复制到剪贴板」。' }) + '</div>';
    });
    channelsHtml += '<div class="af-add-row">' + addButton('contact.channels', 'channel', '添加一个联系方式 / 渠道') + '</div>';
    html += group('04', '额外联系方式渠道', '自由添加或删除展示在联系区的渠道。', channelsHtml);
    return html;
  }

  /* ---------- Render current section ---------- */
  var RENDERERS = { basic: renderBasic, terminal: renderTerminal, about: renderAbout, skills: renderSkills, projects: renderProjects, experience: renderExperience, contact: renderContact };
  function renderNav() {
    $$('.admin-nav-btn', sectionNav).forEach(function (b) { b.classList.toggle('is-active', b.dataset.section === state.active); });
  }
  function renderSection() {
    if (!state.data) return;
    var renderer = RENDERERS[state.active] || renderBasic;
    formRoot.innerHTML = renderer();
    renderNav();
    editorLoading.hidden = true;
  }

  /* ---------- Dynamic array actions ---------- */
  function getPath(obj, path) {
    return path.split('.').reduce(function (acc, key) { return acc == null ? undefined : acc[key]; }, obj);
  }
  function setPath(obj, path, value) {
    var keys = path.split('.');
    var cur = obj;
    for (var i = 0; i < keys.length - 1; i++) {
      if (cur[keys[i]] == null) cur[keys[i]] = /^\d+$/.test(keys[i + 1]) ? [] : {};
      cur = cur[keys[i]];
    }
    cur[keys[keys.length - 1]] = value;
  }
  function randomHash() {
    var chars = '0123456789abcdef';
    var out = '';
    for (var i = 0; i < 7; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }
  function newProjectId(projects) {
    var n = 1;
    while (projects.some(function (p) { return str(p.id) === 'project-' + n; })) n++;
    return 'project-' + n;
  }
  var TEMPLATES = {
    'string': function () { return ''; },
    stat: function () { return { value: '0', suffix: '+', label: '新的亮点' }; },
    terminalLine: function () { return { type: 'arrow', text: '新的一行终端文案' }; },
    principle: function () { return { title: '新的原则', text: '用一句话解释这条工作原则。' }; },
    fact: function () { return { key: 'newKey', type: 'string', value: '新的字段值' }; },
    skillCategory: function () { return { key: 'new-group', kicker: 'NEW GROUP', title: '新技能分类', desc: '一句话介绍这个分类。', items: [{ name: '新技能', level: 80 }] }; },
    skillItem: function () { return { name: '新技能', level: 80 }; },
    project: function () {
      return { id: newProjectId(arr(state.data.projects)), layout: 'compact', visual: 'terminal', flag: 'NEW', title: '新项目名称', subtitle: '一句话介绍这个项目', year: String(TODAY.getFullYear()), role: '', desc: '', results: [], tags: [], case: { lead: '', facts: [], challenge: '', contributions: [], results: [], tags: [] } };
    },
    projectResult: function () { return { value: '', label: '' }; },
    caseFact: function () { return { label: '', value: '' }; },
    contribution: function () { return { title: '', text: '' }; },
    caseResult: function () { return { value: '', label: '', note: '' }; },
    commit: function () { return { hash: randomHash(), ref: '', head: false, date: String(TODAY.getFullYear()) + '.' + pad2(TODAY.getMonth() + 1) + ' — 至今', tag: 'feat:', title: '新的经历', org: '', bullets: [''] }; },
    channel: function () { return { key: 'link', value: '', href: '', external: true, copy: false, copyLabel: '' }; },
    matchRow: function () { return { label: '', value: '' }; }
  };
  var FOCUS_FIELD = { string: '', stat: 'label', terminalLine: 'text', principle: 'title', fact: 'key', skillCategory: 'title', skillItem: 'name', project: 'title', projectResult: 'label', caseFact: 'value', contribution: 'title', caseResult: 'label', commit: 'title', channel: 'key', matchRow: 'label' };

  function focusNewItem(path, index, kind) {
    var sub = FOCUS_FIELD[kind] || '';
    var bindPath = path + '.' + index + (sub ? '.' + sub : '');
    var el = formRoot.querySelector('[data-bind="' + bindPath + '"]');
    if (el) {
      el.focus({ preventScroll: true });
      if (el.closest('.af-item, .af-nested-item, .af-string-row')) el.closest('.af-item, .af-nested-item, .af-string-row').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  formRoot.addEventListener('click', function (event) {
    var btn = event.target.closest('button[data-action]');
    if (!btn || !state.data) return;
    event.preventDefault();
    var action = btn.dataset.action;
    var path = btn.dataset.path;
    var list = getPath(state.data, path);
    if (!Array.isArray(list)) return;
    var index = Number(btn.dataset.index);
    if (action === 'add') {
      var kind = btn.dataset.kind || 'string';
      var tpl = TEMPLATES[kind] || TEMPLATES.string;
      var item = tpl(list);
      list.push(item);
      markDirty();
      renderSection();
      var newIndex = list.length - 1;
      focusNewItem(path, newIndex, kind);
      return;
    }
    if (action === 'remove') {
      if (!(index >= 0 && index < list.length)) return;
      var label = btn.dataset.label || ('第 ' + (index + 1) + ' 项');
      if (!window.confirm('确定删除「' + label + '」吗？保存并发布后将在网站上生效。')) return;
      list.splice(index, 1);
      markDirty();
      renderSection();
      return;
    }
    if (action === 'move') {
      var dir = Number(btn.dataset.dir) || 0;
      var target = index + dir;
      if (dir === 0 || index < 0 || index >= list.length || target < 0 || target >= list.length) return;
      var tmp = list[index];
      list[index] = list[target];
      list[target] = tmp;
      markDirty();
      renderSection();
      var moved = formRoot.querySelector('[data-action="move"][data-path="' + path + '"][data-index="' + target + '"]');
      if (moved && !moved.disabled) moved.focus({ preventScroll: true });
    }
  });

  function handleFieldEvent(event) {
    var t = event.target;
    if (!t || !t.dataset) return;
    // Text inputs already update state on every `input` event. Ignore their
    // trailing `change` events: a stale one can fire after an add/remove
    // re-render and would otherwise write an old value back into the data.
    if (event.type === 'change' && !t.dataset.factType && t.type !== 'checkbox') return;
    if (t.dataset.factType) {
      if (event.type !== 'change') return;
      var fact = getPath(state.data, t.dataset.factType);
      if (!fact) return;
      if (t.value === 'list') {
        if (!Array.isArray(fact.value)) {
          var parts = str(fact.value).split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
          fact.value = parts.length ? parts : [''];
        }
        fact.type = 'list';
      } else {
        fact.value = Array.isArray(fact.value) ? fact.value.join('、') : str(fact.value);
        fact.type = 'string';
      }
      markDirty();
      renderSection();
      return;
    }
    var bind = t.dataset.bind;
    if (!bind) return;
    var value;
    if (t.type === 'checkbox') value = !!t.checked;
    else if (t.hasAttribute('data-num')) {
      value = t.value === '' ? 0 : Number(t.value);
      if (!Number.isFinite(value)) value = 0;
      if (t.dataset.clamp) {
        var max = Number(t.dataset.clamp);
        if (Number.isFinite(max)) value = Math.max(0, Math.min(max, value));
      }
    } else value = t.value;
    setPath(state.data, bind, value);
    markDirty();
  }
  formRoot.addEventListener('input', handleFieldEvent);
  formRoot.addEventListener('change', handleFieldEvent);

  /* ---------- Login / editor events ---------- */
  loginForm.addEventListener('submit', function (e) { e.preventDefault(); connect(); });
  btnOffline.addEventListener('click', startOffline);
  btnSave.addEventListener('click', save);
  btnReload.addEventListener('click', reloadFromGitHub);
  btnLogout.addEventListener('click', logout);
  btnExport.addEventListener('click', exportBackup);
  btnImportTrigger.addEventListener('click', function () { importFile.click(); });
  importFile.addEventListener('change', function () {
    if (importFile.files && importFile.files[0]) importBackup(importFile.files[0]);
    importFile.value = '';
  });
  sectionNav.addEventListener('click', function (event) {
    var btn = event.target.closest('.admin-nav-btn');
    if (!btn || !state.data) return;
    state.active = btn.dataset.section || 'basic';
    renderSection();
    window.scrollTo(0, 0);
  });
  window.addEventListener('beforeunload', function (event) {
    if (state.data && state.dirty) { event.preventDefault(); event.returnValue = ''; }
  });

  /* ---------- Init ---------- */
  (function init() {
    var cfg = { repo: DEFAULTS.repo, branch: DEFAULTS.branch, path: DEFAULTS.path, remember: true };
    try {
      var stored = JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null');
      if (stored && stored.repo) cfg = { repo: stored.repo, branch: stored.branch || 'main', path: stored.path || DEFAULTS.path, remember: stored.remember !== false };
    } catch (e) { /* ignore */ }
    loginRepo.value = cfg.repo;
    loginBranch.value = cfg.branch;
    loginPath.value = cfg.path;
    loginRemember.checked = cfg.remember;
    var savedToken = readToken();
    updateUI();
    if (savedToken) {
      loginToken.value = savedToken;
      connect();
    }
  })();
})();
