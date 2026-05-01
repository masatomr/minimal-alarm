const clockEl   = document.getElementById('clock');
const alarmTimeEl = document.getElementById('alarmTime');
const setBtn     = document.getElementById('setBtn');
const alarmList  = document.getElementById('alarmList');
const overlay    = document.getElementById('overlay');
const ringLabel  = document.getElementById('ringLabel');
const stopBtn    = document.getElementById('stopBtn');
const beep       = document.getElementById('beep');

let alarms = [];
let ringing = false;

function pad(n) {
  return String(n).padStart(2, '0');
}

function tick() {
  const now = new Date();
  const hh = pad(now.getHours());
  const mm = pad(now.getMinutes());
  const ss = pad(now.getSeconds());
  clockEl.textContent = `${hh}:${mm}:${ss}`;

  if (!ringing) {
    const current = `${hh}:${mm}`;
    alarms.forEach(a => {
      if (!a.fired && a.time === current && ss === '00') {
        a.fired = true;
        ring(a.time);
      }
    });
  }
}

function ring(time) {
  ringing = true;
  ringLabel.textContent = `${time} のアラーム！`;
  overlay.classList.remove('hidden');
  beep.play().catch(() => {
    // autoplay blocked — visual-only fallback
  });
}

function stop() {
  ringing = false;
  overlay.classList.add('hidden');
  beep.pause();
  beep.currentTime = 0;
}

function addAlarm() {
  const time = alarmTimeEl.value;
  if (!time) return;

  if (alarms.find(a => a.time === time)) {
    alarmTimeEl.value = '';
    return;
  }

  const alarm = { time, fired: false };
  alarms.push(alarm);
  alarms.sort((a, b) => a.time.localeCompare(b.time));
  render();
  alarmTimeEl.value = '';
}

function removeAlarm(time) {
  alarms = alarms.filter(a => a.time !== time);
  render();
}

function render() {
  alarmList.innerHTML = '';
  alarms.forEach(a => {
    const item = document.createElement('div');
    item.className = 'alarm-item' + (a.fired ? '' : ' active');

    const timeSpan = document.createElement('span');
    timeSpan.textContent = a.time;

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = '✕';
    del.onclick = () => removeAlarm(a.time);

    item.appendChild(timeSpan);
    item.appendChild(del);
    alarmList.appendChild(item);
  });
}

setBtn.addEventListener('click', addAlarm);
alarmTimeEl.addEventListener('keydown', e => { if (e.key === 'Enter') addAlarm(); });
stopBtn.addEventListener('click', stop);

setInterval(tick, 1000);
tick();
