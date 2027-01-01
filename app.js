// Skivelger på nisjemotoren: felleski, smøreski, skøyteski, stakeski og barneski, alene eller som pakke.
// Harde krav (sjekkes av guard.js før publisering): riktig type, voksen eller barn, ski eller pakke, vektområdet dekker deg, lengden passer høyden, pris under budsjett, riktig bruk, på lager.
const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const kr = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0kr';
const BRUK = [['tur', 'Rolige turer'], ['trening', 'Jevnlig trening'], ['ritt', 'Turrenn og konkurranse']];
const BRUKNAVN = { tur: 'tur', trening: 'trening', ritt: 'turrenn' };
// Type: [id, navn, forklaring til voksne, ikon, forklaring til barn, bestemt form]
const TYPER = [['felle', 'Felleski', 'Klassisk uten smøring, passer de fleste', 'skin', 'Klassisk uten smøring, godt feste', 'felleski'],
  ['smorefri', 'Smørefrie ski', 'Mønster i sålen, enkelt men tregere', 'crown', 'Mønster i sålen, enkelt for de minste', 'smørefrie ski'],
  ['kombi', 'Kombiski', 'Ett par til klassisk og skøyting', 'combo', 'Ett par til klassisk og skøyting', 'kombiski'],
  ['smore', 'Smøreski', 'Klassisk der du smører selv', 'wax', 'Må smøres, mest for barn som går renn', 'smøreski'],
  ['skoyte', 'Skøyteski', 'Fristil i brede, preparerte løyper', 'skate', 'Fristil, mest for barn i skiklubb', 'skøyteski'],
  ['stake', 'Stakeski', 'For erfarne som bare staker', 'dp', '', 'stakeski']];
// Til barn er en hel pakke det vanligste behovet, så den er første valg. Den går på tvers av skitypene; `slag` snevrer inn over treffene.
const PAKKE = ['pakke', 'Hel skipakke', '', 'package', 'Ski, binding og sko eller staver i ett kjøp', 'skipakker'];
const type = id => id === 'pakke' ? PAKKE : TYPER.find(t => t[0] === id);
// «Vet ikke»: [svar, forklaring, type, bruk, hvorfor]. Skal aldri føre til stakeski.
const HJELP = {
  0: [['Rolige turer med minst mulig styr', 'Marka, hytta og påskefjellet', 'felle', 'tur', 'De gir feste uten smøring.'], ['Trene klassisk og kanskje gå et turrenn', 'Birken eller faste økter', 'felle', 'trening', 'Du slipper å smøre før hver økt.'], ['Skøyte i brede løyper', 'Fristil og fart', 'skoyte', 'trening', 'Skøyting krever egne ski.'], ['Smøre selv og få mest mulig ut av føret', 'Du liker å stelle med skiene', 'smore', 'trening', 'De kan tilpasses føret bedre enn felleski, hvis du smører riktig.']],
  1: [['Leke og prøve seg de første gangene', 'Hagen og korte turer', 'smorefri', null, 'De er enkle og rimelige, og kan arves videre.'], ['Gå på tur med familien', 'Barnet går litt lenger', 'felle', null, 'De gir godt feste uten smøring.'], ['Trene både klassisk og skøyting', 'Skiskole eller klubb, ett par ski', 'kombi', null, 'Ett par kan holde lenge når barnet er nytt i klubben.'], ['Bare skøyte', 'Barnet skal ha egne ski til fristil', 'skoyte', null, 'Skøyting krever egne ski.']] };
