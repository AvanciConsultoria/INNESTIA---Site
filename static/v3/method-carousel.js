'use strict';
(() => {
  const root = document.querySelector('[data-method-carousel]');
  if (!root) return;
  const nav = root.querySelector('.method-nav');
  const stage = root.querySelector('.steps');
  const tabs = [...(nav?.querySelectorAll('a[href^="#"]') ?? [])];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (!stage || tabs.length !== 4 || !panels.every(panel => panel?.parentElement === stage)) return;

  const flow = root.querySelector('.method-flow');
  const counter = root.querySelector('.method-count');
  const next = root.querySelector('.method-next');
  const tip = root.querySelector('.method-swipe-tip');
  const names = panels.map(panel => panel.querySelector('.step-tag').textContent.trim());

  nav.setAttribute('role', 'tablist');
  nav.setAttribute('data-carousel-tabs', '');
  tabs.forEach((tab, index) => {
    tab.id = 'metodo-passo-' + (index + 1);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    tab.removeAttribute('aria-current');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
  });

  let active = 0;
  function select(index, { focus = false, updateUrl = false } = {}) {
    active = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const control = i === active;
      tab.setAttribute('aria-selected', String(control));
      tab.tabIndex = control ? 0 : -1;
      const panel = panels[i];
      const position = (i - active + panels.length) % panels.length;
      panel.dataset.position = ['front', 'right', 'back', 'left'][position];
      panel.inert = !control;
      if (control) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
    if (counter) counter.textContent = 'Etapa ' + (active + 1) + ' de ' + tabs.length;
    if (next) next.textContent = active < tabs.length - 1
      ? 'Próxima etapa: ' + names[active + 1] : 'Voltar ao início: ' + names[0];
    if (focus) tabs[active].focus({ preventScroll: true });
    if (updateUrl) {
      const url = new URL(location.href);
      url.hash = tabs[active].hash;
      history.replaceState(history.state, '', url);
    }
  }

  function syncHash() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (index >= 0) select(index);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      select(index, { updateUrl: true });
    });
    tab.addEventListener('keydown', event => {
      const destination = { ArrowRight: active + 1, ArrowDown: active + 1,
        ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: tabs.length - 1 };
      if (event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        select(index, { updateUrl: true });
        return;
      }
      if (!Object.hasOwn(destination, event.key)) return;
      event.preventDefault();
      select(destination[event.key], { focus: true, updateUrl: true });
    });
  });

  next?.addEventListener('click', () => select(active + 1, { updateUrl: true }));
  if (flow && next) flow.hidden = false;

  if ('PointerEvent' in window) {
    let touch = null;
    const reset = () => { touch = null; };
    stage.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return;
      if (!event.isPrimary) {
        reset();
        return;
      }
      if (event.target.closest('a, button, input, select, textarea')) return;
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }, { passive: true });
    stage.addEventListener('pointercancel', reset, { passive: true });
    stage.addEventListener('pointerup', event => {
      if (!touch || touch.id !== event.pointerId) return;
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      reset();
      if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      const destination = active + (dx < 0 ? 1 : -1);
      if (destination >= 0 && destination < tabs.length) select(destination, { updateUrl: true });
    }, { passive: true });
    root.classList.add('method-gesture-ready');
    if (tip) tip.hidden = false;
  }

  select(0);
  syncHash();
  root.classList.add('method-carousel-ready');
  addEventListener('hashchange', syncHash);
  addEventListener('popstate', syncHash);
})();
