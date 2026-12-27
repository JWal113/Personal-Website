const $ = (s) => document.querySelector(s);

/* Chart readout. The polygons hold the data: x is days since April 23, 2024, y is dollars. */
const points = (s) => [...$(s).points].slice(1, -1); // first and last points only close the shape
const high = points('#band .max');
const low = points('#band .min');
const day = $('#day');
const cursor = $('.cursor');

function showDay(x) {
  let i = 0;
  high.forEach((p, k) => { if (Math.abs(p.x - x) < Math.abs(high[i].x - x)) i = k; });
  const date = new Date(Date.UTC(2024, 3, 23 + high[i].x))
    .toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
  $('#dayOut').textContent = `${date}: $${low[i].y.toFixed(2)} to $${high[i].y.toFixed(2)}`;
  day.setAttribute('aria-valuetext', $('#dayOut').textContent);
  day.value = x;
  cursor.style.left = `${high[i].x / 364 * 100}%`;
}
day.addEventListener('input', () => showDay(+day.value));
$('.chart .plot svg').addEventListener('pointermove', (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  showDay((e.clientX - box.left) / box.width * 364);
});
showDay(0);

/* Volatility effect, from the paper: exp(0.295 × points) − 1 */
const iv = $('#iv');
iv.addEventListener('input', () => {
  const n = +iv.value;
  const pct = Math.round((Math.exp(0.295 * n) - 1) * 100);
  $('#ivOut').textContent = `${n < 0 ? '−' : n ? '+' : ''}${Math.abs(pct)}%`;
  $('#ivLabel').textContent = n ? `${Math.abs(n)} point${Math.abs(n) > 1 ? 's' : ''} ${n < 0 ? 'less' : 'more'}` : 'no change in';
  iv.setAttribute('aria-valuetext', `${n} points, premium ${$('#ivOut').textContent}`);
});

/* These controls need this script, so they stay hidden without it. */
document.querySelectorAll('.cursor, .scrub, .iv').forEach((el) => { el.hidden = false; });

/* Artwork opens in a dialog. Without the script the links open the image file. */
const viewer = $('#viewer');
document.querySelectorAll('.zoom').forEach((a) => a.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const img = viewer.querySelector('img');
  img.src = a.href;
  img.alt = a.querySelector('img').alt;
  viewer.showModal();
}));
viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target.tagName === 'IMG') viewer.close(); });
