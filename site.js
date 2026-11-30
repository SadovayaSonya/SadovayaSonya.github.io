function updateCarousel(panel) {
  const track = panel.querySelector('.card-track');
  const cardSize = track.children[1].offsetLeft - track.children[0].offsetLeft;
  if (!cardSize) return;
  const total = track.children.length;
  const visible = Math.max(1, Math.round(track.clientWidth / cardSize));
  const first = Math.min(total - visible, Math.max(0, Math.round(track.scrollLeft / cardSize)));
  const range = visible === 1 ? String(first + 1) : (first + 1) + '–' + (first + visible);
  const counter = panel.querySelector('.card-count');
  const label = range + ' из ' + total;
  if (counter.textContent !== label) counter.textContent = label;
  panel.querySelector('[data-step="-1"]').disabled = track.scrollLeft <= 1;
  panel.querySelector('[data-step="1"]').disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
}

for (const list of document.querySelectorAll('[role="tablist"]')) {
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  function selectTab(selected) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.hidden = !active;
      if (active && panel.classList.contains('career-panel')) {
        panel.querySelector('.card-track').scrollLeft = 0;
        updateCarousel(panel);
      }
    }
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const previous = (index + tabs.length - 1) % tabs.length;
      const next = (index + 1) % tabs.length;
      const keys = {ArrowLeft: previous, ArrowRight: next, Home: 0, End: tabs.length - 1};
      if (list.classList.contains('stage-list') && matchMedia('(max-width:680px)').matches) {
        keys.ArrowUp = previous;
        keys.ArrowDown = next;
      }
      const target = tabs[keys[event.key]];
      if (!target) return;
      event.preventDefault();
      target.focus();
      selectTab(target);
    });
  }
}

const resizeObserver = new ResizeObserver((entries) => {
  for (const {target} of entries) {
    const panel = target.closest('.career-panel');
    if (!panel.hidden) updateCarousel(panel);
  }
});
for (const panel of document.querySelectorAll('.career-panel')) {
  const track = panel.querySelector('.card-track');
  resizeObserver.observe(track);
  track.addEventListener('scroll', () => updateCarousel(panel), {passive: true});
  for (const button of panel.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => {
      const cardSize = track.children[1].offsetLeft - track.children[0].offsetLeft;
      track.scrollBy({left: Number(button.dataset.step) * cardSize,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
  }
  if (!panel.hidden) updateCarousel(panel);
}
