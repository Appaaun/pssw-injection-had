// แชตบอตค้นข้อมูลยา: ค้นจาก drugs.json ล้วน ไม่มีการแต่งคำตอบ
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>s.toLowerCase().replace(/[®™]/g,'').replace(/\s+/g,' ').trim();
const R1=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i), R2=n=>R1(1,n).flatMap(p=>[p*10+1,p*10+2]);
// เอกสารอ้างอิงของ รพ.โพธิ์ศรีสุวรรณ (c,a: เลขหน้า*10 + 1 ครึ่งบน / 2 ครึ่งล่าง)
const DOC={
 c:{n:'คู่มือ HAD',f:'High Alert Drug รพ.โพธิ์ศรีสุวรรณ ปี 2568',ids:R2(7).slice(1),pn:i=>Math.floor(i/10)},
 a:{n:'HAD Card',f:'HAD Card รพ.โพธิ์ศรีสุวรรณ',ids:R2(6),pn:i=>Math.floor(i/10)},
 m:{n:'แบบเฝ้าระวัง',f:'แบบเฝ้าระวังการใช้ยา รพ.โพธิ์ศรีสุวรรณ',ids:R1(1,13),pn:i=>i},
 k:{n:'คู่มือยาฉีด',f:'แนวทางการบริหารยาฉีด รพ.โพธิ์ศรีสุวรรณ (2025)',ids:R1(2,39),pn:i=>i}};
