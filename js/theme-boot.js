(function () {
  var html = document.documentElement;
  var stored = localStorage.getItem('theme');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var theme = stored || (prefersDark ? 'dark' : 'light');
  if (theme === 'light') html.setAttribute('data-theme', 'light');

  function updateIcon(t) {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.innerHTML = t === 'light'
      ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    btn.setAttribute('title', t === 'light' ? '切換為深色模式' : '切換為淺色模式');
  }

  function ensurePlatformNavigation() {
    if (document.querySelector('[data-choulegal-platform-nav]')) return;
    var links = [
      ['https://inheritance.choulegal.com/', '民事財產'],
      ['https://labor.choulegal.com/', '勞動權益'],
      ['https://consumer.choulegal.com/', '消費爭議'],
      ['https://rental.choulegal.com/', '租屋權益'],
      ['https://people.choulegal.com/public-servant.html', '公職教師'],
      ['https://criminal.choulegal.com/', '刑事權益']
    ];
    var nav = document.createElement('nav');
    nav.className = 'choulegal-platform-nav';
    nav.dataset.choulegalPlatformNav = 'true';
    nav.setAttribute('aria-label', '六大法律權益平台');
    nav.innerHTML = links.map(function (item) {
      var current = new URL(item[0]).hostname === window.location.hostname;
      return '<a href="' + item[0] + '"' + (current ? ' aria-current="page"' : '') + '>' + item[1] + '</a>';
    }).join('');
    var style = document.createElement('style');
    style.textContent = '.choulegal-platform-nav{display:flex;gap:6px;overflow-x:auto;padding:8px max(16px,calc((100% - 920px)/2));border-bottom:1px solid var(--border,#d8d2c5);background:var(--paper,#fff);scrollbar-width:thin}.choulegal-platform-nav a{display:inline-flex;min-height:44px;align-items:center;padding:0 12px;border-radius:999px;color:var(--ink,#334155);font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}.choulegal-platform-nav a[aria-current=page]{background:var(--ink,#17243a);color:var(--paper,#fff)}.choulegal-platform-nav a:focus-visible{outline:3px solid var(--gold,#bd8b2b);outline-offset:2px}[data-theme=dark] .choulegal-platform-nav a:not([aria-current=page]){color:#dbe4f0}@media print{.choulegal-platform-nav{display:none}}';
    document.head.appendChild(style);
    var header = document.querySelector('body > header');
    if (header) header.insertAdjacentElement('afterend', nav);
    else document.body.insertAdjacentElement('afterbegin', nav);
  }

  function ensureControlNames(root) {
    var controls = (root || document).querySelectorAll
      ? (root || document).querySelectorAll('input, select, textarea')
      : [];
    Array.prototype.forEach.call(controls, function (control) {
      if (control.getAttribute('aria-label') || control.getAttribute('aria-labelledby')) return;
      if (control.id && document.querySelector('label[for="' + CSS.escape(control.id) + '"]')) return;
      var wrappingLabel = control.closest('label');
      if (wrappingLabel && wrappingLabel.textContent.trim()) return;
      var group = control.closest(
        '.field-group, .input-group, .form-group, .input-row, .select-wrap, td, section'
      );
      if (group && group.classList.contains('select-wrap')) group = group.parentElement;
      var label = group && group.querySelector('label, .field-label, .input-label, .card-title');
      var name = label && label.textContent.replace(/\s+/g, ' ').trim();
      if (!name) {
        name = control.getAttribute('placeholder') ||
          control.getAttribute('name') ||
          control.id ||
          (control.tagName === 'SELECT' ? '請選擇項目' : '請輸入資料');
      }
      control.setAttribute('aria-label', name);
    });
  }

  function enhanceClickTargets(root) {
    var selector = '[onclick]:not(button):not(a):not(input):not(select):not(textarea):not(label):not(summary)';
    var targets = (root || document).querySelectorAll ? (root || document).querySelectorAll(selector) : [];
    Array.prototype.forEach.call(targets, function (target) {
      if (target.dataset.keyboardClickReady === 'true') return;
      target.dataset.keyboardClickReady = 'true';
      if (!target.hasAttribute('role')) target.setAttribute('role', 'button');
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '0');
      target.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        target.click();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensurePlatformNavigation();
    var btn = document.getElementById('themeToggle');
    if (btn) {
      updateIcon(html.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
      btn.addEventListener('click', function () {
        html.classList.add('theme-transitioning');
        var current = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        if (current === 'light') html.setAttribute('data-theme', 'light');
        else html.removeAttribute('data-theme');
        localStorage.setItem('theme', current);
        updateIcon(current);
        setTimeout(function () { html.classList.remove('theme-transitioning'); }, 350);
      });
    }
    ensureControlNames(document);
    enhanceClickTargets(document);
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        Array.prototype.forEach.call(mutation.addedNodes, function (node) {
          if (node.nodeType === 1) {
            ensureControlNames(node);
            enhanceClickTargets(node);
          }
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  });
})();
