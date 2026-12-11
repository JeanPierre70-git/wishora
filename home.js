(() => {
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const load = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const params = new URLSearchParams(location.search);
  let language = params.get('lang') === 'en' ? 'en' : 'fr';
  const toggle = document.getElementById('languageToggle');
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme; store('wishora-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) { btn.textContent = theme === 'dark' ? (language === 'fr' ? 'Mode clair' : 'Light mode') : (language === 'fr' ? 'Mode sombre' : 'Dark mode'); btn.setAttribute('aria-label', btn.textContent); }
  }
  function applyLanguage() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-fr][data-en]').forEach(el => { const v = el.dataset[language]; if (v !== undefined) el.innerHTML = v; });
    if (toggle) toggle.textContent = language === 'fr' ? 'EN' : 'FR';
    applyTheme(document.documentElement.dataset.theme || 'light');
  }
  toggle?.addEventListener('click', () => { language = language === 'fr' ? 'en' : 'fr'; applyLanguage(); });
  document.getElementById('themeToggle')?.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  document.querySelectorAll('[data-category]').forEach(b => b.addEventListener('click', () => { location.href = `creer.html?cat=${encodeURIComponent(b.dataset.category)}&lang=${language}`; }));
  document.querySelectorAll('a[data-fr][href^="creer"]').forEach(a => a.href += `?lang=${language}`);
  document.getElementById('currentYear').textContent = new Date().getFullYear();
  applyTheme(load('wishora-theme') || 'light'); applyLanguage();
})();
