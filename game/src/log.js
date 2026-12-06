import { SITES, accent } from './sites.js';

const feed = document.querySelector('#feed');
const card = document.querySelector('#discovery');
const close = document.querySelector('#dismiss');
const traceButton = document.querySelector('#follow');

export function record(state, name, message, target) {
  state.messages.unshift({ name, message, target });
  state.messages.length = Math.min(state.messages.length, 40);
  state.logDirty = true;
}

export function refreshLog(state, choose) {
  if (state.logDirty) {
    feed.replaceChildren();
    for (const entry of state.messages.slice(0, state.history ? 40 : 2)) {
      const row = document.createElement('div');
      row.className = 'entry';
      const title = document.createElement('strong');
      title.textContent = entry.name;
      const line = document.createElement('span');
      line.textContent = entry.message;
      row.append(title, line);
      if (entry.target !== undefined) {
        const jump = document.createElement('button');
        jump.textContent = 'TRACE ↗ ' + SITES[entry.target].name;
        jump.addEventListener('click', () => choose(entry.target));
        row.append(jump);
      }
      feed.append(row);
    }
    state.logDirty = false;
  }
  if (card.dataset.name === (state.card?.name ?? '')) return;
  card.dataset.name = state.card?.name ?? '';
  card.hidden = !state.card;
  if (!state.card) return;
  card.style.setProperty('--artifact', accent[state.card.kind]);
  card.querySelector('h2').textContent = state.card.name;
  card.querySelector('p').textContent = state.card.story;
  card.querySelector('.class').textContent = state.card.kind === 'relay' ? 'RELAY DATA' : 'SURVEY RECORD / ' + state.card.kind.toUpperCase();
  traceButton.hidden = state.card.next === undefined;
  if (!traceButton.hidden) {
    traceButton.textContent = 'TRACE ↗ ' + SITES[state.card.next].name;
    traceButton.onclick = () => { choose(state.card.next); state.card = null; };
  }
  close.onclick = () => { state.card = null; };
}
