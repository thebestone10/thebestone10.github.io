/* ==========================================================================
   林一舟 · 个人简历主页 — interactions
   Vanilla JS, zero dependencies. Everything degrades gracefully.
   01. Helpers & motion preference        05. Copy / toast / print
   02. Header, menu, scroll spy           06. Case-study dialogs
   03. Scroll reveal & project spotlight  07. Interactive terminal
   04. Skills meters
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 01. Helpers & motion preference ---------- */
  const doc = document;
  const root = doc.documentElement;
  const $ = (selector, context = doc) => context.querySelector(selector);
  const $$ = (selector, context = doc) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionOK = () => !reduceMotion.matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 02. Header, menu, scroll spy ---------- */
  const header = $('.site-header');
  const scrollBar = $('#scrollBar');
  const navLinks = $$('.nav-link');
  const sections = navLinks
    .map((link) => doc.getElementById((link.getAttribute('href') || '').slice(1)))
    .filter(Boolean);
  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;

    if (header) header.classList.toggle('is-scrolled', y > 24);

    if (scrollBar) {
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      scrollBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    }

    const headerHeight = header ? header.offsetHeight : 76;
    const probe = y + headerHeight + 130;
    let currentId = '';
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top + y <= probe) currentId = section.id;
    });
    // Near the very bottom, always highlight the last section.
    if (window.innerHeight + y >= root.scrollHeight - 4 && sections.length) {
      currentId = sections[sections.length - 1].id;
    }
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScrollUI();

  /* Mobile navigation */
  const navToggle = $('#navToggle');
  const siteNav = $('#siteNav');

  function setNavOpen(open) {
    if (!header || !navToggle) return;
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  }

  if (navToggle && header) {
    navToggle.addEventListener('click', () => {
      setNavOpen(!header.classList.contains('nav-open'));
    });
    if (siteNav) {
      siteNav.addEventListener('click', (event) => {
        if (event.target.closest('a')) setNavOpen(false);
      });
    }
    doc.addEventListener('click', (event) => {
      if (header.classList.contains('nav-open') && !header.contains(event.target)) setNavOpen(false);
    });
    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && header.classList.contains('nav-open')) setNavOpen(false);
    });
    // Clicking the logo while the menu is open should close it too.
    $$('.site-header .logo').forEach((logo) => logo.addEventListener('click', () => setNavOpen(false)));
  }

  /* ---------- 03. Scroll reveal & project spotlight ---------- */
  const revealEls = $$('.reveal');
  if (!motionOK() || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* Cursor-follow glow on project cards (fine pointers only) */
  if (canHover && motionOK()) {
    $$('.project-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (event.clientX - rect.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (event.clientY - rect.top).toFixed(0) + 'px');
      });
    });
  }

  /* ---------- 05. Copy / toast / print ---------- */
  const toast = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      /* fall through to the legacy path below */
    }
    const previousFocus = doc.activeElement;
    const helper = doc.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.top = '0';
    helper.style.left = '-9999px';
    helper.style.opacity = '0';
    doc.body.appendChild(helper);
    let copied = false;
    try {
      helper.focus();
      helper.select();
      copied = doc.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    doc.body.removeChild(helper);
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true });
    return copied;
  }

  $$('.js-copy').forEach((button) => {
    button.addEventListener('click', async () => {
      const text = button.dataset.copy || '';
      const label = button.dataset.label || '内容';
      const copied = await copyText(text);
      if (copied) showToast('[ok] ' + label + '已复制到剪贴板：' + text);
      else showToast('[!] 复制失败，请手动复制：' + text);
    });
  });

  $$('.js-print').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });

  /* ---------- 06. Case-study dialogs ---------- */
  const dialogs = new Map();
  $$('.case-dialog').forEach((dialog) => {
    dialogs.set(dialog.id.replace(/^case-/, ''), dialog);
  });

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else {
      dialog.removeAttribute('open');
      syncModalState();
    }
  }

  function syncModalState() {
    const anyOpen = Boolean($('.case-dialog[open]'));
    root.classList.toggle('modal-open', anyOpen);
  }

  function openCase(id) {
    const dialog = dialogs.get(id);
    if (!dialog) return;
    if (dialog.open) return;
    $$('.case-dialog[open]').forEach((other) => closeDialog(other));
    if (typeof dialog.showModal === 'function') {
      try {
        dialog.showModal();
      } catch (error) {
        dialog.setAttribute('open', '');
      }
    } else {
      dialog.setAttribute('open', '');
    }
    root.classList.add('modal-open');
    const inner = $('.dialog-inner', dialog);
    if (inner) inner.scrollTop = 0;
    const closeButton = $('.dialog-close', dialog);
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  $$('[data-case]').forEach((button) => {
    button.addEventListener('click', () => openCase(button.dataset.case || ''));
  });

  dialogs.forEach((dialog) => {
    dialog.addEventListener('close', syncModalState);
    dialog.addEventListener('click', (event) => {
      // A click on the backdrop targets the <dialog> element itself.
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  $$('[data-dialog-close]').forEach((button) => {
    button.addEventListener('click', () => closeDialog(button.closest('dialog')));
  });

  /* ---------- 07. Interactive terminal ---------- */
  const terminalOutput = $('#terminalOutput');
  const terminalForm = $('#terminalForm');
  const terminalInput = $('#terminalInput');

  if (terminalOutput && terminalForm && terminalInput) {
    const SITE = window.SITE_CONTENT || {};
    const SP = SITE.profile || {};
    const SK = SITE.skills || {};
    const SE = SITE.experience || {};
    const SC = SITE.contact || {};
    const escHtml = (value) =>
      String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const txt = (value) => (value == null ? '' : String(value));
    const siteHost = txt(SP.host) || txt(SP.brand) || 'lin-yizhou';
    const projectList = Array.isArray(SITE.projects) ? SITE.projects : [];
    const CMD_PROMPT =
      '<span class="tp-user">visitor</span><span class="tp-at">@</span><span class="tp-host">' + escHtml(siteHost) + '</span><span class="tp-path">:~$</span>';
    const history = [];
    let historyIndex = -1;
    let draft = '';

    // Boot animation: reveal the pre-rendered lines one by one.
    if (motionOK()) terminalOutput.classList.add('is-booting');

    function endBootAnimation() {
      if (terminalOutput.classList.contains('is-booting')) terminalOutput.classList.remove('is-booting');
    }

    function scrollOutputToBottom() {
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }

    function appendHtml(html, className) {
      const el = doc.createElement('div');
      if (className) el.className = className;
      el.innerHTML = html;
      terminalOutput.appendChild(el);
      return el;
    }

    function appendText(text, className) {
      const p = doc.createElement('p');
      if (className) p.className = className;
      p.textContent = text;
      terminalOutput.appendChild(p);
      return p;
    }

    function appendError(text) {
      const p = doc.createElement('p');
      const tag = doc.createElement('span');
      tag.className = 'term-err';
      tag.textContent = text;
      p.appendChild(tag);
      terminalOutput.appendChild(p);
      return p;
    }

    function echoCommand(command) {
      const p = doc.createElement('p');
      p.innerHTML = CMD_PROMPT + ' <span class="tp-cmd"></span>';
      p.querySelector('.tp-cmd').textContent = command;
      terminalOutput.appendChild(p);
    }

    const COMMANDS = {
      help() {
        const ids = projectList.map((p) => txt(p.id)).filter(Boolean);
        const idHint = ids.length ? '打开案例：' + escHtml(ids.join(' / ')) : '打开项目案例（暂无可用项目）';
        appendHtml(
          '<div class="term-help">' +
            '<p class="term-help-head"><span class="t-green">AVAILABLE COMMANDS</span> <span class="term-muted">— 输入后按 Enter</span></p>' +
            '<ul>' +
            '<li><code>whoami</code><span>快速认识我</span></li>' +
            '<li><code>skills</code><span>核心技能一览</span></li>' +
            '<li><code>projects</code><span>我做过哪些项目</span></li>' +
            '<li><code>open &lt;id&gt;</code><span>' + idHint + '</span></li>' +
            '<li><code>experience</code><span>工作与教育经历</span></li>' +
            '<li><code>contact</code><span>怎么联系我</span></li>' +
            '<li><code>clear</code><span>清空终端记录</span></li>' +
            '<li><code>sudo</code><span>试试看，但别抱太大期望</span></li>' +
            '</ul>' +
            '<p class="term-comment"># 小技巧：按 ↑ / ↓ 可以翻看历史命令</p>' +
          '</div>'
        );
      },

      whoami() {
        const tagline = [SP.taglinePrefix, SP.taglineHighlight, SP.taglineSuffix].map(txt).join('');
        const meta = [SP.role, SP.experienceShort, SP.locationShort].map(txt).filter(Boolean).join(' · ');
        appendHtml(
          '<p><span class="t-strong">' + escHtml(SP.name) + '</span> <span class="term-muted">/ ' + escHtml(SP.alias) + '</span></p>' +
            '<p><span class="term-arrow">→</span> ' + escHtml(meta) + '</p>' +
            '<p><span class="term-arrow">→</span> ' + escHtml(tagline) + '</p>' +
            '<p><span class="term-arrow">→</span> 状态：<span class="term-status">' + escHtml(SP.jobStatus) + '</span></p>',
          'term-block'
        );
      },

      skills() {
        const cats = Array.isArray(SK.categories) ? SK.categories : [];
        const rows = cats
          .map((cat) => {
            const items = (Array.isArray(cat.items) ? cat.items : []).map((item) => txt(item.name)).filter(Boolean).join(' · ');
            return '<p><span class="t-green">' + escHtml(cat.key || cat.kicker || 'skills') + '/</span> <span class="term-muted">' + escHtml(items) + '</span></p>';
          })
          .join('');
        appendHtml(rows + '<p class="term-comment"># 完整的技能树在下方 skills 区域 ↓</p>', 'term-block');
      },

      projects() {
        if (!projectList.length) {
          appendHtml('<p class="term-muted">暂无项目。可以打开页面上的后台添加。</p>', 'term-block');
          return;
        }
        const rows = projectList
          .map((p, i) => {
            return (
              '<p><span class="t-green">[' + String(i + 1).padStart(2, '0') + ']</span> <span class="t-strong">' + escHtml(p.title) +
              '</span> — ' + escHtml(p.subtitle) + ' <span class="term-muted">· ' + escHtml(p.year) + '</span></p>'
            );
          })
          .join('');
        const firstId = txt(projectList[0].id);
        appendHtml(rows + '<p class="term-comment"># 输入 open ' + escHtml(firstId) + ' 查看完整案例研究</p>', 'term-block');
      },

      experience() {
        const commits = Array.isArray(SE.commits) ? SE.commits : [];
        const rows = commits
          .map((c) => {
            return '<p><span class="t-amber">' + escHtml(c.date) + '</span>&nbsp;&nbsp; ' + escHtml(c.title) + ' <span class="term-muted">' + escHtml(c.org) + '</span></p>';
          })
          .join('');
        appendHtml(rows + '<p class="term-comment"># 完整履历与成果数据在下方 experience 区域 ↓</p>', 'term-block');
      },

      contact() {
        const channels = Array.isArray(SC.channels) ? SC.channels : [];
        let rows = '<p><span class="t-green">email</span>&nbsp;&nbsp; ' + escHtml(SC.email) + '</p>';
        channels.forEach((ch) => {
          rows += '<p><span class="t-green">' + escHtml(ch.key) + '</span>&nbsp;&nbsp; ' + escHtml(ch.value) + '</p>';
        });
        rows += '<p><span class="term-arrow">→</span> ' + escHtml(txt(SC.nextBefore) + txt(SC.nextLinkText) + txt(SC.nextAfter)) + '</p>';
        appendHtml(rows, 'term-block');
      },

      ls() {
        appendHtml(
          '<p><span class="t-green">about.md</span>&nbsp;&nbsp; <span class="t-sky">skills/</span>&nbsp;&nbsp; <span class="t-sky">projects/</span>&nbsp;&nbsp; <span class="t-green">experience.log</span>&nbsp;&nbsp; <span class="t-sky">contact.sh</span></p>',
          'term-block'
        );
      },

      date() {
        const now = new Date();
        let text;
        try {
          text = now.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            weekday: 'long',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          });
        } catch (error) {
          text = now.toString();
        }
        appendText(text, 'term-block');
      },

      echo() {
        appendText('echo: 这是一份简历，不是复读机。', 'term-muted');
      },

      sudo() {
        appendText('sudo: 抱歉，这里只有一份简历，没有 root 权限。', 'term-err');
        appendText('提示：试试输入 contact，或者直接点击「发邮件给我」。', 'term-muted');
      },

      exit() {
        appendHtml(
          '<p><span class="term-arrow">→</span> logout — 会话已结束，但页面还开着。</p>' +
            '<p class="term-comment"># 别急着走：往下看看项目，或者输入 contact 找我聊聊。</p>',
          'term-block'
        );
      },

      clear() {
        terminalOutput.innerHTML = '';
      }
    };

    function openProjectFromTerminal(id) {
      const ids = projectList.map((p) => txt(p.id)).filter(Boolean);
      const idTags = ids.length ? ids.map((pid) => '<span class="t-amber">' + escHtml(pid) + '</span>').join(' · ') : '<span class="term-muted">暂无项目</span>';
      const found = projectList.find((p) => txt(p.id).toLowerCase() === id);
      if (!found) {
        if (!id) {
          appendHtml(
            '<p class="term-err">open: 缺少项目名</p>' +
              '<p><span class="term-arrow">→</span> 可用 id：' + idTags + '</p>',
            'term-block'
          );
          return;
        }
        const p = doc.createElement('p');
        const err = doc.createElement('span');
        err.className = 'term-err';
        err.textContent = 'open: 未找到项目 ';
        const quoted = doc.createElement('span');
        quoted.className = 't-amber';
        quoted.textContent = '"' + id + '"';
        const rest = doc.createElement('span');
        rest.className = 'term-muted';
        rest.textContent = ' — 可用：' + (ids.join(' / ') || '暂无项目');
        p.append(err, quoted, rest);
        terminalOutput.appendChild(p);
        return;
      }
      const pid = txt(found.id);
      if (!doc.getElementById('case-' + pid)) {
        appendHtml(
          '<p><span class="term-arrow">→</span> <span class="t-amber">' + escHtml(found.title) +
            '</span> 暂未配置案例研究，请直接向下滚动查看项目卡片。</p>',
          'term-block'
        );
        return;
      }
      appendHtml(
        '<p><span class="term-arrow">→</span> 正在打开 <span class="t-amber">' +
          escHtml(found.title) +
          '</span> 的案例研究<span class="term-muted">…</span></p>',
        'term-block'
      );
      scrollOutputToBottom();
      window.setTimeout(
        () => {
          openCase(pid);
        },
        motionOK() ? 260 : 0
      );
    }

    function execute(rawCommand) {
      const raw = String(rawCommand || '').trim().replace(/\s+/g, ' ');
      if (!raw) return;
      const lower = raw.toLowerCase();

      // Any interaction skips the intro animation so results show immediately.
      endBootAnimation();
      terminalOutput.setAttribute('aria-live', 'polite');

      if (history[history.length - 1] !== raw) history.push(raw);
      historyIndex = -1;
      draft = '';

      echoCommand(raw);

      if (lower === 'clear' || lower === 'cls') {
        COMMANDS.clear();
        return;
      }

      const parts = lower.split(' ');
      const head = parts[0];

      if (head === 'open') {
        openProjectFromTerminal(parts[1] || '');
      } else if (lower === 'cat about.md') {
        COMMANDS.whoami();
      } else if (lower === 'cat profile.json') {
        appendText('{ "notice": "' + txt(SP.jobStatus) + '" }', 'term-block t-green');
      } else if (head === 'rm') {
        appendText('rm: 拒绝执行。这份简历还要留着找工作，而且我没有 root 权限。', 'term-err');
      } else if (head === 'cd') {
        appendText('cd: 这里就是我的主页，先别急着走 :)', 'term-muted');
      } else if (head === 'hello' || head === 'hi' || head === '你好' || head === '嗨') {
        appendText('你好！输入 whoami 先认识一下，或者直接输入 contact 找我聊聊。', 'term-block');
      } else if (head === 'hire' || head === 'hire-me' || head === 'hire_me') {
        const rows = Array.isArray(SC.matchRows) ? SC.matchRows : [];
        const summary = rows.map((r) => txt(r.label) + ' ' + txt(r.value)).join(' · ') || '候选人信息已加载';
        appendHtml(
          '<p><span class="term-arrow">→</span> <span class="t-amber">recruiter@' + escHtml(siteHost) + ':~/hire-me$ ./hire_me.sh --role "' + escHtml(SP.role) + '"</span></p>' +
            '<p><span class="term-ok">[ok]</span> ' + escHtml(summary) + '</p>' +
            '<p><span class="term-arrow">→</span> 下一步：输入 contact，或者直接发邮件到 ' + escHtml(SC.email) + '。</p>',
          'term-block'
        );
      } else if (head === 'echo') {
        COMMANDS.echo();
      } else if (Object.prototype.hasOwnProperty.call(COMMANDS, lower)) {
        COMMANDS[lower]();
      } else {
        appendError('zsh: command not found: ' + raw);
        appendText('输入 help 查看可用命令，或点击终端下方的快捷指令。', 'term-muted');
      }

      scrollOutputToBottom();
    }

    terminalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = terminalInput.value.trim();
      if (!value) return;
      execute(value);
      terminalInput.value = '';
    });

    terminalInput.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp') {
        if (!history.length) return;
        event.preventDefault();
        if (historyIndex === -1) {
          draft = terminalInput.value;
          historyIndex = history.length - 1;
        } else if (historyIndex > 0) {
          historyIndex -= 1;
        }
        terminalInput.value = history[historyIndex];
        window.requestAnimationFrame(() => {
          terminalInput.setSelectionRange(terminalInput.value.length, terminalInput.value.length);
        });
      } else if (event.key === 'ArrowDown') {
        if (historyIndex === -1) return;
        event.preventDefault();
        if (historyIndex < history.length - 1) {
          historyIndex += 1;
          terminalInput.value = history[historyIndex];
        } else {
          historyIndex = -1;
          terminalInput.value = draft;
        }
      } else if (event.key === 'Tab') {
        // Lightweight tab completion for command names.
        const value = terminalInput.value.toLowerCase();
        if (!value || value.includes(' ')) return;
        const candidates = ['help', 'whoami', 'skills', 'projects', 'open', 'experience', 'contact', 'clear', 'sudo', 'exit', 'ls', 'date'];
        const matches = candidates.filter((candidate) => candidate.indexOf(value) === 0);
        if (matches.length === 1) {
          event.preventDefault();
          terminalInput.value = matches[0];
        }
      } else if (event.key === 'l' && event.ctrlKey) {
        // Ctrl+L clears the screen, just like a real shell.
        event.preventDefault();
        terminalOutput.innerHTML = '';
      }
    });

    // Quick-command chips beneath the terminal
    $$('[data-cmd]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const command = chip.dataset.cmd || '';
        if (!command) return;
        execute(command);
        terminalInput.value = '';
      });
    });

    // Clicking empty space inside the output focuses the prompt (handy on desktop).
    terminalOutput.addEventListener('click', () => {
      if (canHover && !String(window.getSelection())) terminalInput.focus({ preventScroll: true });
    });
  }
})();
