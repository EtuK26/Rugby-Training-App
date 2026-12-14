const positions = ['Prop','Hooker','Lock','Flanker','Number 8','Scrum-half','Fly-half','Centre','Wing','Fullback'];
const skills = {
  tackling: {name:'Tackling', drills:[
    'Approach and stop: jog 5 m to a cone, take short steps and finish low and balanced. 3 sets of 6.',
    'Tackle position hold: hips low, back flat, head up. 3 holds of 20 seconds.',
    'Shadow tackle with no contact: step in, keep your head up and wrap your arms. 3 sets of 6 each side.']},
  passing: {name:'Passing', drills:[
    'Wall target: pass at a mark from 5 m. 3 sets of 10 each side.',
    'Pass off the ground: pick up and pass at the mark in one motion. 3 sets of 8 each side.',
    'Pass on the move: jog along the wall and hit the mark as you go by. 10 each way.']},
  support: {name:'Support', drills:[
    'Support line: start behind and beside a cone (your ball carrier) and sprint to just off its shoulder. 8 each side.',
    'Up and go: lie on your front, get up and sprint 10 m. 3 sets of 5.',
    'Repeat sprints: sprint 20 m and jog back, 8 times.']},
  defense: {name:'Defense', drills:[
    'Side shuffle between two cones 5 m apart, staying low. 4 rounds of 20 seconds.',
    'Up and back: sprint 5 m, stop balanced, then backpedal. 3 sets of 6.',
    'Turn and chase: start facing away, turn and sprint 15 m. 6 times.']},
  plays: {name:'Plays', drills:[
    'Draw 3 of your team’s plays and mark your job in each.',
    'Walk through each play, saying the call and your job out loud. 5 times each.',
    'Close your eyes and run the plays in your head for 5 minutes.']},
  iq: {name:'Rugby IQ', drills:[
    'Watch 20 minutes of a match and follow only the {position}.',
    'Pause at five rucks and guess what happens next.',
    'Write down 2 good decisions you saw and try one at practice.']},
  rucking: {name:'Rucking', drills:[
    'Body position hold: hips below shoulders, back flat, eyes up. 3 holds of 20 seconds.',
    'Arrive and set: sprint 5 m to a cone, then drop into a balanced stance over it. 3 sets of 6.',
    'Get up fast: go to ground, bounce up and sprint 5 m. 3 sets of 5.']},
  catching: {name:'Catching and ball carrying', drills:[
    'Wall catch: pass at a wall and catch the rebound with hands up early. 3 sets of 15.',
    'Toss and take: throw the ball up and catch it while moving forward. 3 sets of 8.',
    'Carry and step: run at a cone, move the ball to the outside arm and sidestep. 8 runs.']},
  kicking: {name:'Kicking', drills:[
    'Punt at a target, focusing on a clean ball drop. 15 each foot.',
    'Grubber kicks between two cones. 15 each foot.',
    'Catch your own high kick. 10 times.']},
  scrum: {name:'Scrum', forwardsOnly:true, drills:[
    'Scrum shape on hands and feet: flat back, knees just off the ground. 3 holds of 20 seconds.',
    'Step into your scrum stance and freeze. 3 sets of 6.',
    'Practise pushing and live scrums only with your coach.']},
  lineout: {name:'Lineout', forwardsOnly:true, drills:[
    'Jump with arms high and land softly. 3 sets of 5.',
    'Quick feet: two short steps each way, then set to jump. 3 sets of 6.',
    'If you throw: 30 throws at a high mark on a wall.',
    'Practise lifting only with your coach.']}
};
const $ = id => document.getElementById(id);
const picked = name => Number(document.querySelector(`input[name="${name}"]:checked`)?.value || 0);
const choices = (name, values) => values.map(v => `<label><input type="radio" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

const forwards = positions.slice(0, 5);
const groupOf = p => ['Prop','Hooker'].includes(p) ? 'Front row'
  : ['Lock','Flanker','Number 8'].includes(p) ? 'Locks and back row'
  : ['Scrum-half','Fly-half','Centre'].includes(p) ? 'Halves and centres' : 'Wings and fullback';
const toSeconds = t => { const m = /^(\d{1,2}):([0-5]\d)$/.exec(t.trim()); return m ? m[1] * 60 + Number(m[2]) : NaN; };
const escapeText = t => t.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// 4 means on target. Each "step" short of the target takes off one point.
const rate = (gap, step) => Math.min(5, Math.max(1, 4 - gap / step));

positions.forEach(p => $('position').add(new Option(p, p)));
$('days').innerHTML = choices('days', [2,3,4,5]);
$('skills').innerHTML = Object.entries(skills).map(([key, s]) =>
  `<fieldset id="f-${key}"><legend>${s.name}</legend><div class="seg">${choices(key, [1,2,3,4,5])}</div></fieldset>`).join('');

const showForwardSkills = () => ['scrum','lineout'].forEach(k => { $('f-' + k).hidden = !forwards.includes($('position').value); });
$('position').addEventListener('change', showForwardSkills);
showForwardSkills();

$('targets').innerHTML = '<table><tr>' + ['Group','Age','Position','Bronco','40 yd','Bench','Squat','Clean','Snatch'].map(t => `<th>${t}</th>`).join('') + '</tr>' +
  Object.entries(TARGETS).flatMap(([g, ages]) => Object.entries(ages).flatMap(([age, groups]) =>
    Object.entries(groups).map(([p, values]) => `<tr>${[g, age, p, ...values].map(v => `<td>${v}</td>`).join('')}</tr>`))).join('') + '</table>';

$('build').addEventListener('click', () => {
  const position = $('position').value;
  const days = picked('days');
  const age = Math.floor(Number($('age').value));
  const group = $('group').value;
  const weight = Number($('weight').value);
  const bronco = toSeconds($('bronco').value);
  const forty = Number($('forty').value);
  const asked = Object.keys(skills).filter(k => !skills[k].forwardsOnly || forwards.includes(position));

  const missing = [];
  if (!(age >= 14 && age <= 23)) missing.push('Age (14 to 23)');
  if (!group) missing.push('Boys or girls targets');
  if (!position) missing.push('Position');
  if (!(weight >= 30 && weight <= 450)) missing.push('Weight');
  if (!(bronco >= 210 && bronco <= 720)) missing.push('Bronco time (like 5:30)');
  if (!(forty >= 4 && forty <= 10)) missing.push('40 yard dash (4 to 10 seconds)');
  if (!days) missing.push('Training days');
  if (!$('season').value) missing.push('Time of season');
  asked.forEach(k => { if (!picked(k)) missing.push(skills[k].name); });
  if (missing.length) {
    $('error').textContent = `Still to fill in: ${missing.join(', ')}.`;
    $('plan').hidden = true;
    return;
  }
  $('error').textContent = '';

  const band = age <= 15 ? '14-15' : age <= 17 ? '16-17' : '18+';
  const values = TARGETS[group][band][groupOf(position)];
  const target = Object.fromEntries(METRICS.map((m, i) => [m, values[i]]));
  const areas = [
    {name:'Speed', score: rate(forty / target.forty - 1, 0.04), detail:`40 yard dash ${forty} s, target ${target.forty} s`},
    {name:'Fitness', score: rate(bronco / toSeconds(target.bronco) - 1, 0.04), detail:`bronco ${$('bronco').value.trim()}, target ${target.bronco}`}
  ];
  [['bench','Bench press'], ['squat','Squat'], ['clean','Power clean'], ['snatch','Snatch']].forEach(([id, name]) => {
    const lifted = Number($(id).value);
    if (lifted <= 0) return;
    const goal = Math.round(target[id] * weight / 5) * 5;
    areas.push({name, score: rate(1 - lifted / goal, 0.1), detail:`${lifted}, target about ${goal}`});
  });
  asked.forEach(k => areas.push({name: skills[k].name, score: picked(k), detail:`rated ${picked(k)} of 5`}));

  const ranked = [...areas].sort((x, y) => x.score - y.score);
  let weak = ranked.filter(x => x.score < 4).slice(0, 3);
  if (weak.length < 2) weak = ranked.filter(x => x.score < 5).slice(0, 2);
  const strong = ranked.filter(x => x.score >= 4 && !weak.includes(x)).reverse();
  const show = (items, none) => items.length ? list(items.map(x => `<strong>${x.name}</strong>: ${x.detail}`)) : `<p>${none}</p>`;
  const pain = ticked('injury');
  const head = pain.includes('Head, neck or concussion');
  const warning = pain.length && !head ? `<p class="note"><strong>Get this checked: ${pain.join(', ').toLowerCase()}.</strong> See a doctor or athletic trainer before training that area. Work that loads it has been taken out.</p>` : '';
  const [a, b] = [...asked].sort((x, y) => picked(x) - picked(y));
  const weakSpots = new Set(areas.filter(x => x.score < 4).map(x => x.name));
  const plan = head
    ? `<p class="note"><strong>No training plan for now.</strong> A head or neck problem needs a doctor’s clearance before you train or play. Tell a parent or coach today. Get emergency help for a worsening headache, vomiting, confusion, a seizure, or neck pain with numbness or weakness.</p>`
    : `<p>${position}, ${days} training days. Skill focus: <strong>${skills[a].name}</strong> and <strong>${skills[b].name}</strong>.</p>
      <p class="note">No max lifting without a coach. Stop each set with 2 or 3 reps left. Warm up for 10 minutes first. Stop if something hurts.</p>
      <p>For field drills, have a wall and a few cones or water bottles.</p>
      <ol>${buildWeek({days, season: $('season').value, position, a, b, weak: weakSpots})}</ol>`;

  $('plan').innerHTML = `<h2>Your results</h2>${warning}
    <h3>Work on</h3>${show(weak, 'Nothing stands out. Keep building all-round.')}
    <h3>Strengths</h3>${show(strong, 'Nothing on target yet. That’s what training is for.')}
    <h2>Your week</h2>${plan}`;
  $('plan').hidden = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('plan').scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
});
