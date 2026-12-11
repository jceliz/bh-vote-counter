// Botohan 2028 vote rules. Run once in a page; defines window.__an(text) -> {res:'ok',k} or {res:<reason>}.
// Rule (2026-12-07): a comment with 2+ names counts the FIRST name (by position), unless it also rejects someone.
// Candidate list: #1-#18 (Trillanes #18 added 2026-12-06). To add #19: extend CANDS, AL (aliases) and FUZ (long surnames), and the 1..18 range below.
(() => {
const CANDS={1:'Bam Aquino',2:'Vince Dizon',3:'Sara Duterte',4:'Bong Go',5:'Risa Hontiveros',6:'Benjamin Magalong',7:'Rodante Marcoleta',8:'Imee Marcos',9:'Isko Moreno',10:'Manny Pacquiao',11:'Robin Padilla',12:'Kiko Pangilinan',13:'Leni Robredo',14:'Martin Romualdez',15:'Mar Roxas',16:'Gibo Teodoro',17:'Raffy Tulfo',18:'Sonny Trillanes'};
const MAXN=18;
const AL={1:['bam','aquino'],2:['vince','dizon'],3:['sara','sarah','inday','duterte','du30'],4:['bong go','bonggo','bong'],5:['risa','riza','hontiveros'],6:['magalong','benjie','benjamin'],7:['marcoleta','rodante'],8:['imee','marcos'],9:['isko','moreno','domagoso','yorme'],10:['manny','pacquiao','pacman','pacquio','paquiao'],11:['robin','padilla','binoe'],12:['kiko','pangilinan'],13:['leni','robredo','lenie','leny','line','lini'],14:['romualdez','martin'],15:['mar roxas','roxas','mar'],16:['gibo','gibs','teodoro','gilberto'],17:['raffy','rafy','tulfo'],18:['trillanes','trilanes','trillianes','sentri','sen tri']};
const AMB=['duterte','du30','marcos','tulfo','aquino'];                       // bare surnames: only in short comments
const FUZ={robredo:13,pangilinan:12,hontiveros:5,pacquiao:10,teodoro:16,magalong:6,marcoleta:7,romualdez:14,domagoso:9,padilla:11,trillanes:18};
const EXCL=[/bong\s*bong/g,/\bp?bbm\b/g,/bong\s+revilla/g,/erwin\s+tulfo/g,/ben\s+tulfo/g,/digong/g,/rodrigo/g,/\bprrd\b/g,/ferdinand/g,/kris\s+aquino/g,/noy\w*\s+aquino/g];
const NEG=/(hindi\s+si|hinde\s+si|\bh?u?wag\b|ayaw\s+(ko|namin|kay)|never|basta\s+hindi|except|not\s+)/;
const RUDE=/(putang|puta\b|tangina|gago|ulol|\bbobo\b|tanga\b|inutil|punyeta|tarantado|kupal|pakyu|fuck|shit|leche|hayop\s+ka)/;
const VPW='(vp|v\\.p\\.?|vice\\s*president|vice|bise\\s*presidente|bise)';
function lev(a,b){ if(Math.abs(a.length-b.length)>1) return 9; const d=[]; for(let i=0;i<=a.length;i++){d[i]=[i]} for(let j=0;j<=b.length;j++)d[0][j]=j; for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1))} return d[a.length][b.length]; }
function findNames(s){ const found=new Set(), how=[], pos={}; const at=(k,i)=>{ if(pos[k]===undefined||i<pos[k]) pos[k]=i; };
  for(const k in AL){ for(const a of AL[k]){ const re=new RegExp('(^|[^a-z0-9])'+a.replace(/ /g,'\\s+')+'(?![a-z])'); const m=re.exec(s); if(m){found.add(+k);how.push(a);at(+k,m.index)} } }
  for(const tok of s.split(/[^a-z0-9]+/)){ if(tok.length>=6){ for(const w in FUZ){ if(!found.has(FUZ[w]) && lev(tok,w)===1){found.add(FUZ[w]);how.push('~'+tok);at(FUZ[w],s.indexOf(tok))} } } } return [found,how,pos]; }