let D = { p: [], d: '', pk: [] }, S = { hvem: 0, type: null, hjelp: 0, grunn: '', bruk: null, slag: '', pakke: 0, vekt: '', hoyde: '', bs: 0, b: 4000, sort: 'match', vist: false };
const LEN = 0, LO = 1, HI = 2, PRIS = 3, BUTIKK = 4, URL_ = 5, BIND = 6, KILDE = 7, HIST = 8, PK = 10, MEDLEM = 11;
// Lengde etter høyde: tommelfingerregler (beregnet), [fra, til] i cm. Klassisk: Salomon sier 15–20 cm over kroppshøyden, prisradar.no 15–30.
// Skøyting: kroppshøyde til litt over. Barn: små barn like lange ski som barnet, så stadig lengre. Slingring fordi lengdene går i hopp på 5–10 cm.
// Lange ski lages ikke for de høyeste, så der holder det med de lengste. Stakeski finnes nesten bare i 190–193 cm.
function lengder(t, barn, h) {
  if (!barn) return t === 'skoyte' ? [Math.min(h, 185), h + 18] : t === 'stake' ? [Math.min(h, 188), h + 35] : [Math.min(h + 10, 201), h + 32];
  if (t === 'skoyte') return [h - 5, h + 15]; if (t === 'kombi') return [h + 3, h + 18];
  return h < 115 ? [h - 8, h + 12] : h < 136 ? [h + 2, h + 22] : [h + 10, h + 27];
}
const passerHoyde = (p, o, h) => { const [a, b] = lengder(p.t, p.c, h); return o[LEN] != null && o[LEN] >= a && o[LEN] <= b; };
const midt = (p, h) => { const [a, b] = lengder(p.t, p.c, h); return (a + b) / 2; };
const riktigVare = (p, s) => (s.type === 'pakke' ? s.hvem === 1 && (!s.slag || p.t === s.slag) : p.t === s.type) && p.c === s.hvem && (s.hvem === 1 || s.type === 'stake' || p.lv.includes(s.bruk));
const riktigKjop = (o, s) => (o[PK] >= 0) === !!s.pakke && (!s.bs || o[PRIS] <= s.b);
const passerVekt = (o, w) => o[LO] != null && o[LO] <= w && w <= o[HI];
const margin = (o, w) => Math.min(w - o[LO], o[HI] === 999 ? 99 : o[HI] - w);
const god = (o, w) => w && o[LO] != null ? margin(o, w) >= 3 ? 2 : 1 : 0;
// Ett kort per ski. Samme ski finnes ofte i flere spenn og lengder som passer samme person: den beste av dem vises, resten står på kortet som alternativer.
// Rekkefølge innen samme ski: god margin i vektområdet, pris (under 2 % forskjell regnes som likt), hvor nær midten av vektområdet, så lengden nærmest midten av det vanlige for høyden.
const gruppe = p => p.b + '|' + p.n, trapp = (o, w) => w && o[LO] != null ? Math.min(3, Math.floor(margin(o, w) / 3)) : 0, avvik = (x, h) => Math.abs(x.o[LEN] - midt(x.p, h));
const utgave = x => x.o[LEN] + '|' + x.p.flex;
function ranked(s, data = D) {
  const w = +s.vekt || 0, h = +s.hoyde, G = new Map(); if (!h || !w && !s.hvem) return [];
  for (const p of data.p) {
    if (!riktigVare(p, s)) continue;
    // Voksne: vektområdet må være kjent. Barn: et kjent vektområde må stemme, et ukjent sies tydelig fra om på kortet.
    for (const o of p.o) if (riktigKjop(o, s) && passerHoyde(p, o, h) && (passerVekt(o, w) || s.hvem === 1 && (o[LO] == null || !w))) { const g = gruppe(p); G.has(g) || G.set(g, []); G.get(g).push({ p, o }); }
  }
  const L = [...G.values()].map(ok => {
    const lav = Math.min(...ok.map(x => x.o[PRIS])), pris = x => x.o[PRIS] <= lav * 1.02 && s.sort !== 'pris' ? lav : x.o[PRIS];
    ok.sort((a, b) => (s.sort === 'pris' ? 0 : god(b.o, w) - god(a.o, w)) || pris(a) - pris(b) || trapp(b.o, w) - trapp(a.o, w) || avvik(a, h) - avvik(b, h) || a.o[PRIS] - b.o[PRIS]);
    const sett = new Set([utgave(ok[0])]); return { ...ok[0], ok, alt: ok.filter(x => !sett.has(utgave(x)) && sett.add(utgave(x))) };
  });
  const m = x => god(x.o, w) * 2 + (!s.hvem && x.p.lv[0] === s.bruk);
  const sist = x => s.type === 'pakke' && ['smore', 'skoyte'].includes(x.p.t) ? 1 : 0; // ski for barn som går renn, kommer etter de vanlige
  return L.sort((a, b) => (s.sort === 'pris' ? 0 : sist(a) - sist(b) || m(b) - m(a)) || a.o[PRIS] - b.o[PRIS]);
}
// Riktig type, lengde, bruk og pris, men vektområdet er ukjent (voksne), eller butikken velger lengden (noen pakker). Vises for seg, aldri som anbefaling. Én linje per ski.
function usikre(s, data = D) {
  const h = +s.hoyde, med = new Set(ranked(s, data).map(x => gruppe(x.p)));
  return data.p.filter(p => riktigVare(p, s) && !med.has(gruppe(p))).map(p => ({ p, o: p.o.filter(o => riktigKjop(o, s) && (o[LEN] == null || !s.hvem && o[LO] == null && passerHoyde(p, o, h))).sort((a, b) => a[PRIS] - b[PRIS] || Math.abs(a[LEN] - midt(p, h)) - Math.abs(b[LEN] - midt(p, h)))[0] })).filter(x => x.o).sort((a, b) => a.o[PRIS] - b.o[PRIS]).filter(x => !med.has(gruppe(x.p)) && med.add(gruppe(x.p)));
}
// Hvorfor vi velger den ene utgaven foran den andre. Samme rekkefølge som i ranked(), så grunnen alltid er den som faktisk avgjorde.
const utgavenavn = x => `${x.o[LEN]} cm${x.p.flex ? ', ' + FLEX[x.p.flex].toLowerCase() : ''}`;
const kortform = x => `${x.o[LEN]} cm${x.p.flex ? ` (${FLEX[x.p.flex].toLowerCase()})` : ''}`;
function valgt(x, y, s) {
  const w = +s.vekt || 0, h = +s.hoyde, d = y.o[PRIS] - x.o[PRIS], hvem = s.hvem ? 'barnet' : 'du', spart = `den er ${kr(d)} billigere`;
  if (s.sort === 'pris') return d > 0 ? spart : 'prisen er lik, og denne passer best';
  if (god(x.o, w) > god(y.o, w)) return `${hvem} ligger tryggere i vektområdet`;
  if (d > Math.min(x.o[PRIS], y.o[PRIS]) * .02) return spart;
  if (trapp(x.o, w) > trapp(y.o, w)) return `${hvem} er nærmere midten av vektområdet`;
  if (avvik(x, h) < avvik(y, h)) return `${x.o[LEN]} cm er nærmere det vanlige for en høyde på ${h} cm`;
  return '';
}
function alternativ(x, y, s) {
  const w = +s.vekt || 0, d = y.o[LEN] - x.o[LEN], pd = y.o[PRIS] - x.o[PRIS], kjent = y.o[LO] != null, t = [];
  if (kjent && w) t.push(margin(y.o, w) >= 3 ? `Fungerer også: vektområdet (${omr(y.o)}) dekker ${s.hvem ? 'barnet' : 'deg'}.` : `Kan fungere, men ${s.hvem ? 'barnet' : 'du'} er helt ${y.o[HI] - w < 3 ? 'øverst' : 'nederst'} i vektområdet (${omr(y.o)}).`);
  else t.push(kjent ? `Laget for ${omr(y.o)}.` : 'Lengden passer også, men vekten må sjekkes.');
  if (d) t.push(d < 0 ? 'Kortere ski er lettere å styre.' : s.hvem ? 'Lengre ski varer litt lenger når barnet vokser.' : 'Lengre ski er roligere i fart.');
  return `<li><div><b>${esc(utgavenavn(y))}</b><span>${esc(t.join(' '))}</span></div><a href="${esc(y.o[URL_])}" ${ut}>${kr(y.o[PRIS])} hos ${esc(y.o[BUTIKK])}</a></li>`;
}
function utgaver(x, s) {
  const y = x.alt[0]; if (!y) return ''; const w = +s.vekt || 0, hv = valgt(x, y, s), flere = new Set([x, ...x.alt].map(z => z.p.flex)).size > 1, m = w && y.o[LO] != null ? margin(y.o, w) : 99;
  return `<p class="utg"><b>${flere ? 'Lages i flere spenn og lengder.' : 'Flere lengder passer.'}</b> ${hv ? `Vi velger ${esc(kortform(x))} foran ${esc(kortform(y))} fordi ${esc(hv)}. ${m >= 3 ? `${y.o[LEN]} cm fungerer også.` : `${y.o[LEN]} cm er på kanten av vektområdet.`}` : `${esc(kortform(x))} og ${esc(kortform(y))} er omtrent like gode valg.`}</p>`;
}
const navn = p => `${p.b} ${p.n}`, FLEX = { myk: 'Mykt spenn', medium: 'Medium spenn', stiv: 'Stivt spenn', 'ekstra stiv': 'Ekstra stivt spenn' };
const omr = o => o[HI] === 999 ? `over ${o[LO]} kg` : `${o[LO]}–${o[HI]} kg`;
const vid = (p, o) => [p.id, o[LEN] || 0, o[LO] || 0, o[BUTIKK], o[PK] >= 0 ? 1 : 0].join('|');
const ut = 'target="_blank" rel="noopener sponsored"';
function finn(id) {
  const [pid, len, lo, b, pk] = id.split('|'), p = D.p.find(p => p.id === pid), o = p && p.o.filter(o => (o[LEN] || 0) == len && (o[LO] || 0) == lo && o[BUTIKK] === b && (o[PK] >= 0) == +pk).sort((a, b) => a[PRIS] - b[PRIS])[0];
  return o ? { p, o, navn: `${navn(p)}${+pk ? ', pakke' : ''}${+len ? `, ${len} cm` : ''}`, pris: o[PRIS], butikk: b, url: o[URL_] } : null;
}
function vindu(id) {
  const f = finn(id); if (!f) return null; const { p, o } = f;
  const andre = p.o.filter(x => x !== o && x[LEN] === o[LEN] && x[LO] === o[LO] && x[HI] === o[HI] && (x[PK] >= 0) === (o[PK] >= 0) && x[BUTIKK] !== o[BUTIKK]).map(x => ({ butikk: x[BUTIKK] + (x[BIND] === 'ja' ? ' (med binding)' : ''), pris: x[PRIS], url: x[URL_] })).sort((a, b) => a.pris - b.pris);
  return { id, navn: f.navn, under: o[LO] ? `For ${omr(o)}` : '', bilde: p.img, pris: f.pris, butikk: f.butikk, url: f.url, pd: { t: 'kort' }, andre, andreTittel: 'Samme lengde i andre butikker', andreNote: o[PK] >= 0 ? 'Innholdet i pakkene kan være ulikt. Sjekk hva som er med.' : 'Sjekk om binding er med i prisen.', historikk: Promise.resolve({ h: o[HIST], andre }) };
}
const dato = d => { const [, m, x] = d.split('-'); return `${+x}. ${['jan.', 'feb.', 'mars', 'april', 'mai', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.'][m - 1]}`; };
const kortnavn = n => n.replace(/ Black\/Blue| -\d\d$/g, '');
// Hva pakken inneholder, i vanlig språk. Ukjent innhold og manglende binding skal alltid stå på kortet.
function pakketekst(o) {
  const k = D.pk[o[PK]], ja = [], nei = [], del = r => k.d.filter(x => x[0] === r), sko = del('sko')[0], bind = del('binding')[0];
  if (k.m === 'ukjent') nei.push('Butikken sier ikke tydelig hva pakken inneholder. Sjekk før du kjøper.');
  else {
    const med = ['ski']; if (k.m !== 'binding') med.push('binding' + (bind ? ` (${kortnavn(bind[1])})` : '')); if (sko) med.push(`sko (${kortnavn(sko[1])})`); if (del('stav').length) med.push('staver');
    ja.push(`Med i prisen: ${med.slice(0, -1).join(', ')} og ${med.at(-1)}.`); if (k.m === 'binding') nei.push('Binding mangler, og må kjøpes i tillegg.');
    if (sko?.[2].length) nei.push('Prisen er med butikkens billigste sko. Sjekk at størrelsen din finnes.'); if (!del('stav').length) nei.push('Staver kommer i tillegg.');
    if (!sko) (bind?.[1] === 'kabelbinding' ? ja : nei).push(bind?.[1] === 'kabelbinding' ? 'Går med barnets vanlige vinterstøvler.' : 'Sko følger ikke med. Spør butikken hvilke sko som passer.');
  }
  return { ja, nei, str: sko?.[2].length ? `Skostørrelser på lager: ${sko[2].map(z => z.replace('EU ', '')).sort((a, b) => parseFloat(a.replace(/[^\d,]/g, '').replace(',', '.')) - parseFloat(b.replace(/[^\d,]/g, '').replace(',', '.'))).join(', ')}.` : '' };
}
// Stakeski: lavere pris vi har sett hos en butikk vi ikke leser hver dag. Sier når og hvor, og lover aldri at den gjelder nå.
const sett = (p, pris, tag) => { const x = p.sett; if (!x || x[0] >= pris * .99) return ''; const t = `${kr(x[0])} hos ${esc(x[1])} ${dato(x[2])}`; return `<${tag} class="sett"><b>Sett billigere:</b> ${x[3] ? `<a href="${esc(x[3])}" target="_blank" rel="noopener">${t}</a>` : t} (uten binding). Sjekk om prisen gjelder.</${tag}>`; };
const poeng = v => String(v).replace('.', ',');
function kort(x, i, s, L) {
  const { p, o } = x, w = +s.vekt || 0, ja = [], nei = [], url = esc(o[URL_]), kjent = o[LO] != null, m = kjent && w ? margin(o, w) : 99, pk = o[PK] >= 0 ? pakketekst(o) : null, hvem = s.hvem ? 'Barnet' : 'Du';
  if (kjent && w) ja.push(m >= 3 ? `${hvem} på ${w} kg er godt innenfor vektområdet (${omr(o)}).` : `Vektområdet dekker ${s.hvem ? 'barnet' : 'deg'} på ${w} kg (${omr(o)}).`);
  else if (kjent) ja.push(`Laget for ${omr(o)}.`);
  if (s.hvem) ja.unshift(`${o[LEN]} cm passer et barn på ${s.hoyde} cm.`);
  if (p.test && p.test[0] >= 4 && !(+o[9] && +o[9] < 25)) ja.push(`${p.test[3] ? 'Testvinner' : 'Godt testet'} hos langrenn.com: ${poeng(p.test[0])} av ${p.test[1]}.`);
  if (p.om) ja.push(p.om); if (pk) { ja.push(...pk.ja); nei.push(...pk.nei); }
  if (!pk && o[BIND] === 'ja') ja.push('Binding er med i prisen.');
  if (!kjent) nei.unshift('Ingen oppgir vektområdet. Sjekk vekten i butikken før du kjøper.');
  if (m < 3) nei.unshift(o[HI] - w < 3 ? `${hvem} er helt øverst i vektområdet. Spør butikken om et stivere par.` : `${hvem} er helt nederst i vektområdet. Spør butikken om et mykere par.`);
  if (p.test && p.test[0] < 3.5) nei.push(`Fikk bare ${poeng(p.test[0])} av ${p.test[1]} hos langrenn.com.`);
  if (!pk) { if (o[BIND] === 'nei') nei.push('Binding kommer i tillegg.'); else if (o[BIND] !== 'ja') nei.push('Butikken sier ikke tydelig om binding er med. Sjekk før du kjøper.'); }
  const fler = [...new Set(x.ok.map(z => z.o[LEN]))].sort((a, b) => a - b), samme = x.ok.filter(z => utgave(z) === utgave(x)), butikker = samme.every(z => z.o[PRIS] >= o[PRIS]) ? new Set(samme.map(z => z.o[BUTIKK])).size : 1;
  const forst = i === 0 ? `<span class="tag t-best">${s.sort === 'pris' ? 'Lavest pris' : s.hvem && !(kjent && w) ? 'Lavest pris i riktig lengde' : 'Førstevalget vårt'}</span>` : L[0].o[PRIS] - o[PRIS] >= 300 && s.sort !== 'pris' ? `<span class="tag">${kr(L[0].o[PRIS] - o[PRIS])} billigere</span>` : '';
  const kilde = !kjent ? '' : o[KILDE] === 'butikk' ? `Vektområdet er oppgitt av ${esc(o[BUTIKK])}.` : o[KILDE] === 'merke' ? `Vektområdet er oppgitt av ${esc(p.b)}.` : `Vektområdet er oppgitt av ${esc(o[KILDE])} for samme ski.`;
  const test = p.test ? `<a href="${esc(p.test[4])}" target="_blank" rel="noopener">Testet av langrenn.com</a> i sesongen ${p.test[2]}: ${poeng(p.test[0])} av ${p.test[1]}. Årets utgave kan være litt annerledes.` : 'Vi har ikke funnet en uavhengig test av akkurat denne.';
  return `<div class="card${i ? '' : ' nr1'}"><div class="main">${p.img ? `<a class="til-vare" href="${url}" ${ut} tabindex="-1" aria-hidden="true"><img class="pic" src="${esc(p.img)}" alt="" loading="lazy" onerror="this.className='noimg';this.removeAttribute('src')"></a>` : '<div class="noimg"></div>'}<div>${forst}<h3><a class="til-vare" href="${url}" ${ut}>${esc(navn(p))}${s.hvem ? ' for barn' : ''}</a></h3>
  <p class="lengde">${pk ? `Pakke med ${type(p.t)[5]}. ` : ''}Velg <b>${o[LEN]} cm</b>${p.flex ? `, ${FLEX[p.flex].toLowerCase()}` : ''}</p><ul class="hv">${ja.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${nei.length ? `<p class="men"><b>Men:</b> ${esc(nei.join(' '))}</p>` : ''}${utgaver(x, s)}${pk ? '' : sett(p, o[PRIS], 'p')}
  <details class="mer"><summary>${x.alt.length ? `Se ${x.alt.length === 1 ? 'den andre' : `${Math.min(3, x.alt.length)} andre`} og detaljer` : 'Lengder og detaljer'}</summary>${x.alt.length ? `<ul class="andre">${x.alt.slice(0, 3).map(y => alternativ(x, y, s)).join('')}</ul>` : ''}<div class="specs">${kjent ? `<span>For ${omr(o)}</span>` : ''}${p.flex ? `<span>${FLEX[p.flex]}</span>` : ''}${p.lv.length && p.t !== 'stake' ? `<span>Bruk: ${p.lv.map(l => BRUKNAVN[l]).join(', ')}</span>` : ''}</div><p>${fler.length > 1 ? `Lengder på lager som passer: ${fler.join(', ')} cm.` : 'Dette er den eneste lengden på lager som passer.'} ${pk?.str || ''} ${kilde} ${test}</p></details></div></div>
  <div class="price"><div class="prisrad"><div class="big">${Pris.prisknapp(vid(p, o), o[PRIS])}</div>${Pris.bjelle(vid(p, o), `${navn(p)}, ${o[LEN]} cm`)}</div><div class="shop">${butikker > 1 ? `Billigst av ${butikker} butikker med lengden` : `På lager hos ${esc(o[BUTIKK])}`}</div>${o[MEDLEM] ? `<div class="src">Medlemmer betaler ${kr(o[MEDLEM])}</div>` : ''}<div class="src">Sjekket ${dato(D.d)}</div><a class="btn" href="${url}" ${ut}>Til ${esc(o[BUTIKK])}</a></div></div>`;
}
const choice = (data, navn_, tekst, ikon, edit) => `<button type="button" class="choice ${edit ? 'selected retained-choice' : ''}" ${data}><span class="choice-icon">${skiIcon(ikon)}</span><span class="choice-copy"><strong>${navn_}</strong><small>${tekst}</small></span>${edit ? '<span class="retained-action"><span class="selected-check">✓</span> Endre</span>' : ''}</button>`;
const heading = (n, t) => `<div class="panel-label step-section-heading"><span class="step-number">${n}</span><span>${t}</span></div>`;
const HVEM = [['Voksen', 'Til meg eller en annen voksen'], ['Barn', 'Velg lengde ut fra høyde']];
const felt = () => S.hvem ? { hoyde: [80, 185, 'Høyde (cm)', 'Skriv inn en høyde mellom 80 og 185 cm.'], vekt: [10, 90, 'Vekt (kg), hvis du vet den', 'Skriv inn en vekt mellom 10 og 90 kg, eller la feltet stå tomt.', 1] } : { vekt: [40, 140, 'Vekt (kg)', 'Skriv inn en vekt mellom 40 og 140 kg.'], hoyde: [145, 210, 'Høyde (cm)', 'Skriv inn en høyde mellom 145 og 210 cm.'] };
const gyldig = k => { const f = felt()[k], t = String(S[k]).trim(), v = +t.replace(',', '.'); return f[4] && !t || v >= f[0] && v <= f[1]; };
const grense = () => S.hvem ? [500, 8000] : [1500, 13000];
// En skitype vises bare når vi har minst tre modeller på lager.
const typer = barn => TYPER.filter(t => D.p.filter(p => p.t === t[0] && p.c === barn).length >= 3 || barn && t[0] === 'kombi' && D.p.some(p => p.t === 'kombi' && p.c));
const pills = (navn_, valg, k) => `<div class="ski-options" role="group" aria-label="${navn_}">${valg.map(([v, t]) => `<button type="button" data-${k}="${v}" aria-pressed="${S[k] === v}" class="${S[k] === v ? 'active' : ''}">${t}</button>`).join('')}</div>`;
function render() {
  const steg = S.type ? 2 : 1;
  let out = `<div class="audience-group"><div class="audience-question">Hvem kjøper du ski til?</div><div class="audience-tabs" role="group" aria-label="Hvem kjøper du ski til?">${HVEM.map((x, i) => `<button type="button" class="audience-tab${S.hvem === i ? ' active' : ''}" data-hvem="${i}" aria-pressed="${S.hvem === i}"><span class="audience-copy"><b>${x[0]}</b><small>${x[1]}</small></span><span class="audience-mark" aria-hidden="true">${S.hvem === i ? '✓' : '↗'}</span></button>`).join('')}</div></div>`;
  if (steg === 1) out += S.hjelp ? heading(1, S.hvem ? 'Hva skal barnet bruke skiene til?' : 'Hva skal du bruke skiene til?') + `<div class="option-grid to">${HJELP[S.hvem].map((x, i) => choice(`data-hjelp="${i}"`, x[0], x[1], type(x[2])[3])).join('')}</div>`
    : heading(1, S.hvem ? 'Hva trenger barnet?' : 'Hva slags ski ser du etter?') + (S.hvem ? `<div class="option-grid en">${choice('data-type="pakke"', PAKKE[1], PAKKE[4], PAKKE[3])}</div><p class="eller">Eller bare ski</p>` : '') + `<div class="option-grid">${typer(S.hvem).map(t => choice(`data-type="${t[0]}"`, t[1], t[S.hvem ? 4 : 2], t[3])).join('')}${choice('data-vetikke="1"', 'Vet ikke', 'Svar på ett spørsmål, så foreslår vi', 'help')}</div>`;
  if (steg === 2) {
    const t = type(S.type), [lo, hi] = grense(); let n = 2;
    out += `<div class="chosen-section">${heading(1, S.hvem ? 'Hva trenger barnet?' : 'Hva slags ski ser du etter?')}${choice('data-edit="type"', (S.grunn ? 'Vi foreslår ' : '') + (S.grunn ? t[5] : t[1]), S.grunn || t[S.hvem ? 4 : 2], t[3], 1)}</div>`;
    out += '<div class="felt-rad">';
    if (!S.hvem && S.type !== 'stake') out += `<div>${heading(n++, 'Hva skal du bruke dem til?')}${pills('Bruk', BRUK, 'bruk')}</div>`;
    out += `<div>${heading(n++, S.hvem ? 'Hvor høyt er barnet?' : 'Vekt og høyde')}<div class="ski-fields">${Object.entries(felt()).map(([k, f]) => `<label>${f[2]}<input type="text" inputmode="decimal" data-felt="${k}" value="${esc(S[k])}" autocomplete="off"></label>`).join('')}</div></div>
      <div>${heading(n, 'Hva er budsjettet?')}<div class="budget-card"><div class="budget-flex"><label class="budget-check"><input type="checkbox" id="open" ${S.bs ? '' : 'checked'}> Åpent budsjett</label><strong class="budget-display" id="bv">${S.bs ? 'Maks ' + kr(S.b) : ''}</strong></div><input class="budget-range" type="range" id="budget" min="${lo}" max="${hi}" step="250" value="${S.b}" aria-label="Makspris"><div class="range-labels"><span>${kr(lo)}</span><span>${kr(hi)}</span></div></div></div></div>
      <p class="hint-lite">${S.hvem ? 'Høyden avgjør lengden. Få merker oppgir vekt for barneski, så vi sier fra når den må sjekkes i butikken.' : 'Vekten avgjør spennet, og det betyr mest. Ta med klær og sekk hvis du pleier å ha det.'}</p><div id="feil" class="step-error" role="alert" hidden></div>`;
  }
  $('#questionBody').innerHTML = `<div class="answer-stack">${out}</div>`; $('#stepCount').textContent = steg; $('#progress').style.width = ['', '50%', '100%'][steg];
  const her = S.type === 'pakke' ? '1:pakke' : S.type === 'stake' ? '0:stake' : '' + S.hvem; document.querySelectorAll('[data-go]').forEach(b => b.dataset.go === her ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  $('#back').hidden = steg === 1 && !S.hjelp; $('#show').hidden = steg !== 2; if (steg === 2) $('#show').textContent = `Vis ${type(S.type)[5]} ↗`; $('#hint').textContent = steg < 2 ? 'Velg det som passer best. Du kan endre svarene underveis.' : 'Du kan endre svarene når som helst.';
}
const svar = () => ({ ...S, vekt: +String(S.vekt).replace(',', '.'), hoyde: +String(S.hoyde).replace(',', '.') });
function resultater() {
  const s = svar(), t = type(S.type)[5], L = ranked(s), U = usikre(s), min = S.bs && !L.length ? ranked({ ...s, bs: 0, sort: 'pris' })[0] : null, alle = S.type === 'pakke', hva = alle ? (S.slag ? 'pakker med ' + type(S.slag)[5] : 'skipakker') : S.pakke ? 'pakker med ' + t : t, dem = S.hvem ? 'barnet' : 'deg';
  $('#results').hidden = false; $('#resultTitle').textContent = L.length ? `${L.length === 1 ? (S.pakke ? 'Én pakke' : 'Ett treff') : L.length + ' ' + (L.length > 1 ? hva : '')} som passer ${S.hvem ? 'høyden' : dem}.` : U.length ? 'Riktig lengde, men ukjent vekt.' : 'Ingen treff.';
  $('#resultIntro').textContent = L.length ? S.hvem ? 'Alle er på lager i en lengde som passer høyden. Ikke kjøp for flere sesonger, for lange ski er tunge å gå på.' : (L.length === 1 ? 'Den er' : 'Alle er') + ' på lager i riktig lengde for vekten og høyden din. La gjerne butikken måle spennet på paret du får.'
    : U.length ? `Ingen oppgir vektområde for disse, så vi kan ikke anbefale en av dem. Spør butikken om spennet passer ${s.vekt || 'vekten'}${s.vekt ? ' kg' : ''}.` : '';
  $('#chips').innerHTML = [HVEM[S.hvem][0], type(S.type)[1], !S.hvem && S.type !== 'stake' ? BRUK.find(x => x[0] === S.bruk)[1] : '', s.vekt ? s.vekt + ' kg' : '', s.hoyde + ' cm', S.bs ? 'Maks ' + kr(S.b) : 'Åpent budsjett'].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
  const ant = v => { const q = { ...s, pakke: v }; return [ranked(q).length, usikre(q).length]; };
  const slag = alle ? ['', ...new Set(ranked({ ...s, slag: '' }).map(x => x.p.t))] : [], tall = v => ranked({ ...s, slag: v }).length;
  $('#sorter').innerHTML = (alle ? slag.length > 2 ? `<div class="bryter slag" role="group" aria-label="Skitype i pakken">${slag.map(v => `<button type="button" data-slag="${v}" aria-pressed="${S.slag === v}">${v ? type(v)[1] : 'Alle'} <span>${tall(v)}</span></button>`).join('')}</div>` : '' : `<div class="bryter" role="group" aria-label="Bare ski eller hel pakke">${[[0, 'Bare ski'], [1, 'Hel pakke']].map(([v, t]) => { const [a, b] = ant(v); return `<button type="button" data-pakke="${v}" aria-pressed="${S.pakke === v}"${a + b || S.pakke === v ? '' : ' disabled'}>${t} <span>${a}</span></button>`; }).join('')}</div>`) +
    (L.length > 1 ? `<label for="sort">Sorter etter<select id="sort"><option value="match">Passer best</option><option value="pris"${S.sort === 'pris' ? ' selected' : ''}>Lavest pris</option></select></label>` : '');
  $('#resultCards').innerHTML = (L.length ? L.map((x, i) => kort(x, i, s, L)).join('') : min || !U.length ? `<div class="tomt"><h3>${min ? `Den billigste som passer ${dem}, koster ${kr(min.o[PRIS])}.` : `Vi fant ingen ${hva} på lager som passer ${dem}.`}</h3><p>${min ? 'Øk budsjettet, så viser vi den.' : alle ? 'Ingen butikk vi følger, har en pakke i den lengden nå. Se bare ski i stedet.' : S.pakke ? 'Trykk på «Bare ski» over, så viser vi flere.' : S.hvem ? 'Prøv en annen skitype.' : 'Prøv en annen bruk, eller spør en butikk som måler spennet på hvert par.'}</p>${alle && !min ? `<button type="button" class="outline-btn" data-type="${s.hoyde < 115 ? 'smorefri' : 'felle'}">Se ${s.hoyde < 115 ? 'smørefrie ski' : 'felleski'}</button>` : ''}</div>` : '') +
    (U.length ? `<details class="usikre"${L.length ? '' : ' open'}><summary>${U.length} ${L.length ? 'til ' : ''}${S.hvem ? 'der butikken velger lengden' : 'i riktig lengde, men uten kjent vektområde'}</summary><p>Butikken må bekrefte at spennet passer før du kjøper en av disse.</p><ul>${U.map(({ p, o }) => `<li><a href="${esc(o[URL_])}" ${ut}>${esc(navn(p))}${o[PK] >= 0 ? ', pakke' : ''}${p.flex ? ', ' + FLEX[p.flex].toLowerCase() : ''}, ${o[LEN] ? o[LEN] + ' cm' : 'butikken velger lengden'}</a><span>${kr(o[PRIS])} hos ${esc(o[BUTIKK])}${o[PK] >= 0 && D.pk[o[PK]].m ? `<br>${D.pk[o[PK]].m === 'binding' ? 'Binding mangler' : 'Uklart innhold'}` : ''}${o[MEDLEM] ? `<br>Medlemmer: ${kr(o[MEDLEM])}` : ''}${o[PK] >= 0 ? '' : sett(p, o[PRIS], 'small')}</span></li>`).join('')}</ul></details>` : '');
}
const GLOSSAR = [['flex', 'Spenn', 'Hvorfor kroppsvekt betyr mer enn skilengde', 'skin', 'Spennet bestemmer hvordan skien presses mot snøen. Fellen skal løftes fri når du glir, og presses ned når du sparker fra. Be butikken vurdere det paret du får, for vekten og teknikken din.'], ['skin', 'Felleski', 'Feste uten daglig festesmøring', 'skin', 'Felleski er klassiskski med en fell i festesonen. Du trenger fortsatt å vedlikeholde fellen og glidsonen. En god match krever riktig spenn.'], ['wax', 'Smøreski', 'Hvorfor gidder noen smøre?', 'wax', 'Klassiske smøreski får feste fra smøring eller klister tilpasset snøen. Det gir mulighet for finjustering, men mer arbeid.'], ['crown', 'Smørefrie ski', 'Mønster i sålen i stedet for fell', 'crown', 'Smørefrie ski har et mønster i sålen som griper i snøen. De er enkle og rimelige, men glir tregere enn felleski. For små barn er de ofte nok.'], ['kombi', 'Kombiski', 'Ett par til to stilarter', 'combo', 'Kombiski kan brukes til både klassisk og skøyting. De er et kompromiss, men kan spare et barn i skiskolen for et ekstra par.'], ['dp', 'Stakeski', 'Når frasparket er byttet ut med stavtak', 'dp', 'Stakeski er laget for staking uten festesmøring. De er ikke et godt førstevalg for vanlige klassiske turer.'], ['skate', 'Skøyteski', 'Fristil og sidelengs fraspark', 'skate', 'Skøyteski er laget for skøyteteknikk. Bruk skøytesko med sidestøtte og staver tilpasset stilarten.'], ['binding', 'Bindinger og såler', 'NNN, Prolink, Turnamic, SNS, BC og SkateX', 'binding', 'Sko med NNN-såle passer normalt også i Prolink og Turnamic. SNS, NNN BC og SkateX har egne sko. Platen på skien er et eget krav. Sjekk begge før du kjøper.']];
function init() {
  render(); $('#glossary').innerHTML = GLOSSAR.map(([id, l, d, i, t]) => `<details class="guide-card" id="g-${id}"><summary>${skiIcon(i)}<span><b>${l}</b><small>${d}</small></span><i>+</i></summary><p>${t}</p></details>`).join('');
  const skjul = () => { S.vist = false; $('#results').hidden = true; }, topp = () => { const f = $('.finder'); if (f.getBoundingClientRect().top < $('.topp').offsetHeight) f.scrollIntoView(); };
  const go = v => { const [h, t] = v.split(':'); Object.assign(S, { type: null, hjelp: 0, grunn: '', bruk: null, slag: '', bs: 0, sort: 'match', hvem: +h, vekt: '', hoyde: '', b: +h ? 2500 : 4000 }, t ? { type: t, pakke: t === 'pakke' ? 1 : 0 } : { pakke: 0 }); skjul(); render(); $('#velger').scrollIntoView(); };
  const INN = { '#voksen': '0', '#barn': '1', '#skipakke-barn': '1:pakke' }, inn = () => INN[location.hash] && go(INN[location.hash]); addEventListener('hashchange', inn); inn(); // links from the clothing page
  document.addEventListener('click', e => {
    const c = e.target.closest?.('[data-go],[data-hvem],[data-type],[data-vetikke],[data-hjelp],[data-bruk],[data-pakke],[data-slag],[data-edit],#back,#show,#edit'); if (!c) return; const d = c.dataset, nullType = () => Object.assign(S, { type: null, hjelp: 0, grunn: '', bruk: null, slag: '', pakke: 0, bs: 0, sort: 'match' });
    if (d.go) go(d.go);
    else if (d.hvem) { if (+d.hvem === S.hvem) return; nullType(); Object.assign(S, { hvem: +d.hvem, vekt: '', hoyde: '', b: +d.hvem ? 2500 : 4000 }); skjul(); render(); topp(); }
    else if (d.type) { Object.assign(S, { type: d.type, slag: '', pakke: d.type === 'pakke' ? 1 : 0 }); skjul(); render(); topp(); }
    else if (d.vetikke) { S.hjelp = 1; render(); topp(); }
    else if (d.hjelp) { const x = HJELP[S.hvem][d.hjelp]; Object.assign(S, { type: x[2], bruk: x[3], grunn: x[4] }); skjul(); render(); topp(); }
    else if (d.pakke) { S.pakke = +d.pakke; resultater(); document.querySelector(`[data-pakke="${S.pakke}"]`).focus({ preventScroll: true }); }
    else if (d.slag != null) { S.slag = d.slag; resultater(); document.querySelector(`[data-slag="${S.slag}"]`).focus({ preventScroll: true }); }
    else if (d.bruk) { S.bruk = d.bruk; const v = S.vist; render(); if (v) resultater(); document.querySelector(`[data-bruk="${S.bruk}"]`).focus({ preventScroll: true }); }
    else if (d.edit || c.id === 'back') { nullType(); skjul(); render(); topp(); }
    else if (c.id === 'edit') $('#velger').scrollIntoView({ behavior: 'smooth' });
    else if (c.id === 'show') { const F = felt(), f = Object.keys(F).find(k => !gyldig(k)), b = !S.hvem && S.type !== 'stake' && !S.bruk; if (b || f) { $('#feil').textContent = b ? 'Velg hva du skal bruke skiene til.' : F[f][3]; $('#feil').hidden = false; document.querySelector(b ? '[data-bruk]' : `[data-felt=${f}]`).focus(); return; } $('#feil').hidden = true; S.vist = true; resultater(); $('#results').scrollIntoView({ behavior: 'smooth' }); }
  });
  document.addEventListener('input', e => { const t = e.target; if (t.dataset?.felt) { S[t.dataset.felt] = t.value.trim(); skjul(); } else if (t.id === 'budget') { S.b = +t.value; S.bs = 1; $('#open').checked = false; $('#bv').textContent = 'Maks ' + kr(S.b); if (S.vist) resultater(); } });
  document.addEventListener('change', e => { if (e.target.id === 'open') { S.bs = e.target.checked ? 0 : 1; $('#bv').textContent = S.bs ? 'Maks ' + kr(S.b) : ''; if (S.vist) resultater(); } else if (e.target.id === 'sort') { S.sort = e.target.value; resultater(); } });
  Pris.start({ nokkel: 'ski', finn, mine: 1, vindu }); // Bjellen husker valget. Listen «Mine varer» kommer med den felles løsningen for alle sidene.
}
globalThis.__GUARD__?.register('ski', { ranked, usikre, kort, HJELP, setD: d => { D = d; }, vindu });
if (globalThis.SKIDATA) { D = globalThis.SKIDATA; init(); } else fetch('data.json?v=2701010217').then(r => r.json()).then(d => { D = d; init(); }).catch(() => { $('#questionBody').textContent = 'Fikk ikke hentet skiene. Prøv igjen om litt.'; });