const GRP=[['ช่วยชีวิตและเพิ่มความดัน','#8ecbc0'],['หัวใจเต้นผิดจังหวะ','#a9d6f5'],['ลดความดัน','#9ccb6b'],['เกลือแร่','#c3cdf2'],['ลิ่มเลือดและกันเลือดแข็ง','#f59383'],['Insulin','#ffd65a']];
const LB={form:'ชนิดและเวลาออกฤทธิ์',dil:'สารละลายที่ใช้ผสมได้',prep:'วิธีเตรียม',time:'เวลาและอัตราเร็วที่ให้',dose:'ขนาดยา',use:'ข้อบ่งใช้ / ขนาดยา / วิธีฉีด',adm:'การบริหารยา',ci:'ข้อห้าม / ข้อควรระวัง',ddi:'ยาที่ห้ามหรือระวังใช้ร่วม',note:'หมายเหตุ / ข้อควรระวัง',mon:'การติดตาม',call:'แจ้งแพทย์เมื่อ',adr:'อาการไม่พึงประสงค์',pt:'ผู้ป่วยควรรีบแจ้งเมื่อ',anti:'การแก้ไขเมื่อเกิดพิษ',renal:'การปรับยาตามสภาวะไต'};
const OPEN={c:['dil','prep','time','dose','note','ci','call'],a:['dil'],m:['form','dil','adm','dose','ci'],k:['dil','prep','time','use','note','renal']};
// หัวข้อที่ถามได้: คำในคำถาม, ช่องที่ดึงมาตอบ (ช่อง หรือ [ช่อง, ตัวกรองบรรทัด])
const TOP=[
 ['tbl','ตาราง',/ตาราง|table|protocol|flow ?chart|แผนผัง/,[]],
 ['call','เมื่อไรต้องแจ้งแพทย์',/แจ้ง|รายงานแพทย์|notify|เรียกแพทย์|ผิดปกติ/,['call','pt']],
 ['anti','การแก้ไขเมื่อเกิดพิษ',/แก้พิษ|ต้านพิษ|antidote|overdose|เกินขนาด|แก้ไข|วิตามินเค|vit ?k/,['anti',['use',/antidote|overdose|intox/i]]],
 ['stab','ความคงตัวและการเก็บ',/คงตัว|เก็บ|ตู้เย็น|แช่|stab|storage|อุณหภูมิ|แสง|อยู่ได้|กี่ชั่วโมง|กี่ชม|หมดอายุ/,[['note',/คงตัว|เก็บ|ตู้เย็น|แสง|ภายใน ?\d|ใช้ทันที|ควรใช้|ทิ้ง|สี|หลังผสม|หลังเจือจาง/],['adm',/คงตัว|เก็บ|ตู้เย็น|แสง|ภายใน 24|สีเข้ม|สีชมพู/],['prep',/คงตัว|แสง/]]],
 ['renal','การปรับตามไต',/ไต|renal|crcl|clcr|ckd|ฟอก/,['renal',['note',/renal|ไต/i],['ci',/ClCr|ไต|urine/i]]],
 ['preg','ตั้งครรภ์และให้นม',/ท้อง(?!เสีย)|ครรภ์|preg|ให้นม|นมบุตร|lact|breast/,[['note',/preg|lact|ครรภ์|น้ำ?นม|ให้นม/i],['ci',/ครรภ์/]]],
 ['mon','การติดตาม',/ติดตาม|monitor|มอนิเตอร์|เฝ้าระวัง|vital|วัด/,['mon','call',['note',/monitor|ติดตาม|ตรวจ|วัด|เช็ค/i]]],
 ['ddi','ยาที่ห้ามหรือระวังใช้ร่วม',/interaction|ตีกัน|ร่วมกับ|ใช้ร่วม|y-?site|เข้ากันไม่ได้|ห้ามผสม|incompat/,['ddi',['ci',/ร่วม/],['dil',/ห้าม|เท่านั้น|only/i],['note',/ห้ามผสม|สายเดียว|ร่วม|DI |ไม่ควรให้|เจือจางร่วม/]]],
 ['ci','ข้อห้ามและข้อควรระวัง',/ข้อห้าม|ห้ามใช้|ควรระวัง|contra|ข้อควร|แพ้/,['ci',['note',/ห้าม|ระวัง|หลีกเลี่ยง|แพ้/]]],
 ['adr','อาการไม่พึงประสงค์',/ข้างเคียง|adr|side ?effect|ไม่พึงประสงค์|อาการจาก|พิษ/,['adr','pt',['note',/อาจ|เกิด|ทำให้|side|effect/i]]],
 ['time','เวลาและอัตราเร็วที่ให้',/rate|เรท|อัตรา|เร็ว|กี่นาที|นานเท่า|นานแค่|กี่ ?ml|หยด|drip|push|ดริป|ฉีดนาน|เวลา/,['time',['adm',/rate|นาที|min|hr|pump|push|ช้า|ชั่วโมง|อัตรา/i],['dose',/rate|mcg\/|mg\/hr/i]]],
 ['prep','วิธีเตรียม',/เตรียม|เจือจาง|ละลายยา|ผสมยังไง|ผสมอย่างไร|ผสมเท่า|ความเข้มข้น|conc|dilut|ละลาย|อัตราส่วน|1 ?: ?\d|[248] ?: ?1/,['prep','dil',['adm',/เจือจาง|ผสม|ละลาย|เข้มข้น|up to|ml\)|diluent/i],['time',/concentration/i]]],
 ['dil','สารน้ำที่ผสมได้',/ผสม|สารน้ำ|สารละลาย|น้ำเกลือ|nss|d5w|d-5-w|เข้ากัน|solvent|fluid/,['dil','prep',['adm',/เจือจาง|ห้ามผสม|ผสมใน|สารน้ำ|สารละลาย|D5W|NSS/]]],
 ['ind','ข้อบ่งใช้',/ข้อบ่ง|ใช้ทำอะไร|รักษาอะไร|indication|คือยา|ยาอะไร/,['use']],
 ['dose','ขนาดยา',/ขนาด|dose|โดส|max|สูงสุด|เด็ก|ผู้ใหญ่|loading|maint|กี่ ?mg|เท่าไ|เท่าไห|inr|ปรับยา/,['dose','use','time',['adm',/mg|mcg|ขนาด/i]]]
];
// คำถามแบบ "ยาอะไรบ้าง..." ค้นทุกเอกสาร
const LISTS=[
 ['ยาที่เขียนว่าห้ามหรือไม่ควรเก็บในตู้เย็น',/(ห้าม|ไม่ควร|ไม่ให้).*(ตู้เย็น|แช่)/,/(ห้าม|ไม่ควร|ไมควร)[^•]{0,14}(ตู้เย็น|ตูเย็น|แช่)/],
 ['ยาที่ห้ามผสม NSS หรือให้ใช้ D5W เท่านั้น',/(ห้าม|ไม่ได้|ไม่เข้า|ไม่ควร).*(nss|saline|น้ำเกลือ)|(nss|น้ำเกลือ).*(ไม่ได้|ห้าม)|d5w เท่านั้น/,/ห้าม[^•]{0,20}(NSS|saline|NaCl)|NSS อาจตก|ใน saline|(D5W|5%DW|dextrose) เท่านั้น/i],
 ['ยาที่ห้ามผสม D5W/dextrose หรือให้ใช้ NSS เท่านั้น',/(ห้าม|ไม่ได้|ไม่เข้า|ไม่ควร).*(d5w|d-5-w|dextrose|glucose)|(d5w|dextrose).*(ไม่ได้|ห้าม)|nss เท่านั้น/,/(ห้าม|ไม่ควร|ไม่คงตัว|เข้ากันไม่ได้)[^•]{0,60}(D5W|D-5-W|dextrose|glucose)|NSS เท่านั้น/i],
 ['ยาที่ต้องเก็บให้พ้นแสง',/แสง|light/,/แสง(?!ไม่ได้)|light/i],
 ['ยาที่เขียนว่าต้องปรับขนาดตามไต',/ไต|renal/,/^ปรับ$|(ควร|ต้อง)?ปรับ(ขนาด|ลด)?[^•]{0,30}(renal|ไต)|ClCr/i,/ไต|renal/],
 ['ยาที่เป็น Pregnancy Category X',/(preg|category|ครรภ์|ท้อง).*\bx\b/,/category ?: ?X/i],
 ['ยาที่เป็น Pregnancy Category D',/(preg|category|ครรภ์|ท้อง).*\bd\b/,/category ?: ?[^•]{0,6}\bD\b|\(D /i],
 ['ยาที่ห้ามหรือไม่แนะนำฉีด IM',/(ห้าม|ไม่ควร).*\bim\b/,/(ห้าม|ไม่ควร|ไม่แนะนำ|หลีกเลี่ยง)[^•]{0,24}\bIM\b/],
 ['ยาที่ห้าม IV push / Direct IV',/(ห้าม|ไม่ควร).*(push|bolus|direct)/,/(ห้าม|หลีกเลี่ยง|ไม่แนะนำ|ไม่ควร)[^•]{0,24}(push|bolus|Direct IV|ทาง IV|เข้าทางหลอดเลือด)/i],
 ['ยาที่ให้ใช้ infusion pump',/pump|ปั๊ม/,/pump/i],
 ['ยาที่ต้องระวัง extravasation',/extravas|รั่วออกนอก|ยารั่ว/,/extravas/i]
];
const GEN={aminoglycoside:['Amikacin','Gentamicin','Kanamycin','Streptomycin'],'สารละลายด่าง':['Sodium bicarbonate'],'nitroglycerine':['Glyceryl trinitrate (Nitroglycerin)'],'polyvinyl':[],'phosphate':['Dipotassium phosphate']};
const FILL=/ยา(อะไร|ตัวไหน|ไหน|ใด|ตัวใด)?(บ้าง|ที่)?|บ้าง|ครับ|คับ|ค่ะ|คะ|หน่อย|ขอ(ข้อมูล)?|ไหม|มั้ย|หรือเปล่า|ยังไง|อย่างไร|อะไร|ได้|ให้|ใน|กับ|ของ|ที่|ต้อง|คือ|การ|วิธี|ฉีด|แล้ว|และ/g;

let D=[],AL=[],last=null,qs=[],pageAt=null;
const strip=d=>d.k||d.n.replace(/\(.*?\)/g,'').trim();
function build(){
 const no=/^(sodium|penicillin|insulin,?|human|rabies|tetanus|vitamin|calcium|potassium|magnesium|haloperidol|g|dipotassium)$/i;
 D.forEach((d,i)=>{d.i=i;const s=new Set([strip(d),...d.a]);const p=d.n.match(/\((.*?)\)/);if(p)p[1].split(/,\s*/).forEach(x=>s.add(x));const w=strip(d).split(/[ ,+]/)[0];if(!no.test(w))s.add(w);
  if(d.n==='Haloperidol')s.add('Haloperidol');s.forEach(x=>x.length>1&&AL.push([norm(x),d]))});
 AL.sort((a,b)=>b[0].length-a[0].length);
}
const thai=s=>/[\u0e00-\u0e7f]/.test(s);
function find(q){ // หาชื่อยาในคำถาม ยาวสุดก่อน
 let r=' '+norm(q)+' ',out=[];
 for(const [a,d] of AL){let i;
  if(thai(a))i=r.indexOf(a);
  else{const m=r.match(new RegExp('(^|[^a-z0-9])'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z0-9])'));i=m?m.index+m[1].length:-1}
  if(i>=0){if(!out.some(o=>o[1]===d))out.push([i,d]);r=r.slice(0,i)+'\u0001'.repeat(a.length)+r.slice(i+a.length)}}
 return {ds:out.sort((x,y)=>x[0]-y[0]).map(x=>x[1]),rest:r.replace(/\u0001+/g,' ').replace(/\s+/g,' ').trim()};
}
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function near(rest,max=6){ // คำที่คล้ายชื่อยา ให้เลือกยืนยัน ไม่เดาแทน
 const S=new Map();
 for(const t of rest.split(/[\s,?/]+/)){if(t.length<3)continue;
  for(const [a,d] of AL){let s=9;if(a.startsWith(t))s=0;else if(t.length>4&&a.length>4){const l=lev(t,a);if(l<=(t.length>7?3:2)&&l<t.length*.4)s=l}
   if(s<9&&(!S.has(d)||S.get(d)>s))S.set(d,s)}}
 return [...S].sort((x,y)=>x[1]-y[1]).slice(0,max).map(x=>x[0]);
}
const EN="1234567890-=qwertyuiop[]asdfghjkl;'zxcvbnm,./",TH="ๅ/-ภถุึคตจขชๆไำพะัีรนยบลฟหกดเ้่าสวงผปแอิืทมใฝ";
const swap=(s,f,t)=>[...s.toLowerCase()].map(c=>{const i=f.indexOf(c);return i<0?c:t[i]}).join('');

// ---- ดึงข้อความ
const blocks=L=>{const o=[];L.forEach(([p,t])=>{const nw=!o.length||/^(•|\*|\d+[.)])/.test(t)||/:$/.test(o[o.length-1][1].split('\n').pop())&&!/^[A-Z]/.test(t)&&o[o.length-1][0]!==p||hd(t);nw?o.push([p,t]):o[o.length-1][1]+='\n'+t});return o};
const hd=t=>/^(Adults?|Child(ren)?|Neonates?|Infants?( & | and )Children|Newborn|Neonate and Children|Newborn and Children|ห้ามใช้ใน|ระวังการใช้ใน|Treatment|Prophylaxis|Pregnancy Category|Breast Feeding|Pediatric|การแก้|IV (Route|form)|IM (Route|form)|SC Route|Oral Route|STEMI|Ischemic Stroke|Target INR|การปรับขนาดยาเพื่อ|Peripheral line|Central line|BW )/.test(t);
const getF=(r,f)=>(r.F[f]||[]).map(t=>[r.p,t]);
function pull(r,specs){const o=[];for(const s of specs){const [f,re]=Array.isArray(s)?s:[s];let L=getF(r,f);if(re)L=blocks(L).filter(x=>re.test(x[1]));if(L.length&&!o.some(x=>x[0]===f))o.push([f,L])}return o}
const pno=(k,i)=>'หน้า '+DOC[k].pn(i);
const pg=(k,i,l)=>`<button type="button" class="pg" data-pg="${k}${i}">${esc(l||pno(k,i))}</button>`;
const body=L=>L.flatMap(x=>x[1].split('\n')).map((t,i,A)=>`<p class="${/^•/.test(t)?'b':hd(t)||(/:$/.test(t)&&t.length<40)?'h':i&&/^•/.test(A[i-1])?'i':''}">${esc(t)}</p>`).join('');
const KEY=['dil','prep','time','adm','ci','call'];
const row=(l,L,c='')=>`<div class="row ${c}"><b>${esc(l)}</b><div>${body(L)}</div></div>`;
const wli=w=>`<li>${esc(w[2])} ${pg(w[0],w[1],DOC[w[0]].n+' '+pno(w[0],w[1]))}</li>`;
const wbox=d=>d.w?`<div class="warn"><b>ต้นฉบับมีจุดที่ต้องทวนสอบ</b><ul>${d.w.map(wli).join('')}</ul></div>`:'';
const isH=d=>d.g!==undefined;
function head(d){return `<div class="head${isH(d)?` g" style="--k:${GRP[d.g][1]}`:''}"><h3>${esc(d.n)}</h3>${isH(d)?'<span class="had">ยาเสี่ยงสูง</span>':''}</div>`}
const chip=(q,l)=>`<button type="button" class="chip" data-q="${esc(q)}">${esc(l||q)}</button>`;
function follow(d,skip){const s=strip(d),o=[];const has=k=>k==='tbl'?(d.t||[]).length:d.r.some(r=>pull(r,TOP.find(x=>x[0]===k)[3]).length);
 for(const [k,l,w] of [['dil','ผสมกับอะไรได้','ผสมกับอะไรได้'],['time','ให้เร็วแค่ไหน','อัตราเร็ว'],['stab','เก็บได้นานเท่าไร','คงตัว'],['call','แจ้งแพทย์เมื่อไร','แจ้งแพทย์'],['mon','ติดตามอะไร','ติดตาม'],['tbl','เปิดตาราง','ตาราง'],['dose','ขนาดยา','ขนาดยา'],['renal','ปรับตามไต','ปรับไต']])if(k!==skip&&has(k))o.push(chip(s+' '+w,l));
 return `<div class="foot"><div class="chips">${o.slice(0,6).join('')}${skip?chip(s,'ดูทั้งหมดของ '+s):''}</div></div>`}
const src=(r,rows)=>`<section class="src"><h4>${DOC[r.s].f} ${pg(r.s,r.p)}</h4><p class="sub">${esc(r.n)}</p>${rows}</section>`;
const tabs=d=>(d.t||[]).length?`<div class="tabs"><b>ตาราง</b>${d.t.map(t=>pg(t[0],t[1],t[2]+' ('+DOC[t[0]].n+' '+pno(t[0],t[1])+')')).join('')}</div>`:'';
function full(d){
 const h=d.r.map(r=>{const o=OPEN[r.s].filter(f=>r.F[f]),x=Object.keys(LB).filter(f=>r.F[f]&&!o.includes(f));
  return src(r,o.map(f=>row(LB[f],getF(r,f),KEY.includes(f)?'':'opt')).join('')+x.map(f=>`<details class="${KEY.includes(f)?'':'opt'}"><summary>${LB[f]}</summary>${row('',getF(r,f))}</details>`).join(''))}).join('');
 return `<article class="card full">${head(d)}${wbox(d)}${tabs(d)}${h}<div class="foot more"><p class="none">โหมดย่อซ่อนบางหัวข้อ เช่น ขนาดยา หมายเหตุ และการปรับตามไต</p><button type="button" class="chip" data-whole>ดูครบทุกหัวข้อ</button></div>${follow(d)}</article>`;
}
function topic(d,T){
 let h='',n=0;
 for(const r of d.r){const p=pull(r,T[3]);if(p.length){n++;h+=src(r,p.map(([f,L])=>row(LB[f],L)).join(''))}}
 const t=['tbl','dose','time','prep','dil'].includes(T[0])?tabs(d):'';
 if(!n&&!t)h=`<section class="src"><p class="none">ในเอกสารไม่มีข้อความเรื่อง${esc(T[1])}ของยานี้</p></section>`;
 return `<article class="card">${head(d)}${wbox(d)}${t}${h}${follow(d,T[0])}</article>`;
}
const every=d=>d.r.flatMap(r=>Object.keys(LB).flatMap(f=>blocks(getF(r,f)).map(x=>[r.s,...x,f])));
const hit=(d,L)=>`<div class="hit"><button type="button" data-q="${esc(strip(d))}">${esc(d.n)}</button>${L.map(x=>`<p>${esc((x[3]==='renal'?'ช่องปรับยาตามไต: ':'')+x[2].replace(/\n/g,' '))} ${pg(x[0],x[1],DOC[x[0]].n+' '+pno(x[0],x[1]))}</p>`).join('')}</div>`;
function listing(title,test){
 const R=D.map(d=>[d,every(d).filter(test)]).filter(x=>x[1].length);
 const li=R.map(([d,L])=>hit(d,L.slice(0,3)));
 return R.length?`<article class="card"><div class="head"><h3>${esc(title)}</h3><p>พบ ${R.length} รายการ จากคำที่เขียนในเอกสาร ยาที่ไม่ขึ้นแปลว่าไม่พบข้อความนี้ ไม่ได้แปลว่าทำได้</p></div><section class="src">${li.slice(0,20).join('')}${li.length>20?`<details><summary>ดูอีก ${li.length-20} รายการ</summary>${li.slice(20).join('')}</details>`:''}</section></article>`:'';
}
function pair(ds){
 let h='';
 ds.forEach(d=>ds.forEach(o=>{if(d===o)return;
  const names=AL.filter(a=>a[1]===o&&a[0].length>2).map(a=>a[0]);Object.entries(GEN).forEach(([g,l])=>l.includes(o.n)&&names.push(g));
  const re=new RegExp(names.map(n=>{const e=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return thai(n)?e:'(^|[^a-z])'+e+'s?(?![a-z])'}).join('|'),'i');
  const L=every(d).filter(x=>re.test(x[2])&&/ห้าม|ระวัง|ร่วม|ไม่ควร|ไม่สามารถ|สายเดียว|DI|interaction|เพิ่ม|ลด|ผสม|ปฏิกิริยา|Y-site|:/i.test(x[2])&&x[3]!=='use');
  if(L.length)h+=hit(d,L.slice(0,6))}));
 const nm=ds.map(strip).join(' + ');
 return `<article class="card"><div class="head"><h3>${esc(nm)}</h3></div><section class="src">${h?'<p class="sub">ข้อความในเอกสารที่พูดถึงยาอีกตัว</p>'+h:'<p>เอกสารที่ใช้อ้างอิงไม่มีข้อความที่พูดถึงยาคู่นี้ร่วมกัน <b>ไม่ได้แปลว่าให้ร่วมกันได้</b> ให้เช็คตาราง Y-site compatibility หรือถามเภสัชกร</p>'}</section><div class="foot"><div class="chips">${ds.map(d=>chip(strip(d),'ดู '+strip(d))).join('')}</div></div></article>`;
}
const say=t=>`<p class="say">${t}</p>`;
function warnAll(){return `<article class="card"><div class="head"><h3>จุดที่ต้องทวนสอบในต้นฉบับ</h3><p>พบตอนแปลงข้อมูล ตัวเลขในการ์ดยาคงตามต้นฉบับทุกจุด</p></div>${D.filter(d=>d.w).map(d=>`<section class="src"><h4>${esc(d.n)}</h4><ul class="wl">${d.w.map(wli).join('')}</ul></section>`).join('')}</article>`}
const rack=()=>`<article class="card"><div class="head"><h3>ยาเสี่ยงสูงของโรงพยาบาล</h3><p>แยกสีตามกลุ่มการใช้</p></div><div class="rack">${GRP.map(([n,c],i)=>`<span class="cls">${n}</span>`+D.filter(d=>d.g===i).map(d=>`<button type="button" class="tag" style="--k:${c}" data-q="${esc(strip(d))}">${esc(d.k||d.n)}</button>`).join('')).join('')}</div></article>`;
const az=()=>`<article class="card"><div class="head"><h3>รายชื่อยา ${D.length} รายการ</h3></div><div class="az">${D.map(d=>`<button type="button" data-q="${esc(strip(d))}"><span>${esc(d.n)}</span>${isH(d)?'<span class="had">HAD</span>':''}</button>`).join('')}</div></article>`;
function reply(q,again){
 const n=norm(q);
 if(/^(รายการ)?(ยาเสี่ยงสูง|ยา ?had|high alert|had)/.test(n)&&!find(q).ds.length)return rack();
 if(/^(รายชื่อยา|รายการยา|ยาทั้งหมด|มียาอะไรบ้าง)/.test(n))return az();
 if(/ทวนสอบ|ผิดในต้นฉบับ|จุดผิด/.test(n))return warnAll();
 if(/^(สวัสดี|หวัดดี|hello|hi|help|ช่วย|วิธีใช้)/.test(n))return say('พิมพ์ชื่อยาเพื่อดูข้อมูลทั้งหมด หรือพิมพ์ชื่อยาตามด้วยเรื่องที่อยากรู้ เช่น "vanco ให้นานกี่นาที" ถามต่อโดยไม่ต้องพิมพ์ชื่อยาซ้ำได้ เช่น "เก็บได้นานเท่าไร"');
 const {ds,rest}=find(q);
 const T=TOP.find(t=>t[2].test(ds.length?rest:n));
 const wantList=/ยา(อะไร|ตัวไหน|ไหน|ใด|ที่|กลุ่มไหน)|บ้าง|รายการ/.test(n);
 if(!ds.length||(wantList&&!ds.length)){
  const L=LISTS.find(l=>l[1].test(n));
  if(L&&(wantList||/^ยา/.test(n)||!last))return listing(L[0],x=>L[2].test(x[2])&&(!L[3]||x[3]==='renal'||L[3].test(x[2])));
 }
 if(ds.length>1){last=ds[0];const together=/กับ|ร่วม|\+|และ|y-?site|พร้อม|ผสม|สายเดียว|with|and/.test(rest)||!T;return together?pair(ds):ds.slice(0,4).map(d=>topic(d,T)).join('')}
 if(ds.length===1){last=ds[0];return T?topic(ds[0],T):full(ds[0])}
 const left=n.replace(FILL,' ').trim();
 const c=near(n);
 if(c.length){const w=T?' '+(rest.split(' ').slice(1).join(' ')||T[1]):'';return say('หมายถึงยาตัวไหน เลือกเพื่อยืนยัน')+`<div class="chips">${c.map(d=>chip(strip(d)+w,d.n)).join('')}</div>`}
 if(!again){for(const [f,t] of [[TH,EN],[EN,TH]]){const s=swap(q,f,t);if(s!==q&&find(s).ds.length)return say('น่าจะลืมเปลี่ยนภาษา อ่านเป็น "'+esc(s)+'"')+reply(s,1)}
  const s=swap(q,TH,EN);if(thai(q)&&near(s).length&&!T)return say('น่าจะลืมเปลี่ยนภาษา อ่านเป็น "'+esc(s)+'"')+reply(s,1)}
 if(T&&last&&!wantList)return topic(last,T);
 const words=left.split(/\s+/).filter(w=>w.length>1);
 if(words.length){const r=listing('ค้นคำว่า "'+words.join(' ')+'"',x=>words.every(w=>x[2].toLowerCase().includes(w)));if(r)return r}
 return say('ไม่พบในเอกสารที่ใช้อ้างอิง ลองพิมพ์ชื่อสามัญภาษาอังกฤษ หรือเปิดเมนูรายชื่อยาเพื่อเลือก');
}
const store={get(k,d){try{return JSON.parse(localStorage.getItem('phosi-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('phosi-'+k,JSON.stringify(v))}catch{}}};
let rec=store.get('recent',[]),pick=null;if(!Array.isArray(rec))rec=[];
const ico=i=>`<svg class="ic" aria-hidden="true"><use href="#i-${i}"/></svg>`;
// ปุ่มหัวข้อ: [ป้าย, คำที่ต่อท้ายชื่อยา, ไอคอน]
const TOOLS=[['ผสมกับอะไร','ผสมกับอะไรได้','beaker'],['อัตราเร็ว','อัตราเร็ว','drop'],['ความคงตัว','คงตัว','cold'],['แจ้งแพทย์เมื่อไร','แจ้งแพทย์','bell'],['ปรับตามไต','ปรับไต','time'],['ตาราง','ตาราง','table']];
function setPick(i){pick=i===pick?null:i;$('pick').textContent=pick===null?'':'หัวข้อ: '+TOOLS[pick][0];document.querySelectorAll('#tools [data-tool]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tool===pick));$('q').placeholder=pick===null?'พิมพ์ชื่อยา หรือพิมพ์ / เพื่อเลือกหัวข้อ':'พิมพ์ชื่อยา';$('sug').innerHTML=''}
function recents(){const f=norm($('filter').value),L=rec.filter(q=>!f||norm(q).includes(f));$('wipe').hidden=!rec.length;
 $('recent').innerHTML=L.map(q=>`<button type="button" data-q="${esc(q)}"><span>${esc(q)}</span></button>`).join('')||`<p>${rec.length?'ไม่พบคำถามนี้':'คำถามที่ถามแล้วจะอยู่ตรงนี้'}</p>`}
function ask(q,quiet){
 q=q.trim().slice(0,200);if(!q||!D.length)return;
 let h;try{h=reply(q)}catch(e){console.error(e);h=say('ค้นไม่สำเร็จ ลองพิมพ์ใหม่อีกครั้ง')}
 document.body.classList.remove('home','on');$('home').removeAttribute('aria-current');
 const m=document.createElement('div');m.className='me';m.innerHTML='<span>'+esc(q)+'</span>';
 const a=document.createElement('div');a.innerHTML=h;$('log').append(m,a);
 qs.push(q);qs=qs.slice(-15);$('q').value='';$('sug').innerHTML='';
 if(!quiet){rec=[q,...rec.filter(x=>x!==q)].slice(0,30);store.set('recent',rec);recents();m.scrollIntoView({block:'start'})}
}
const tools=()=>TOOLS.map((t,i)=>`<button type="button" data-tool="${i}">${ico(t[2])}${t[0]}</button>`).join('');
const opt=(q,l)=>`<button type="button" data-q="${esc(q)}">${esc(l)}</button>`;
function suggest(){const v=norm($('q').value);if(v[0]==='/'){$('sug').innerHTML=tools();return}
 if(v.length<2){$('sug').innerHTML='';return}
 const f=find(v);let c=f.ds;if(!c.length){c=near(v,6);if(!c.length&&thai(v))c=near(swap(v,TH,EN),6)}
 const w=pick===null?'':' '+TOOLS[pick][1];
 $('sug').innerHTML=(f.ds.length===1&&!w&&!f.rest?[['',''],...TOOLS.slice(0,4).map(t=>[' '+t[1],' '+t[0]])].map(x=>opt(strip(f.ds[0])+x[0],strip(f.ds[0])+x[1])):f.ds.length&&f.rest?[]:c.map(d=>opt(strip(d)+w,d.n+(w?' ('+TOOLS[pick][0]+')':'')))).join('')}
function detail(b){document.body.classList.toggle('brief',b);$('brief').setAttribute('aria-pressed',b);$('whole').setAttribute('aria-pressed',!b);store.set('brief',b)}
function fresh(){$('log').innerHTML='';last=null;qs=[];document.body.classList.add('home');document.body.classList.remove('on');$('home').setAttribute('aria-current','true');if(pick!==null)setPick(pick);$('q').value='';$('sug').innerHTML='';$('q').focus()}
function page(k,n){const c=DOC[k],i=Math.max(0,c.ids.indexOf(n));n=c.ids[i];pageAt=[k,i];const t=c.f+' '+pno(k,n);$('img').src='img/'+k+String(n).padStart(3,'0')+'.webp';$('img').alt=t;$('cap').textContent=t;$('prev').disabled=!i;$('next').disabled=i===c.ids.length-1;$('view').scrollTo(0,0);if(!$('dlg').open)$('dlg').showModal()}
const step=v=>{const [k,i]=pageAt,n=DOC[k].ids[i+v];if(n)page(k,n)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-q],[data-pg],[data-tool],[data-whole]');if(!b){if(!e.target.closest('.box'))$('sug').innerHTML='';return}
 const t=b.dataset;if(t.pg)page(t.pg[0],+t.pg.slice(1));else if(t.tool){const i=+t.tool;if($('q').value[0]==='/')$('q').value='';const v=$('q').value.trim();if(v&&find(v).ds.length)ask(v+' '+TOOLS[i][1]);else{setPick(i);$('q').focus()}}else if('whole' in t)detail(false);else{ask(t.q);if(pick!==null)setPick(pick)}});
$('ask').addEventListener('submit',e=>{e.preventDefault();let v=$('q').value.trim();if(!v||v[0]==='/')return;if(pick!==null){v+=' '+TOOLS[pick][1];setPick(pick)}ask(v);$('q').focus()});
$('q').addEventListener('input',suggest);$('q').addEventListener('keydown',e=>{if(e.key==='Escape')$('sug').innerHTML='';if(e.key==='ArrowDown'){const b=$('sug').querySelector('button');if(b){e.preventDefault();b.focus()}}});
$('sug').addEventListener('keydown',e=>{const s={ArrowDown:'nextElementSibling',ArrowUp:'previousElementSibling'}[e.key];if(s){e.preventDefault();(document.activeElement[s]||$('q')).focus()}if(e.key==='Escape'){$('sug').innerHTML='';$('q').focus()}});
$('plus').onclick=()=>{$('sug').innerHTML=$('sug').innerHTML?'':tools()};
$('filter').addEventListener('input',recents);$('wipe').onclick=()=>{rec=[];store.set('recent',rec);recents()};
$('menu').onclick=()=>document.body.classList.toggle(matchMedia('(max-width:900px)').matches?'on':'shut');$('shade').onclick=()=>document.body.classList.remove('on');
$('new').onclick=$('home').onclick=fresh;$('brief').onclick=()=>detail(true);$('whole').onclick=()=>detail(false);
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('zoom').onclick=()=>{const z=$('img').classList.toggle('z');$('zoom').textContent=z?'ย่อ':'ขยาย'};$('shut').onclick=()=>$('dlg').close();
$('dlg').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
async function start(s){
 try{const r=await fetch('drugs.json');if(!r.ok)throw r.status;D=await r.json()}catch(e){$('log').insertAdjacentHTML('beforeend',say('โหลดข้อมูลยาไม่สำเร็จ ลองเปิดหน้านี้ใหม่'));return}
 build();
 $('tools').innerHTML=TOOLS.map((t,i)=>`<button type="button" class="chip" aria-pressed="false" data-tool="${i}">${ico(t[2])}${t[0]}</button>`).join('');
 $('tries').innerHTML=['vancomycin ให้นานกี่นาที','norepinephrine ผสมอะไรได้','ยาอะไรห้ามแช่ตู้เย็นบ้าง','dopamine แจ้งแพทย์เมื่อไร'].map(q=>`<button type="button" class="chip fill" data-q="${q}">${q}</button>`).join('');
 (s.qs||[]).forEach(q=>ask(q,1));if(s.v)$('q').value=s.v;
 if(!(s.qs||[]).length&&matchMedia('(min-width:900px)').matches)$('q').focus();
}
detail(store.get('brief',false)===true);recents();
const hot=window.claude?.hot;hot?.snapshot(()=>({qs,v:$('q').value}));
if(typeof module==='undefined'){hot?.ready?hot.ready(d=>start(d||{})):start(hot?.data??{})}
