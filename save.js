// Keeps the answers and the plan in this browser only.
const KEY = 'rugby-week-v1';
const inputs = () => [...document.querySelectorAll('main input, main select')];
const isTick = el => el.type === 'radio' || el.type === 'checkbox';
const idOf = el => el.id || `${el.name}=${el.value}`;

function save() {
  const answers = Object.fromEntries(inputs().map(el => [idOf(el), isTick(el) ? el.checked : el.value]));
  const plan = $('plan').hidden ? '' : $('plan').innerHTML;
  try { localStorage.setItem(KEY, JSON.stringify({answers, plan})); }
  catch { $('error').textContent = 'This browser can’t save, so your plan will be lost when you close it.'; }
}

let saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (saved?.answers) {
  inputs().forEach(el => {
    const value = saved.answers[idOf(el)];
    if (value === undefined) return;
    if (isTick(el)) el.checked = value; else el.value = value;
  });
  showForwardSkills();
  if (saved.plan) {
    $('plan').innerHTML = saved.plan;
    $('plan').hidden = false;
    $('plan').scrollIntoView();
  }
}

// A changed answer hides the old plan, so nobody follows an out-of-date one.
document.querySelector('main').addEventListener('input', () => {
  if (!$('plan').hidden) {
    $('plan').hidden = true;
    $('error').textContent = 'Your answers changed. Tap Show my results to update your plan.';
  }
  save();
});
$('build').addEventListener('click', save); // runs after app.js has built the plan

$('reset').addEventListener('click', () => {
  if (!confirm('Erase your answers and plan from this device?')) return;
  try { localStorage.removeItem(KEY); } catch {}
  inputs().forEach(el => { if (isTick(el)) el.checked = false; else el.value = ''; });
  $('plan').hidden = true;
  $('plan').innerHTML = '';
  $('error').textContent = '';
  showForwardSkills();
  window.scrollTo(0, 0);
});