function analyse(body){
  if(!body||!body.trim()) return {res:'empty'};
  let s=' '+body.toLowerCase().normalize('NFKD').replace(/\p{Mn}/gu,'')+' ';   // NFKD also turns 𝗯𝗼𝗹𝗱 letters into plain ones
  if(RUDE.test(s)) return {res:'rude'};
  for(const re of EXCL) s=s.replace(re,' xnotlistx ');
  s=s.replace(/#(leni|risa|gibo|sara|isko|bam|robin|kiko|imee|raffy|trillanes|sentri|manny|magalong)/g,' $1 ').replace(/\bnumbe\b/g,'number');
  const mal=s.match(/maliban\s+(?:lang\s+|lng\s+)?(?:kay|si)\s+(.*)$/s);       // "maliban lang kay X" = vote for X
  let scan= mal ? ' '+mal[1]+' ' : s;
  if(new RegExp('\\b'+VPW+'\\b').test(scan)){                                   // drop names marked VP/vice/bise
    scan=scan.replace(new RegExp('([a-z0-9]+(\\s+[a-z0-9]+)?)\\s+(?:for\\s+|as\\s+|sa\\s+)?'+VPW+'\\b','g'),' ');
    scan=scan.replace(new RegExp('\\b'+VPW+'\\s*[:\\-]?\\s*([a-z0-9]+(\\s+[a-z0-9]+)?)','g'),' ');
  }
  const [found,how,pos]=findNames(scan);
  const t=s.trim(); const nums=[];
  let m=t.match(/^(?:#|no\.?|number|num\.?)?\s*(\d{1,2})(?=$|[^\d%])/); if(m) nums.push(+m[1]);
  for(const mm of s.matchAll(/(?:#|\bno\.?|\bnumber|\bnum\.?)\s*(\d{1,2})\b/g)) nums.push(+mm[1]);
  const lp=t.match(/^(\d{1,2})\s*(?:at|and|o|or|,|&|\/)\s*(\d{1,2})\b/); if(lp){nums.push(+lp[1]);nums.push(+lp[2])}
  for(const n of nums) if(n>=1&&n<=MAXN){found.add(n);how.push('#'+n); const mm=new RegExp('(^|[^0-9])'+n+'(?![0-9])').exec(scan); const i=mm?mm.index:(mal?1e9:s.search(new RegExp('(^|[^0-9])'+n+'(?![0-9])'))); if(pos[n]===undefined||i<pos[n]) pos[n]=i;}
  if(found.size===0) return {res: s.includes('xnotlistx')?'not_on_list':'no_candidate'};
  if(found.size>1){                                                            // rule (user, 2026-12-07): 2+ names = the FIRST name counts
    if(!mal && NEG.test(s)) return {res:'two_or_more'};                         // ...unless the comment also rejects someone (stays not counted)
    const k=[...found].sort((a,b)=>(pos[a]??1e9)-(pos[b]??1e9))[0];
    return {res:'ok',k,first:true};
  }
  if(!mal && NEG.test(s)) return {res:'rejection'};
  if(how.every(h=>AMB.includes(h)) && t.split(/\s+/).length>4) return {res:'unclear'};
  return {res:'ok',k:[...found][0]};
}
window.__an=analyse; window.__CANDS=CANDS;
// write-ins worth tracking (accounts that mention a name not on the list)
window.__WRITEINS={'Vico Sotto':/\bvico\b/,'PBBM/BBM':/\bp?bbm\b|bong\s*bong|marcos\s+jr/,'Chel Diokno':/diokno|\bchel\b/,'Diwata':/diwata/,'Lito Lapid':/lapid/,
  'Erwin Tulfo':/erwin/,'Bosita':/bosita/,'Digong/PRRD':/digong|\bprrd\b|rodrigo/,'Baste Duterte':/baste|basti/,'Bong Revilla':/revilla/,'Sol Aragones':/aragones/,'Helen Tan':/helen\s*tan/};
// self-test (must print all true)
const T=[['Solid ang aming angkan at partido sa 2028 leni robredo kami lahat wla lalahok kahit 1',13],['Leni Risa or Gibo',13],['#16 GIBO nsa kanya ang galing at tapang',16],
 ['Lito Lapid- 1 bullet, 2hits...','no_candidate'],['Line po ako',13],['9 at 10',9],['Yung matalino Robin for president Bong Go for VP',11],['Kht cno wag lng DU30','rejection'],
 ['Puro panira ng Pilipinas ang karamihan ah.. Maliban lang kay gibo',16],['C pbbm paren habang buhay','not_on_list'],['13Leni rodredo',13],['Sentri na',18],['#RisaNa',5],['Numbe 13 po',13],['Wala akong iboboto jan','no_candidate'],['Gibo o Leni',16],['Wag si Sara, Leni ako','two_or_more'],['#18 Trillanes, pwede rin Risa',18],['Risa Hontiveros or Kiko',5]];
window.__anTest=T.map(([c,e])=>{const r=analyse(c);return (r.res==='ok'?r.k:r.res)==e});
})();
JSON.stringify(window.__anTest)
