function logLine(message, seconds) {
  const item = document.createElement('li');
  const time = document.createElement('time');
  const mins = Math.floor(seconds / 60);
  time.textContent = String(mins).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  item.append(time, message);
  return item;
}

export function makeLog(list, history) {
  return function report(message, seconds = 0) {
    const item = logLine(message, Math.floor(seconds));
    list.prepend(item);
    history.prepend(item.cloneNode(true));
    if (list.children.length > 2) list.lastElementChild.remove();
  };
}
