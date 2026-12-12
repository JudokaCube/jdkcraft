/* Content stays visible if animation or observation is unavailable. */
(() => {
 'use strict';
 const root = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const running = new Set();
 const active = new WeakMap();
 function enter(el, delay = 0, duration = 520) {
  if (reduced.matches || !el.animate) return;
  active.get(el)?.cancel();
  el.classList.add('motion-reveal');
  const animation = el.animate([{opacity:0,translate:'0 16px',scale:'.985'},{opacity:1,translate:'0 -1px',scale:'1',offset:.8},{opacity:1,translate:'0 0',scale:'1'}], {duration,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});
  running.add(animation);
  active.set(el, animation);
  animation.finished.catch(() => {}).finally(() => running.delete(animation));
 }
 const candidates = document.querySelectorAll('.dash-hero,.dragons-hero,.tile,.docs-guide,.skye-legal-section,.dragons-toolbar,.link-card');
 if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
   let delay = 0;
   entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    enter(entry.target, delay); delay = Math.min(delay + 55, 165);
    observer.unobserve(entry.target);
    if (entry.target.matches('.link-card')) {
      entry.target.querySelectorAll('.link-row').forEach((row, i) => enter(row, 90 + i * 45, 440));
    }
   });
  }, {threshold:.08});
  candidates.forEach(el => observer.observe(el));
 }
 reduced.addEventListener('change', () => { if (reduced.matches) running.forEach(animation => animation.cancel()); });
 let themeTimer;
 const toggle = document.getElementById('themeToggle');
 function labelTheme() {
  if (toggle) toggle.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
 }
 labelTheme();
 new MutationObserver(labelTheme).observe(root, {attributes:true,attributeFilter:['data-theme']});
 toggle?.addEventListener('click', () => {
  clearTimeout(themeTimer);
  root.classList.add('theme-changing');
  const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = theme;
  try { localStorage.setItem('jdkcube-theme', theme); } catch (_) {}
  themeTimer = setTimeout(() => root.classList.remove('theme-changing'), 450);
 }, true);
 document.addEventListener('visibilitychange', () => root.classList.toggle('page-hidden', document.hidden));
 // Animate only visible result cards; never move the search controls or entire list.
 document.querySelectorAll('#dragonsGrid,#commandsList').forEach(list => {
  new MutationObserver(() => {
   if (reduced.matches) return;
   const bounds = list.getBoundingClientRect();
   if (bounds.top > innerHeight || bounds.bottom < 0) return;
   let index = 0;
   for (const card of list.children) {
    const rect = card.getBoundingClientRect();
    if (rect.top > innerHeight || index >= 12) break;
    if (rect.bottom < 0) continue;
    active.get(card)?.cancel();
    const animation = card.animate([{opacity:.35,translate:'0 5px'},{opacity:1,translate:'0 0'}], {duration:180,delay:index++ * 15,easing:'ease-out'});
    active.set(card, animation); running.add(animation);
    animation.finished.catch(() => {}).finally(() => running.delete(animation));
   }
  }).observe(list, {childList:true});
 });
 const dialogs = new MutationObserver(records => records.forEach(({target}) => {
  if (target.classList.contains('open')) enter(target.querySelector('.modal-box') || target);
 }));
 document.querySelectorAll('.modal-overlay').forEach(el => dialogs.observe(el, {attributes:true,attributeFilter:['class']}));
})();
