'use strict';
// Semua angka dan jawaban berasal dari teks. Aturan hanya mengubah cara memilih bukti.
const Atlas=(()=>{
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/\s+/g,' ').trim();
const stop=new Set('apa apakah bagaimana mengapa kenapa kapan berapa saya adalah ke di dari jika untuk dengan dan bagi atas yaitu pada bisa boleh bahwa ini itu akan harus kita mahasiswa amikom mau ingin atau saat dalam apakah siapa sebutkan sesuai perlu tiap masing saja ke yang ya kali tolong ada bandingkan perbedaan beda antara masingnya seperti secara setelahnya panjang mana aturan panduan menurut kapan sampai apa agar secara tentang'.split(' '));
const alias={sempro:'seminar proposal',spt:'seminar proposal tesis',ut:'ujian tesis',shpt:'seminar hasil penelitian tesis',semhas:'seminar hasil',dospem:'dosen pembimbing',durasi:'waktu presentasi',menit:'menit',lamanya:'waktu',font:'huruf',spasi:'spasi',margin:'tepi',marjin:'tepi',abstrak:'abstract',syarat:'persyaratan',syaratnya:'persyaratan',bimbingan:'bimbingan',mendaftar:'pendaftaran',daftar:'daftar',keterlambatan:'terlambat',revisi:'perbaikan',sidang:'ujian',cover:'sampul',ketebalan:'tebal',maksimum:'maksimal',minimalnya:'minimal',diambil:'ditempuh',mengambil:'ditempuh',jenisnya:'jenis',berapakah:'berapa'};
const words=t=>norm(t).replace(/([a-z]+)nya\b/g,'$1').replace(/\b[a-z]+\b/g,a=>Object.hasOwn(alias,a)?alias[a]:a).split(/[^a-z0-9]+/).filter(x=>x.length>1&&!stop.has(x));
const unique=a=>[...new Set(a)];
const terms=s=>new Set(words(s));
const has=(s,reg)=>reg.test(s);
const routes=['lomba tanpa publikasi','lomba dengan publikasi','jurnal bereputasi','umum'];
function route(t){return routes.find(x=>t.includes('jalur '+x)||x.startsWith('lomba')&&t.includes(x))||''}
const data=globalThis.PANDUAN.map((doc,i)=>{
 const raw=norm(doc.title+' '+doc.t), tokens=words(raw),freq=new Map();
 for(const k of tokens)freq.set(k,(freq.get(k)||0)+1);
 const cuts=doc.t.split(/(?:\s+|^)(?:[0-9]{1,2}\)|[a-z]\.|○|▪|●)\s+|(?<=[.!?])\s+/).map(t=>t.trim()).filter(t=>t.length>=14);
 for (const m of doc.t.matchAll(/(?:mengunggah|melampirkan)[^:]{0,76}:\s*a\.\s+.{10,680}?(?=\s+\d+\)|$)/gi))cuts.push(m[0]);
 return {...doc,i,raw,freq,len:tokens.length,route:route(raw),cuts:cuts.map(t=>({t,keys:terms(t),low:norm(t)}))};
});
const avg=data.reduce((v,d)=>v+d.len,0)/data.length,df=new Map();
for(const d of data)for(const k of d.freq.keys())df.set(k,(df.get(k)||0)+1);
const idf=k=>Math.log(1+(data.length-(df.get(k)||0)+.5)/((df.get(k)||0)+.5));
const sum=a=>a.reduce((v,b)=>v+b,0);
function bm(d,keys){return sum(keys.map(k=>{const f=d.freq.get(k)||0;return idf(k)*f*2.3/(f+1.3*(.25+.75*d.len/avg))}))}
function split(t){
 const parts=t.split(/\s+(?:dan|serta|dengan|dibandingkan|dibanding)\s+(?=(?:berapa|kapan|apa|bagaimana|durasi|waktu|ujian|seminar|mata kuliah|research|tes[ie]s|jumlah|batas|ukuran|syarat|tinggi|tepi|abstra|intisari)\b)/);
 return parts.filter(p=>words(p).length).slice(0,3)
}
function facts(q){
 const t=norm(q).replace(/\bsemhas\b/g,'seminar hasil').replace(/\bsempro\b/g,'seminar proposal').replace(/\but\b/g,'ujian tesis');
 const timing=/menit|durasi|berapa lama|alokasi waktu/.test(t);
 const slot=timing&&/\b(?:hadir|kehadiran|datang|sebelum)\b/.test(t)?'hadir':
   timing&&/tanya[ -]jawab|menjawab pertanyaan/.test(t)?'diskusi':
   timing&&/seminar/.test(t)&&!/presentasi|demo|ujian|semhas/.test(t)?'total':'';
 const dur=!slot&&/menit|durasi.{0,18}(?:presentasi|ujian|seminar)|lama.{0,20}presentasi|waktu presentasi/.test(t);
 const course=/sks|semester/.test(t);
 const focus=split(t);
 return {t,slot,dur,course,focus:focus.length?focus:[t],r:route(t),kelas:/\bpjj\b/.test(t)?'PJJ':/\breguler\b/.test(t)?'Reguler':''};
}
function analyze(q,agent=true){
 const f=facts(q),orig=unique(words(q));
 const initial=data.map(d=>({d,v:bm(d,orig)})).sort((a,b)=>b.v-a.v);
 const trace={awal:initial.filter(x=>x.v>0).slice(0,3).map(x=>x.d.p),jalur:f.r,kelas:f.kelas,aspek:[]};
 const jawaban=[],miss=[];
 if(agent&&(f.dur||/berkas|syarat/.test(f.t))&&f.t.includes('ujian')&&!f.r&&!/banding|beda/.test(f.t)){
  const opsi=unique(data.filter(d=>/ujian tesis/.test(d.raw)&&/menit/.test(d.raw)).map(d=>d.route).filter(Boolean));
  if(opsi.length>1)return {trace,jawaban,miss,opsi};
 }
 const parts=agent?f.focus:[f.t];
 for(const part of parts){
  const sem=part.includes('seminar hasil'),uj=part.includes('ujian'),rp=part.includes('research publication');
  const aspect=sem?'Seminar hasil':uj?'Ujian tesis':rp?'Research Publication':f.course&&part.includes('tesis')?'Tesis':'';
  const keys=unique(words(part+(agent&&f.slot?' '+({hadir:'hadir sebelum menit',diskusi:'tanya jawab menit',total:'seminar waktu menit'})[f.slot]:'')+(agent&&f.dur?' waktu presentasi menit':'')+(agent&&f.course?' semester sks':'')+(agent&&f.kelas==='PJJ'?' pjj':'')));
  const informative=keys.filter(k=>!['tesis','jalur','umum','pjj','reguler','buku','waktu','lama','maksimal','minimal','sistem'].includes(k));
  const seen=informative.filter(k=>df.has(k));
  const candidates=[];
  if(seen.length && seen.length>=informative.length*.47 && orig.some(k=>df.has(k)&&!['tesis','umum','jalur','pjj','reguler'].includes(k))){
   for(const {d,v} of (agent?initial:initial.slice(0,3))){
    if(agent&&uj&&f.r&&d.route&&d.route!==f.r)continue;
    if(agent&&f.dur&&part.includes('seminar')&&!uj&&d.route)continue;
    if(agent&&uj&&f.r&&/syarat|berkas/.test(part)&&(!d.raw.includes('ujian tesis')||d.route!==f.r))continue;
    if(agent&&f.dur&&uj&&!/ujian tesis/.test(d.raw))continue;
    if(agent&&f.dur&&sem&&!d.raw.includes('seminar hasil'))continue;
    if(agent&&f.dur&&part.includes('seminar proposal')&&!/presentasi dan demo/.test(d.raw))continue;
    const match=seen.filter(k=>d.freq.has(k)).length;
    if(!match||match<Math.min(2,seen.length))continue;
    const boost=agent?((f.r&&d.route===f.r?7:0)+(aspect&&norm(d.title).includes(norm(aspect))?15:0)):0;
    const base=agent ? .25*v+.75*bm(d,keys)+boost:v;
    for(const a of d.cuts){
     const common=keys.filter(k=>a.keys.has(k));
     if(!common.length||a.t.length>720||(!common.some(k=>seen.includes(k))&& !(/berkas/.test(part)&&a.low.includes('mengunggah'))))continue;
     if(agent&&f.slot){
      if(!/\d+\s*menit/.test(a.low))continue;
      if(uj&&!a.low.includes('ujian'))continue;
      if(!uj&&!part.includes('seminar')&&!/penguji|sidang/.test(part))continue;
      if(f.slot==='hadir'&&!/hadir.*sebelum/.test(a.low))continue;
      if(f.slot==='diskusi'&&!/tanya[ -]jawab/.test(a.low))continue;
      if(f.slot==='total'&&!/seminar.*(?:dalam waktu|selama)/.test(a.low))continue;
     }
     if(agent&&f.dur&&(!/\d[\d -]*\s*menit/.test(a.low)||!/\bpresentasi\b/.test(a.low)))continue;
     if(agent&&f.course&&f.kelas&&!/semester/.test(a.low))continue;
     if(agent&&f.course&&aspect==='Tesis'&&/research publication/.test(a.low))continue;
     if(agent&&f.course&&rp&&!/research publication/.test(a.low))continue;
     if(agent&&f.kelas==='PJJ'&&f.course&&!a.low.includes('pjj'))continue;
     let score=base+sum(common.map(k=>idf(k)))*2.1-0.003*a.t.length;
     if(agent){
      if(f.dur&&/waktu presentasi/.test(a.low))score+=7;
      if(/berapa|lama|ukuran|jumlah|batas|maksimal|kapan/.test(f.t)&&/\d/.test(a.t))score+=4;
      if(/berapa lama|batas waktu/.test(f.t)&&/minggu|hari|bulan|menit/.test(a.low))score+=7;
      if(/\d+\.\d+\.$/.test(a.low))score-=26;
      if(/kertas/.test(part)&&/gram|a4/.test(a.low))score+=12;
      if(a.low.endsWith(':'))score-=13;
      if(/syarat|berkas/.test(part)&&/mengunggah|melampirkan/.test(a.low)&&a.low.includes('a. '))score+=36;
      if(/syarat/.test(part)&&/syarat untuk|persyaratan untuk/.test(a.low))score+=18;
      if(/\bai\b/.test(part)&&/diperbolehkan|dilarang|tidak boleh/.test(a.low))score+=10;
      if(/warna/.test(part)&&a.low.includes('warna'))score+=8;
      if(/huruf|font/.test(part)&&/huruf.*\d/.test(a.low))score+=6;
      if(/kapan|jadwal|tanggal/.test(part)&&a.low.includes('tanggal'))score+=4;
      if(/terlambat/.test(part)&&a.low.includes('setelah tanggal'))score+=12;
     }
     candidates.push({p:d.p,id:d.i,t:a.t,judul:d.title,score,common});
    }
   }
  }
  candidates.sort((a,b)=>b.score-a.score);
  let best=candidates.find(a=>!jawaban.some(j=>j.t===a.t));
  if(best&&agent&&f.dur&&uj&&f.r&&!candidates.some(a=>data[a.id].route===f.r))best=null;
  if(best&&agent&&f.dur&&uj&&f.r)best=candidates.find(a=>data[a.id].route===f.r);
  trace.aspek.push({nama:aspect||part,kueri:keys.join(' '),pilihan:best?.p||null,halaman:unique(candidates.map(a=>a.p)).slice(0,3)});
  if(!best){miss.push(aspect||part);continue}
  const exact=best.t.match(/semester\s+(\d+)\s*\(atau semester\s+(\d+)\s+untuk (?:mahasiswa )?PJJ\).*?bobot\s+(?:sks\s*)?(\d+)/i);
  const short=agent&&exact&&f.kelas&&f.course&&!/banding|beda/.test(f.t)?f.kelas+' · Semester '+exact[f.kelas==='PJJ'?2:1]+', '+exact[3]+' SKS':'';
  jawaban.push({...best,aspect,short});
 }
 return {trace,jawaban,miss,opsi:[]}
}
return {analyze,data};
})();
if(typeof module!=='undefined')module.exports=Atlas;
