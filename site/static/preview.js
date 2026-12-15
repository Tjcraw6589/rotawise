(() => {
  const field = id => document.getElementById(id);
  const pattern = field('pattern');
  const first = field('first');
  const target = field('target');
  const week = field('week');
  const key = field('key');
  const dayMs = 86400000;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const format = options => new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
  const weekday = format({ weekday: 'short' });
  const date = format({ month: 'short', day: 'numeric' });
  first.valueAsNumber = target.valueAsNumber = today;

  function refresh() {
    const option = pattern.selectedOptions[0];
    const cycle = option.dataset.cycle.split(',');
    const printable = field('printable');
    printable.href = 'rotations/' + option.value + '/';
    printable.textContent = 'View printable ' + option.textContent + ' calendars';
    week.replaceChildren();
    if (!first.validity.valid || !target.validity.valid) {
      key.textContent = 'Choose two valid dates to see your week.';
      return;
    }
    // Date input values count UTC days even when a local clock changes.
    const offset = (target.valueAsNumber - first.valueAsNumber) / dayMs;
    for (let i = 0; i < 7; i++) {
      const time = target.valueAsNumber + i * dayMs;
      const status = cycle[((offset + i) % cycle.length + cycle.length) % cycle.length];
      const tile = document.createElement('div');
      tile.className = status === 'Off' ? 'off' : status === 'Ends' ? 'ends' : 'duty';
      const stamp = document.createElement('span');
      const label = document.createElement('b');
      stamp.textContent = date.format(time);
      label.textContent = status;
      tile.append(weekday.format(time), stamp, label);
      week.append(tile);
    }
    key.textContent = 'The cycle starts with ' + (cycle[0] === 'Night' ? 'a night shift.' :
      cycle[0] === 'Day' ? 'a day shift.' : option.value === '48-96' ? 'a 48 hour tour.' : 'a 24 hour tour.') +
      (cycle.includes('Ends') ? ' “Ends” means a shift from the previous day finishes that morning.' : '');
  }
  for (const control of [pattern, first, target]) control.addEventListener('input', refresh);
  refresh();
  field('check').hidden = false;
})();
