// src/dev.tsx: the remote's own page, for development: the prototype mounted the way a host mounts it.
import { mount } from './mount';
import { localeOr } from './strings';

const el = document.getElementById('root');
if (el) {
  const q = new URLSearchParams(location.search);
  document.title = 'TM Mob trading assistant (concept)';
  const main = document.createElement('main');
  const h1 = document.createElement('h1');
  h1.textContent = 'TM Mob trading assistant (concept)';
  h1.style.cssText = 'font: 600 1.5rem system-ui; margin: 1rem';
  el.replaceWith(main);
  main.append(h1, el);
  mount(el, {
    locale: localeOr(q.get('locale') ?? 'en'),
    start: q.get('start') === 'control' ? 'control' : 'setup',
    theme: q.get('theme') === 'brand' ? 'brand' : 'wireframe',
  });
}
