// What to wear on cross-country skis. One table per activity: per layer a list of [warm enough down to this temperature, garment], first row that holds wins.
// The limits are our own rules of thumb (`beregnet`): Swix and the other guides we read give no degrees, only the principles. Of 235 garments one shop page gave a range (Craft Active Extreme X: -5 to +10, which fits `overtynn`). Sources with a number:
//  - thin race gloves are too cold below about -5: klikk.no glove test (13 pairs of trips, -13 to +5)
//  - thighs lose most heat while skiing, hands are the only part that felt clearly colder: PMC9666787 (biathletes, -2 and -6)
//  - hard training from -15 is not advised for everybody: sports doctor Endsjø, klikk.no
(function (g) {
const N = null, X = -99;
const LAG = [ // layer id, zone, label
 ['over1','Overkropp','Innerst'],['over2','Overkropp','Ytterst'],['vest','Overkropp','Vest'],['ben1','Bein','Innerst'],['ben2','Bein','Ytterst'],
 ['hode','Hode og hals','Hode'],['hals','Hode og hals','Hals'],['hender','Hender','Hender'],['fot','Føtter','Føtter'],['start','Når du står stille','Jakke']];
const R = {
 renn:   {over1:[[-3,'overtynn'],[X,'overvind']], over2:[[X,'racejakke']], vest:[[-10,N],[X,'vest']], ben1:[[1,N],[-4,'vindboxer'],[X,'longsvind']], ben2:[[X,'racebukse']],
          hode:[[1,'pannebånd'],[-11,'racelue'],[X,'varmlue']], hals:[[-7,N],[X,'hals']], hender:[[-5,'racehanske'],[-12,'varmhanske'],[X,'vott']], fot:[[-9,'tynnsokk'],[X,'ullsokk']], start:[[X,'startjakke']]},
 hard:   {over1:[[-4,'overtynn'],[X,'overvind']], over2:[[-14,'treningsjakke'],[X,'varmjakke']], vest:[[-6,N],[X,'vest']], ben1:[[0,N],[-5,'vindboxer'],[X,'longsvind']], ben2:[[X,'treningsbukse']],
          hode:[[1,'pannebånd'],[-10,'racelue'],[X,'varmlue']], hals:[[-6,N],[X,'hals']], hender:[[-5,'racehanske'],[-12,'varmhanske'],[X,'vott']], fot:[[-8,'tynnsokk'],[X,'ullsokk']], start:[[X,N]]},
 trening:{over1:[[-2,'overtynn'],[X,'overull']], over2:[[-8,'treningsjakke'],[X,'varmjakke']], vest:[[-12,N],[X,'vest']], ben1:[[0,N],[-7,'longstynn'],[X,'longsull']], ben2:[[-10,'treningsbukse'],[X,'varmbukse']],
          hode:[[2,'pannebånd'],[-7,'racelue'],[X,'varmlue']], hals:[[-5,N],[X,'hals']], hender:[[-1,'racehanske'],[-9,'varmhanske'],[X,'vott']], fot:[[-5,'tynnsokk'],[X,'ullsokk']], start:[[X,N]]},
 lang:   {over1:[[2,'overtynn'],[X,'overull']], over2:[[-5,'treningsjakke'],[X,'varmjakke']], vest:[[-9,N],[X,'vest']], ben1:[[2,N],[-3,'longstynn'],[X,'longsull']], ben2:[[-7,'treningsbukse'],[X,'varmbukse']],
          hode:[[3,'pannebånd'],[-4,'racelue'],[X,'varmlue']], hals:[[-2,N],[X,'hals']], hender:[[1,'racehanske'],[-6,'varmhanske'],[X,'vott']], fot:[[-1,'tynnsokk'],[X,'ullsokk']], start:[[-3,N],[X,'startjakke']]},
 pauser: {over1:[[X,'overull']], over2:[[-2,'treningsjakke'],[X,'varmjakke']], vest:[[-7,N],[X,'vest']], ben1:[[3,N],[-1,'longstynn'],[X,'longsull']], ben2:[[-4,'treningsbukse'],[X,'varmbukse']],
          hode:[[-1,'racelue'],[X,'varmlue']], hals:[[1,N],[X,'hals']], hender:[[-2,'varmhanske'],[X,'vott']], fot:[[X,'ullsokk']], start:[[X,'startjakke']]}};
const VARME = {overtynn:1,overvind:2,overull:2, racejakke:1,treningsjakke:2,varmjakke:3, vest:1, vindboxer:1,longstynn:2,longsvind:3,longsull:3, racebukse:1,treningsbukse:2,varmbukse:3, pannebånd:1,racelue:2,varmlue:3, hals:1, racehanske:1,varmhanske:2,vott:3, tynnsokk:1,ullsokk:2, startjakke:1};
const PLAGG = {
 overtynn:['Tynt superundertøy','flytter svetten ut'], overvind:['Superundertøy med vindtett front','stopper fartsvinden på brystet'], overull:['Ullundertøy','varmer selv når det er fuktig'],
 racejakke:['Tettsittende racejakke, eller racingdress','sitter tett og flagrer ikke'], treningsjakke:['Lett langrennsjakke','tar vinden, men slipper ut varme'], varmjakke:['Fôret langrennsjakke','med fôr, for lav fart eller streng kulde'],
 vest:['Tynn vest','varmer kroppen uten å stramme armene'], vindboxer:['Boxer med vindtett front','verner det som bør vernes'], longstynn:['Tynn stillongs','et lag på lårene'], longsvind:['Stillongs med vindtett front','lårene taper mest varme i fart'], longsull:['Ullstillongs','varm også når farten er lav'],
 racebukse:['Racetights eller tynn racebukse','tettsittende og lett'], treningsbukse:['Langrennsbukse','mer plass og mer vern enn racetights'], varmbukse:['Varm langrennsbukse','fôret eller børstet innside'],
 pannebånd:['Pannebånd','ørene dekkes, varmen slipper ut på toppen'], racelue:['Tynn lue','holder uten å koke hodet'], varmlue:['Varm lue','dekker ørene helt'], hals:['Hals','kan dras opp over nesa'],
 racehanske:['Tynn langrennshanske','best grep om staven'], varmhanske:['Fôret langrennshanske','tynne racehansker blir for kalde under ca. −5'], vott:['Vott eller trefingervott','fingrene varmer hverandre'],
 tynnsokk:['Tynn skisokk','trange sko gir kalde tær'], ullsokk:['Skisokk i ull','sjekk at skoen fortsatt har plass til tærne'], startjakke:['Varm jakke','på før start og i pauser, av når du går']};
const feels = s => s.temp - (s.vind ? 4 : 0) + ({fryser:-3, varm:3}[s.kropp] || 0);
function antrekk(s) {
  const f = feels(s), out = {};
  for (const [id] of LAG) { let k = R[s.act][id].find(r => f >= r[0])[1]; if (id === 'over1' && s.vat && k === 'overtynn' && !['renn','hard'].includes(s.act)) k = 'overull'; out[id] = k; }
  return out;
}
function endring(a, b) { const d = []; for (const [id] of LAG) if (a[id] !== b[id]) d.push([id, a[id], b[id]]); return d; }
g.KLAER = {LAG, R, VARME, PLAGG, feels, antrekk, endring};
})(typeof globalThis !== 'undefined' ? globalThis : window);
