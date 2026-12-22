/* 화면이 깜빡이지 않게 가장 먼저 밝기를 정한다. 값: system, light, dark */
(function () {
  var q = matchMedia('(prefers-color-scheme: dark)');
  function read() { try { return JSON.parse(localStorage.getItem('pi-theme')) || 'system'; } catch (e) { return 'system'; } }
  function apply() { var m = read(), d = m === 'dark' || (m === 'system' && q.matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; var t = document.querySelector('meta[name=theme-color]'); if (t) t.content = d ? '#10131d' : '#1a3fd0'; }
  window.Theme = { get: read, set: function (m) { try { localStorage.setItem('pi-theme', JSON.stringify(m)); } catch (e) {} apply(); } };
  q.addEventListener('change', apply); addEventListener('storage', apply); apply();
})();
