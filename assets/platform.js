/* Reader 3.3.13 — one codebase for Android app, web (PWA) and desktop.
 * Detects the running platform, enables the wide layout on large
 * screens, captures the PWA install prompt, and adds desktop
 * keyboard shortcuts. No scripture or study data is changed here:
 * paragraph order (1st language above, 2nd below) and on-device
 * records stay exactly as the shared web code defines them. */
(function () {
  'use strict';
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  function detect(env) {
    env = env || {};
    var agent = env.userAgent || ua;
    if (env.electron || /Electron\//.test(agent)) return 'desktop';
    if (env.androidBridge || /; wv\)/.test(agent)) return 'android-app';
    if (env.standalone) return 'installed-web-app';
    return 'web';
  }
  var standalone = false;
  try {
    standalone = (typeof window !== 'undefined' && window.matchMedia &&
      window.matchMedia('(display-mode: standalone)').matches) ||
      (typeof navigator !== 'undefined' && navigator.standalone === true);
  } catch (e) { standalone = false; }
  var platform = detect({
    electron: typeof window !== 'undefined' && !!window.LDSDesktop,
    androidBridge: typeof window !== 'undefined' &&
      !!(window.Android || window.LDSAndroid),
    standalone: standalone
  });
  var deferredInstall = null;
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredInstall = event;
      document.body && document.body.classList.add('can-install');
    });
    window.addEventListener('appinstalled', function () {
      deferredInstall = null;
      document.body && document.body.classList.remove('can-install');
    });
  }
  function installApp() {
    if (!deferredInstall) return Promise.resolve('unavailable');
    var prompt = deferredInstall;
    deferredInstall = null;
    prompt.prompt();
    return prompt.userChoice.then(function (choice) {
      return choice && choice.outcome ? choice.outcome : 'dismissed';
    }).catch(function () { return 'dismissed'; });
  }
  function isTyping(target) {
    if (!target) return false;
    var tag = (target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' ||
      target.isContentEditable === true;
  }
  function shortcutAction(event) {
    if (!event || event.altKey) return null;
    var key = String(event.key || '').toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'k') return 'search';
    if ((event.ctrlKey || event.metaKey) && key === 'h') return 'home';
    if ((event.ctrlKey || event.metaKey) && key === ',') return 'settings';
    if (event.ctrlKey || event.metaKey) return null;
    if (key === 'escape') return 'close';
    if (key === '/') return 'search';
    return null;
  }
  function runShortcut(action) {
    if (action === 'search' && typeof window.sbGo === 'function') window.sbGo('search');
    else if (action === 'home' && typeof window.goHome === 'function') window.goHome();
    else if (action === 'settings' && typeof window.sbGo === 'function') window.sbGo('settings');
    else if (action === 'close' && typeof window.closeSidebar === 'function') window.closeSidebar();
    else return false;
    return true;
  }
  function apply() {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.add('platform-' + platform);
    document.body.dataset.platform = platform;
    if (platform === 'desktop' || platform === 'installed-web-app') {
      document.body.classList.add('platform-installed');
    }
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', apply);
    } else apply();
    document.addEventListener('keydown', function (event) {
      if (isTyping(event.target) && event.key !== 'Escape') return;
      var action = shortcutAction(event);
      if (action && runShortcut(action)) event.preventDefault();
    });
  }
  var api = {
    version: '3.3.13',
    platform: platform,
    detect: detect,
    installApp: installApp,
    canInstall: function () { return !!deferredInstall; },
    shortcutAction: shortcutAction,
    isTyping: isTyping
  };
  if (typeof window !== 'undefined') {
    window.LDSPlatform = api;
    window.installApp = installApp;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
