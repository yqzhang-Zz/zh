(() => {
  'use strict';

  // 1 = 坐姿，2 = 站姿。A 椭圆，B 微圆角竖幅，C 圆角肖像，D 圆角方形，E 正圆。
  // 以后调整随机范围，只需改下面这一行。每个组合等概率，允许连续重复。
  const choices = ['1A', '1B', '1C', '1D', '1E', '2A', '2C', '2D', '2E'];

  const script = document.currentScript;
  const picture = script.parentElement;
  const key = 'yqzhang.portrait.v1';
  const read = () => {
    try { return sessionStorage.getItem(key); } catch (_) { return null; }
  };
  const home = path => /^\/(?:zh\/?)?(?:index\.html)?$/.test(path);
  const profile = path => /^\/(?:zh(?:-news|-publications|-OMG)?\/?)?(?:index\.html)?$/i.test(path);

  // A new visit or a home-page refresh draws again. Normal navigation keeps the pair.
  function keepCurrent() {
    const nav = window.performance?.getEntriesByType?.('navigation')?.[0];
    if (nav?.type === 'reload') return !home(location.pathname);
    if (nav?.type === 'back_forward') return true;
    if (!document.referrer) return false;
    const from = new URL(document.referrer);
    return from.origin === location.origin && profile(from.pathname)
      && !(home(location.pathname) && from.pathname === location.pathname);
  }

  const source = picture.querySelector('source');
  function show(id) {
    picture.dataset.frame = id[1];
    source.srcset = new URL(id[0] + '.webp', script.src).href;
  }

  const last = read();
  const id = choices.includes(last) && keepCurrent()
    ? last : choices[Math.floor(Math.random() * choices.length)];
  show(id);
  try { sessionStorage.setItem(key, id); } catch (_) { /* Storage is optional. */ }

  // If a new asset is unavailable, use the existing local profile image once.
  picture.addEventListener('error', function fallback(event) {
    if (event.target.tagName !== 'IMG') return;
    picture.removeEventListener('error', fallback, true);
    picture.dataset.frame = 'A';
    source.remove();
  }, true);

  window.addEventListener('pageshow', event => {
    if (!event.persisted || !source.isConnected) return;
    const active = read();
    if (choices.includes(active)) show(active);
  });
})();
