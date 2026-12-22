'use strict';
const assert=require('node:assert/strict');
require('./data.js');
const {analyze,data}=require('./engine.js');
const run=q=>analyze(q).jawaban;
assert.equal(data.length,90);
const dua=run('Berapa durasi presentasi seminar hasil dan ujian tesis jalur umum?');
assert.equal(dua.length,2);
assert.notEqual(dua[0].p,dua[1].p);
const jalur=analyze('Berapa lama presentasi ujian tesis?');
assert.ok(jalur.opsi.length>1);
assert.equal(jalur.jawaban.length,0);
for(const r of jalur.opsi){
 const result=run('Berapa lama presentasi ujian tesis jalur '+r+'?');
 assert.equal(result.length,1);
 assert.equal(data[result[0].id].route,r);
}
const kelas=t=>run('Mahasiswa '+t+', semester berapa Research Publication dan mata kuliah Tesis?');
assert.equal(kelas('PJJ').length,2);
assert.equal(kelas('reguler').length,2);
assert.notEqual(kelas('PJJ')[0].short,kelas('reguler')[0].short);
for(const q of ['harga tiket ke bali','Apa cuaca besok?','', 'Siapa presiden Australia?'])assert.equal(run(q).length,0);
for(const q of ['Apa warna sampul laporan tesis?','Berapa ukuran huruf naskah tesis?','Kapan pendaftaran seminar proposal tesis?','Apa syarat mendaftar seminar hasil?','Berapa batas waktu perbaikan setelah ujian tesis jalur umum?']){
 for(const agent of [false,true]){
  const answers=analyze(q,agent).jawaban;
  assert.ok(answers.length>0,q);
  for(const a of answers) assert.ok(data[a.id].t.includes(a.t)&&a.p===data[a.id].p);
 }
}
for(const [question,pattern] of [
 ['Berapa menit sebelum seminar mahasiswa wajib hadir?',/hadir.*sebelum/i],
 ['Berapa waktu tanya jawab seminar dalam menit?',/tanya jawab/i],
 ['Berapa durasi seminar secara keseluruhan?',/menjawab.*dalam waktu/i],
 ['Berapa menit presentasi seminar proposal?',/presentasi dan demo/i]
]){
 const [answer]=run(question);
 assert.match(answer.t,pattern);
 assert.ok(data[answer.id].t.includes(answer.t));
}
console.log('Lulus uji pemisahan aspek, jalur, kelas, penolakan dan sumber.');
