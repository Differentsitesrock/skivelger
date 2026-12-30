(() => {
const K = KLAER, P = KLAERDATA, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), kr = n => n.toLocaleString('nb-NO') + ' kr';
const ACT = [['renn','Skirenn','Fullt trykk fra start'],['hard','Hard økt','Intervaller og motbakker'],['trening','Vanlig treningstur','Omtrent en time, jevn fart'],['lang','Lang, rolig tur','To timer eller mer'],['pauser','Tur med pauser','Kakao, barn og utsikt']];
const TOPP = {renn:'Småfrys på start, så har du det fint etter to kilometer', hard:'Kle deg for draget, ikke for oppvarmingen', trening:'Du skal være litt kald de første ti minuttene', lang:'Kle deg for siste halvtime, når farten går ned', pauser:'Kle deg for pausen, og luft når du går'};
const TXT = s => { const f = K.feels(s), t = s.temp, r = [];
  if (s.act === 'renn') r.push(t >= -2 ? 'Rundt null er det lett å ta på for mye. Du svetter gjennom alt i første bakke, og fryser i utforkjøringen etterpå.' : t >= -8 ? 'Kroppen holder varmen selv i renntempo. Det er forsiden av lårene, hendene og ørene som trenger vern.' : 'Nå er det fartsvinden som tar deg. Lag ett må ha vindtett front, både oppe og nede, og hendene trenger mer enn racinghansker.');
  if (s.act === 'hard') r.push(t >= -5 ? 'Varm opp med en ekstra jakke, og ta den av før første drag.' : 'Hold på vesten under dragene. Varm opp lenger, og bytt til tørr trøye med en gang du er ferdig.');
  if (s.act === 'trening') r.push(t >= -2 ? 'Ett tynt lag under en lett jakke er nok. Er du god og varm i det du går ut døra, har du på for mye.' : 'Superundertøy innerst, jakke ytterst. Du trenger sjelden noe mellom.');
  if (s.act === 'lang') r.push('På lange turer blir du sliten, går saktere og er allerede fuktig. Ull innerst og noe varmt i sekken redder den siste mila.');
  if (s.act === 'pauser') r.push('Du lager lite varme når du står. Tykk jakke i sekken og votter er viktigere enn enda en genser.');
  if (s.vind) r.push('Med vind har vi regnet det som fire grader kaldere.');
  if (s.vat) r.push(t >= -2 ? 'Snø og regn rundt null er det vanskeligste føret: ta med et ekstra par tørre hansker, og velg vindtett framfor tykt.' : 'Snø som smelter på deg gjør deg våt. Ta med tørre hansker.');
  return r.join(' '); };
const s = {act:'renn', temp:0, vind:0, vat:0, kropp:'', sex:'herre', str:''}; let sone = '', har = {}, valgt = {}, apen = {};
try { const m = JSON.parse(localStorage.getItem('skiklaer') || '{}'); Object.assign(s, m.s); har = m.har || {}; valgt = m.valgt || {}; } catch {}
const ORD = ['XS','S','M','L','XL','XXL'], KLES = z => ORD.includes(z);
const temp = t => (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + '°';
// Cheapest garment first. A shop's offer counts only when the chosen size is in stock there. Shoes sizes and glove sizes are shown, not filtered.
// A bargain with one odd size left helps few: offers with under three sizes in stock come after the others, unless the chosen size is one of them.
const smal = o => !(s.str && o.z.includes(s.str)) && o.z.length < 3 && !o.z.includes('Én størrelse'), foran = (a, b) => smal(a) - smal(b) || a.p - b.p;
function varer(slot) { return P.filter(g => g.slot === slot && (g.sex === s.sex || g.sex === 'uni')).map(g => ({g, o: g.o.filter(o => !s.str || !o.z.some(KLES) || o.z.includes(s.str)).sort(foran)})).filter(x => x.o.length).sort((a, b) => foran(a.o[0], b.o[0])); }
const id = g => g.b + g.m + g.sex;
function kort(lag, slot, z) {
  const [navn, hvorfor] = K.PLAGG[slot], L = varer(slot), v = L.find(x => id(x.g) === valgt[slot]) || L[0], h = har[slot], [lid,, lab] = lag; let d = '';
  if (v) { const o = v.o[0], sh = [...new Set(v.o.map(x => x.s))];
    d = `<div class="va">${v.g.i ? `<img src="${v.g.i}" alt="" loading="lazy">` : ''}<div><div class="nv">${esc(v.g.n)}</div><div class="fa">${v.g.f.length ? esc(v.g.f.join(' · ')) + '<br>' : ''}På lager: ${esc(o.z.join(', '))}</div></div></div><div class="pr"><b>${kr(o.p)}</b><a class="kj" href="${esc(o.u)}" target="_blank" rel="noopener">${esc(o.s)} ↗</a></div>`; }
  else d = `<div class="fa">Ingen på lager i størrelse ${s.str} akkurat nå.</div><div></div>`;
  const rest = L.filter(x => x !== v);
  return {pris: v && !h ? v.o[0].p : 0, html: `<div class="lag${h ? ' har' : ''}"><div class="rad"><div class="hv"><small>${lab}</small><b>${navn}</b><span>${hvorfor}</span></div>${h ? '<div class="fa">Har du fra før.</div><div></div>' : d}</div><div class="kn"><button data-har="${slot}">${h ? 'Trenger likevel' : 'Har dette'}</button>${!h && rest.length ? `<button data-apen="${slot}" aria-expanded="${!!apen[slot]}">${apen[slot] ? 'Skjul' : `Se ${rest.length} andre`}</button>` : ''}</div>${apen[slot] && !h ? `<div class="andre">${rest.map(x => `<button data-velg="${slot}" data-id="${esc(id(x.g))}">${x.g.i ? `<img src="${x.g.i}" alt="" loading="lazy">` : ''}<span>${esc(x.g.n)}<b>${kr(x.o[0].p)}</b></span></button>`).join('')}</div>` : ''}</div>`};
}
const navn = k => k ? K.PLAGG[k][0].split(',')[0].toLowerCase() : '';
function bytte(til) { const a = K.antrekk(s), b = K.antrekk({...s, temp: til}), d = K.endring(a, b); return d.length ? d.map(([, x, y]) => !x ? 'legg til ' + navn(y) : !y ? 'dropp ' + navn(x) : `${navn(x)} blir ${navn(y)}`).join(', ') + '.' : 'Samme antrekk holder.'; }
const stor = t => t[0].toUpperCase() + t.slice(1);
function tegn() {
  try { localStorage.setItem('skiklaer', JSON.stringify({s, har, valgt})); } catch {}
  $('#act').innerHTML = ACT.map(([k, a, b]) => `<button data-act="${k}" aria-pressed="${s.act === k}"><b>${a}</b><small>${b}</small></button>`).join('');
  $('#tv').textContent = temp(s.temp); $('#temp').value = s.temp;
  $('#hurtig').innerHTML = [[0,'Rundt null'],[-5,'−5'],[-10,'−10'],[-15,'−15']].map(([t, l]) => `<button data-t="${t}" aria-pressed="${s.temp === t}">${l}</button>`).join('');
  $('#var').innerHTML = [['vind','Vind'],['vat','Snø eller regn']].map(([k, l]) => `<button data-v="${k}" aria-pressed="${!!s[k]}">${l}</button>`).join('') + [['fryser','Fryser lett'],['varm','Blir fort varm']].map(([k, l]) => `<button data-k="${k}" aria-pressed="${s.kropp === k}">${l}</button>`).join('');
  $('#hvem').innerHTML = [['herre','Herre'],['dame','Dame']].map(([k, l]) => `<button data-s="${k}" aria-pressed="${s.sex === k}">${l}</button>`).join(''); $('#str').value = s.str;
  const A = K.antrekk(s), Z = [...new Set(K.LAG.map(l => l[1]))].filter(z => K.LAG.some(l => l[1] === z && A[l[0]])); if (!Z.includes(sone)) sone = '';
  let sum = 0, n = 0, m = 0, h = ''; for (const z of Z) { let r = ''; for (const l of K.LAG) if (l[1] === z && A[l[0]]) { const k = kort(l, A[l[0]], z); m++; if (k.pris) { sum += k.pris; n++; } r += k.html; } if (!sone || sone === z) h += `<div class="sone"><h3>${z}</h3>${r}</div>`; }
  const obs = s.temp <= -15 ? `<p class="obs">${['renn','hard'].includes(s.act) ? 'Så kaldt anbefales ikke hard trening for alle, særlig ikke med astma. Sjekk om rennet går, og dekk munnen.' : 'Så kaldt bør du gå rolig, dekke munnen og se etter hvite flekker i ansiktet til dem du går med.'}</p>` : '';
  $('#svar').innerHTML = `<div class="raad"><h2>${TOPP[s.act]}</h2><p>${TXT(s)}</p>${obs}<div class="end"><div><b>Blir det fem grader mildere?</b>${stor(bytte(s.temp + 5))}</div><div><b>Blir det fem grader kaldere?</b>${stor(bytte(s.temp - 5))}</div></div></div>
  <div class="zo">${[['','Hele antrekket'], ...Z.map(z => [z, z])].map(([k, l]) => `<button data-z="${k}" aria-pressed="${sone === k}">${l}</button>`).join('')}</div>${h}
  <div class="sum"><div>Det du mangler<small>${n} av ${m} plagg. Billigste med flere størrelser på lager, eller det du har valgt</small></div><b>${kr(sum)}</b></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.act) s.act = d.act; else if (d.t) s.temp = +d.t; else if (d.v) s[d.v] = s[d.v] ? 0 : 1; else if (d.k) s.kropp = s.kropp === d.k ? '' : d.k; else if (d.s) { s.sex = d.s; valgt = {}; } else if (d.z != null) sone = d.z; else if (d.har) har[d.har] = !har[d.har]; else if (d.apen) apen[d.apen] = !apen[d.apen]; else if (d.velg) { valgt[d.velg] = d.id; apen[d.velg] = false; } else return;
  const q = Object.entries(d).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join(''); tegn(); document.querySelector(q)?.focus({preventScroll: true}); });
$('#temp').addEventListener('input', e => { s.temp = +e.target.value; tegn(); }); $('#str').addEventListener('change', e => { s.str = e.target.value; tegn(); });
tegn();
})();
