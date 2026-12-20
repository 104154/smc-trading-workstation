const canvas = document.querySelector('#chart');
const ctx = canvas.getContext('2d');

function resizeChart() {
  const rect = canvas.parentElement.getBoundingCanvasRect?.() || canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, rect.width * dpr);
  canvas.height = Math.max(1, rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawChart();
}

function pseudoCandles(count = 92) {
  let close = 62400;
  const candles = [];
  for (let i = 0; i < count; i++) {
    const trend = i > 42 ? 74 : i > 18 ? 38 : 18;
    const wave = Math.sin(i * .38) * 210 + Math.cos(i * .17) * 130;
    const open = close;
    close = open + trend + wave * .28 + (Math.random() - .45) * 260;
    const high = Math.max(open, close) + 140 + Math.random() * 480;
    const low = Math.min(open, close) - 140 - Math.random() * 420;
    candles.push({ open, high, low, close, volume: 40 + Math.random() * 100 });
  }
  return candles;
}

const candles = pseudoCandles();

function drawChart() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#0b1018';
  ctx.fillRect(0, 0, w, h);

  const pad = { l: 18, r: 66, t: 18, b: 32 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;
  const lows = candles.map(c => c.low);
  const highs = candles.map(c => c.high);
  const min = Math.min(...lows) - 800;
  const max = Math.max(...highs) + 800;
  const y = price => pad.t + (max - price) / (max - min) * ph;
  const bw = pw / candles.length;

  ctx.font = '10px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 5; i++) {
    const yy = pad.t + ph * i / 5;
    ctx.strokeStyle = 'rgba(142,154,170,.09)';
    ctx.beginPath();
    ctx.moveTo(pad.l, yy);
    ctx.lineTo(w - pad.r, yy);
    ctx.stroke();
    const price = max - (max - min) * i / 5;
    ctx.fillStyle = '#718096';
    ctx.fillText(price.toLocaleString('en-US', { maximumFractionDigits: 0 }), w - pad.r + 8, yy);
  }

  const poc = 66640;
  [65080, poc, 69250].forEach((price, i) => {
    const yy = y(price);
    ctx.setLineDash(i === 1 ? [3, 5] : [6, 5]);
    ctx.strokeStyle = i === 1 ? '#e8b84d' : 'rgba(142,154,170,.32)';
    ctx.beginPath();
    ctx.moveTo(pad.l, yy);
    ctx.lineTo(w - pad.r, yy);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  const fvgTop = y(68420);
  const fvgBot = y(67820);
  ctx.fillStyle = 'rgba(154,135,239,.12)';
  ctx.fillRect(pad.l + pw * .58, fvgTop, pw * .21, fvgBot - fvgTop);
  ctx.strokeStyle = 'rgba(154,135,239,.28)';
  ctx.strokeRect(pad.l + pw * .58, fvgTop, pw * .21, fvgBot - fvgTop);

  candles.forEach((c, i) => {
    const xx = pad.l + i * bw + bw / 2;
    const up = c.close >= c.open;
    ctx.strokeStyle = up ? '#38c6a2' : '#ef6a70';
    ctx.fillStyle = up ? '#38c6a2' : '#ef6a70';
    ctx.beginPath();
    ctx.moveTo(xx, y(c.high));
    ctx.lineTo(xx, y(c.low));
    ctx.stroke();
    ctx.fillRect(xx - Math.max(1.5, bw * .28), y(Math.max(c.open, c.close)), Math.max(3, bw * .56), Math.max(2, Math.abs(y(c.open) - y(c.close))));
  });

  ctx.fillStyle = '#718096';
  ctx.textAlign = 'center';
  for (let i = 0; i < 7; i++) {
    const xx = pad.l + pw * i / 6;
    ctx.fillText(['10:00','12:00','14:00','16:00','18:00','20:00','22:00'][i], xx, h - 12);
  }
}

function updateClock() {
  document.querySelector('#clock').textContent = new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).format(new Date());
}
setInterval(updateClock, 1000);
updateClock();

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  tab.classList.add('active');
  document.querySelector(`#${tab.dataset.panel}`).classList.add('active');
}));

document.querySelectorAll('.tf, .tool').forEach(button => button.addEventListener('click', () => {
  const group = button.classList.contains('tf') ? '.tf' : '.tool';
  document.querySelectorAll(group).forEach(b => b.classList.remove('active'));
  button.classList.add('active');
}));

function calculateRisk() {
  const entry = Number(document.querySelector('#entry').value);
  const stop = Number(document.querySelector('#stop').value);
  const target = Number(document.querySelector('#target').value);
  const account = Number(document.querySelector('#account').value);
  const riskPct = Number(document.querySelector('#risk').value);
  const riskPerUnit = Math.abs(entry - stop);
  const rewardPerUnit = Math.abs(target - entry);
  if (!entry || !riskPerUnit) return;
  const rr = rewardPerUnit / riskPerUnit;
  const riskAmount = account * riskPct / 100;
  const size = riskAmount / riskPerUnit;
  document.querySelector('#rr').textContent = `1 : ${rr.toFixed(2)}`;
  document.querySelector('#riskAmount').textContent = `$${riskAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  document.querySelector('#positionSize').textContent = `${size.toFixed(4)} BTC`;
}

document.querySelectorAll('#risk, #entry, #stop, #target, #account').forEach(input =>
  input.addEventListener('input', calculateRisk)
);

document.querySelector('#addTrade').addEventListener('click', () => {
  const list = document.querySelector('#tradeList');
  const card = document.createElement('article');
  card.className = 'trade';
  card.innerHTML = '<div><strong>待輸入品種</strong><span class="trade-long">LONG</span></div><p>進場與停損待填寫</p><div class="trade-foot"><span>剛剛新增</span><strong>—</strong></div>';
  list.prepend(card);
});

window.addEventListener('resize', () => requestAnimationFrame(resizeChart));
const observer = new ResizeObserver(() => requestAnimationFrame(resizeChart));
observer.observe(canvas.parentElement);
