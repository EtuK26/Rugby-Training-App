// Builds the week. Change exercises and injury rules here.
const week = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const painAreas = ['Knee','Ankle or foot','Hip or groin','Hamstring','Back','Shoulder','Wrist or hand','Head, neck or concussion','Somewhere else'];
const kit = ['Gym','Dumbbells or bands','Rugby ball','Hill','Sled','Big tire'];
const tick = (name, values) => values.map(v => `<label><input type="checkbox" name="${name}" value="${v}">${v}</label>`).join('');
const ticked = name => [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(x => x.value);
document.getElementById('injuries').innerHTML = tick('injury', painAreas);
document.getElementById('kit').innerHTML = tick('kit', kit);

// What each activity loads: L = legs, U = arms and shoulders, B = back
const loads = {tackling:'LUB', passing:'U', support:'L', defense:'L', plays:'', iq:'', rucking:'LUB', catching:'LU', kicking:'L', scrum:'LUB', lineout:'LU'};
const blockedBy = pain => pain.map(p => ['Knee','Ankle or foot','Hip or groin','Hamstring'].includes(p) ? 'L'
  : ['Shoulder','Wrist or hand'].includes(p) ? 'U' : 'LUB').join('');
const safe = (tags, blocked) => ![...tags].some(t => blocked.includes(t));

const normal = {2:{1:'gym',3:'field'}, 3:{0:'field',2:'gym',4:'field'}, 4:{0:'field',1:'gym',3:'field',4:'gym'}, 5:{0:'field',1:'gym',2:'field',4:'gym',5:'field'}};
const inSeason = {2:{1:'gym',3:'field'}, 3:{0:'field',1:'gym',3:'field'}, 4:{0:'field',1:'gym',2:'field',3:'field'}, 5:{0:'field',1:'gym',2:'field',3:'field',4:'light'}};
const amounts = {off:{sets:4, reps:6, runs:8}, pre:{sets:3, reps:5, runs:6}, in:{sets:2, reps:5, runs:4}};

function gymWork(have, n, weak) {
  const s = n.sets, squat = s + (weak.has('Squat') ? 1 : 0), press = s + (weak.has('Bench press') ? 1 : 0);
  let items;
  if (have.includes('Gym')) items = [[`Squat: ${squat} sets of ${n.reps}`,'LB'], [`Bench press: ${press} sets of ${n.reps}`,'U'],
    [`Romanian deadlift: ${s} sets of ${n.reps}`,'LB'], [`Dumbbell row: ${s} sets of 8 each arm`,'U']];
  else if (have.includes('Dumbbells or bands')) items = [[`Goblet or band squat: ${squat} sets of 10`,'LB'], [`Push-ups: ${press} sets of 10`,'U'],
    [`Walking lunges: ${s} sets of 8 each leg`,'L'], [`One-arm or band row: ${s} sets of 10`,'U']];
  else items = [[`Bodyweight squats: ${squat} sets of 12`,'L'], [`Push-ups: ${press} sets of 10`,'U'],
    [`Walking lunges: ${s} sets of 8 each leg`,'L'], [`Glute bridges: ${s} sets of 10`,'LB']];
  items.push(['Plank: 3 holds of 30 seconds','UB']);
  ['Power clean','Snatch'].forEach(lift => {
    if (weak.has(lift) && have.includes('Gym')) items.unshift([`${lift} technique with a light bar and a coach: ${s} sets of 3`,'LUB']);
  });
  return items;
}

function running(have, n, weak, k) {
  const speed = [`Sprints: ${n.runs} x 20 m, walk back`,'L'];
  const fitness = [`Shuttles to 20, 40 and 60 m and back: ${n.runs / 2} rounds, rest 90 seconds`,'L'];
  const main = weak.has('Speed') !== weak.has('Fitness') ? (weak.has('Speed') ? speed : fitness) : (k % 2 ? fitness : speed);
  const extras = [['Hill', `Hill sprints: ${n.runs} x 15 m, walk down`, 'L'], ['Sled', `Sled pushes: ${n.runs} x 10 m`, 'LUB'],
    ['Big tire', `Tire flips with an adult watching: ${n.sets} sets of 4`, 'LUB']].filter(e => have.includes(e[0]));
  return extras.length ? [main, extras[k % extras.length].slice(1)] : [main];
}

function buildWeek({days, season, position, a, b, weak}) {
  const have = ticked('kit'), blocked = blockedBy(ticked('injury')), n = amounts[season];
  const schedule = (season === 'in' ? inSeason : normal)[days];
  const fields = Object.values(schedule).filter(t => t === 'field').length;
  const fill = d => d.replace('{position}', position.toLowerCase());
  const block = (title, items) => items.length ? `<p><strong>${title}</strong></p>${list(items)}` : '';
  const keep = items => items.filter(([, tags]) => safe(tags, blocked)).map(([text]) => text);
  const study = () => list([...skills.plays.drills, fill(skills.iq.drills[0])]);
  const skill = key => {
    const noBall = ['passing','catching','kicking'].includes(key) && !have.includes('Rugby ball');
    return block(skills[key].name, noBall ? ['No ball: borrow one if you can. Today, rehearse the movements slowly for 10 minutes.'] : skills[key].drills.map(fill));
  };
  let k = 0;
  return week.map((day, i) => {
    const type = schedule[i];
    if (!type) return `<li class="day rest"><h3>${day}: ${season === 'in' && i === 5 ? 'Match day' : 'Rest'}</h3></li>`;
    let title = 'Gym', body = '';
    if (type === 'gym') body = block('Strength', keep(gymWork(have, n, weak)));
    else if (type === 'light') { title = 'Light walk-through'; body = study(); }
    else {
      const keys = (fields === 1 ? [a, b] : k === 0 ? [a] : k === 1 ? [b] : [a, b]).filter(x => safe(loads[x], blocked));
      title = keys.map(x => skills[x].name).join(' and ') || 'Field';
      body = keys.map(skill).join('') + block('Speed and fitness', keep(running(have, n, weak, k)));
      k++;
    }
    if (!body) { title = 'Study session'; body = study(); }
    return `<li class="day"><h3>${day}: ${title}</h3>${body}</li>`;
  }).join('');
}
