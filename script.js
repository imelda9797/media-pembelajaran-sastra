const $ = (s) => document.querySelector(s);
const screens = [...document.querySelectorAll('.screen')];
let stars = 0, unlocked = 1, soundOn = true;
const completed = new Set();
function show(id){
  screens.forEach(s=>s.classList.toggle('active',s.id===id));
  const order=['homeScreen','howScreen','mapScreen','mission1','mission2','mission3','mission4','mission5','finishScreen'];
  const n=order.indexOf(id); $('#progressBar').style.width=(Math.max(0,n)/(order.length-1)*100)+'%';
  $('#progressLabel').textContent = id==='homeScreen'?'Petualangan dimulai':id==='finishScreen'?'Petualangan selesai':'Langkah '+(n+1)+' dari 9';
  window.scrollTo({top:0,behavior:'smooth'});
}
function stopSpeech() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}

function closeMission() {
    stopSpeech();

    // Kode untuk menutup tampilan misi
    document.getElementById("missionModal").style.display = "none";
}

function updateStars(){ $('#starCount').textContent=stars; document.querySelectorAll('.star-live').forEach(x=>x.textContent=stars); }
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
function award(id){if(!completed.has(id)){completed.add(id);stars++;updateStars();}}
function unlockMap(){document.querySelectorAll('.map-stop').forEach((b,i)=>{const ok=i<unlocked;b.classList.toggle('unlocked',ok);b.classList.toggle('locked',!ok);b.querySelector('i').textContent=completed.has(i+1)?'✓':ok?'✦':'🔒';});}
function completeMission(n){award(n);unlocked=Math.max(unlocked,n+1);unlockMap();updateStars();}
$('#startBtn').onclick=()=>show('mapScreen');$('#howBtn').onclick=()=>show('howScreen');$('#howStart').onclick=()=>show('mapScreen');
document.querySelectorAll('.back-home').forEach(b=>b.onclick=()=>show('homeScreen'));
document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>show('mapScreen'));
document.querySelectorAll('.map-stop').forEach((b,i)=>b.onclick=()=>{if(i+1>unlocked){toast('Selesaikan misi sebelumnya dahulu, ya!');return;}show('mission'+(i+1));});
$('#soundBtn').onclick=()=>{soundOn=!soundOn;$('#soundBtn').textContent=soundOn?'♫':'♪';toast(soundOn?'Suara diaktifkan':'Suara dimatikan');};
function speak(text){if(!soundOn||!('speechSynthesis'in window)){toast('Fitur suara tidak tersedia di browser ini.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='id-ID';u.rate=.88;speechSynthesis.speak(u);}
const wordQs=[
 {a:'GI',b:'GI',opts:['GIGI','GIGI','GIGI','GIGI'],answer:0},
 {a:'MA',b:'KAN',opts:['MAKAN','MAKNA','KAMAR','MANIS'],answer:0},
 {a:'SE',b:'HAT',opts:['SAHAT','SEHAT','SEKAT','SEHAT'],answer:1}
];
let wi=0,wordDone=false;
function renderWord(){const q=wordQs[wi];$('#syllableA').textContent=q.a;$('#syllableB').textContent=q.b;$('#wordProgress').textContent=`${wi+1} dari ${wordQs.length}`;$('#wordFeedback').className='feedback';$('#wordFeedback').textContent='Pilih salah satu jawaban di atas.';$('#wordNext').disabled=true;wordDone=false;$('#wordChoices').innerHTML=q.opts.map((o,i)=>`<button class="choice-btn" data-i="${i}">${o}</button>`).join('');$('#wordChoices').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{if(wordDone)return;wordDone=true;const ok=+btn.dataset.i===q.answer;btn.classList.add(ok?'correct':'wrong');if(!ok)$('#wordChoices').children[q.answer].classList.add('correct');$('#wordFeedback').textContent=ok?'Hebat! Kamu berhasil merangkai kata.':'Belum tepat. Perhatikan kembali suku katanya, ya.';$('#wordFeedback').className='feedback '+(ok?'good':'bad');if(ok)award('w'+wi);$('#wordNext').disabled=false;});}
$('#wordNext').onclick=()=>{if(wi<wordQs.length-1){wi++;renderWord()}else{completeMission(1);show('mapScreen');toast('Misi 1 selesai! Misi berikutnya terbuka.')}};
renderWord();

const vocab=[
 {pic:'🦷',word:'GIGI',opts:['Bagian tubuh untuk mengunyah makanan','Alat untuk melihat','Bagian tubuh untuk berjalan'],answer:0},
 {pic:'🪥',word:'MENYIKAT',opts:['Membersihkan dengan gerakan sikat','Memotong menggunakan gunting','Membungkus dengan kertas'],answer:0},
 {pic:'🍬',word:'MANIS',opts:['Memiliki rasa seperti gula','Memiliki rasa asin','Memiliki rasa pahit'],answer:0}
];
let vi=0,vocabDone=false;
function renderVocab(){const q=vocab[vi];$('#vocabPicture').textContent=q.pic;$('#vocabWord').textContent=q.word;$('#vocabProgress').textContent=`${vi+1} dari ${vocab.length}`;$('#vocabFeedback').className='feedback';$('#vocabFeedback').textContent='Pilih arti kata yang tepat.';$('#vocabNext').disabled=true;vocabDone=false;$('#vocabChoices').innerHTML=q.opts.map((o,i)=>`<button class="choice-btn" data-i="${i}">${o}</button>`).join('');$('#vocabChoices').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{if(vocabDone)return;vocabDone=true;const ok=+btn.dataset.i===q.answer;btn.classList.add(ok?'correct':'wrong');if(!ok)$('#vocabChoices').children[q.answer].classList.add('correct');$('#vocabFeedback').textContent=ok?'Tepat! Kamu menemukan makna kata.':'Coba baca pilihan lainnya dengan teliti.';$('#vocabFeedback').className='feedback '+(ok?'good':'bad');if(ok)award('v'+vi);$('#vocabNext').disabled=false;});}
$('#vocabNext').onclick=()=>{if(vi<vocab.length-1){vi++;renderVocab()}else{completeMission(2);show('mapScreen');toast('Misi 2 selesai!')}};
renderVocab();

const sentences=['Gigi membantu kita mengunyah makanan.','Kita perlu menyikat gigi setiap pagi dan sebelum tidur.','Kurangi makanan dan minuman yang terlalu manis.'];
let si=0;
function renderSentence(){$('#sentenceNumber').textContent=String(si+1).padStart(2,'0');$('#sentenceText').textContent=sentences[si];$('#sentencePrev').disabled=si===0;$('#sentenceNext').textContent=si===sentences.length-1?'Selesaikan misi ✓':'Kalimat berikutnya ➜';}
$('#sentencePrev').onclick=()=>{si=Math.max(0,si-1);renderSentence()};
$('#sentenceNext').onclick=()=>{if(si<sentences.length-1){si++;renderSentence()}else{completeMission(3);show('mapScreen');toast('Misi membaca kalimat selesai!')}};
$('#readAloud').onclick=()=>speak(sentences[si]);renderSentence();

$('#textReadAloud').onclick=()=>speak('Ayo, Jaga Kesehatan Gigimu! Gigi memiliki peran penting bagi tubuh kita. Gigi membantu mengunyah makanan agar lebih mudah ditelan. Gigi juga membantu kita mengucapkan kata dengan jelas. Kita perlu menjaga kesehatan gigi setiap hari. Caranya adalah menyikat gigi pada pagi hari dan sebelum tidur. Gunakan sikat gigi dan pasta gigi yang sesuai. Selain itu, kurangi makanan dan minuman yang terlalu manis. Gigi yang bersih dan sehat membuat kita lebih nyaman saat makan dan berbicara. Karena itu, jangan lupa merawat gigimu, ya!');
$('#finishReading').onclick=()=>{completeMission(4);show('mapScreen');toast('Bacaan selesai! Lanjutkan ke misi terakhir.')};

const quizzes=[
 {q:'Apa gagasan utama bacaan “Ayo, Jaga Kesehatan Gigimu!”?',opts:['Pentingnya menjaga kesehatan gigi','Cara membuat sikat gigi','Jenis makanan kesukaan'],a:0,why:'Benar! Bacaan menjelaskan peran gigi dan cara menjaga kesehatannya.'},
 {q:'Kapan kita dianjurkan menyikat gigi?',opts:['Hanya saat gigi terasa sakit','Pagi hari dan sebelum tidur','Setelah bermain saja'],a:1,why:'Tepat! Bacaan menyebutkan pagi hari dan sebelum tidur.'},
 {q:'Informasi pendukung yang sesuai dengan bacaan adalah ...',opts:['Gigi membantu mengunyah makanan','Gigi digunakan untuk mendengar','Gigi membuat kita bisa berlari'],a:0,why:'Betul! Itu salah satu informasi yang mendukung gagasan utama.'}
];
let qi=0,quizDone=false;
function renderQuiz(){const q=quizzes[qi];$('#quizProgress').textContent=`${qi+1} dari ${quizzes.length}`;$('#quizNumber').textContent=qi+1;$('#quizQuestion').textContent=q.q;$('#quizFeedback').className='feedback';$('#quizFeedback').textContent='Pilih jawaban yang menurutmu tepat.';$('#quizNext').disabled=true;$('#quizNext').textContent=qi===quizzes.length-1?'Selesaikan petualangan ★':'Berikutnya ➜';quizDone=false;$('#quizChoices').innerHTML=q.opts.map((o,i)=>`<button class="choice-btn" data-i="${i}">${o}</button>`).join('');$('#quizChoices').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{if(quizDone)return;quizDone=true;const ok=+btn.dataset.i===q.a;btn.classList.add(ok?'correct':'wrong');if(!ok)$('#quizChoices').children[q.a].classList.add('correct');$('#quizFeedback').textContent=ok?q.why:'Belum tepat. Kamu boleh membaca kembali teksnya.';$('#quizFeedback').className='feedback '+(ok?'good':'bad');if(ok)award('q'+qi);$('#quizNext').disabled=false;});}
$('#quizNext').onclick=()=>{if(qi<quizzes.length-1){qi++;renderQuiz()}else{completeMission(5);$('#finalStars').textContent=stars;show('finishScreen')}};
renderQuiz();
$('#backMapFinish').onclick=()=>show('mapScreen');
$('#restartBtn').onclick=()=>{stars=0;unlocked=1;completed.clear();wi=vi=si=qi=0;updateStars();unlockMap();renderWord();renderVocab();renderSentence();renderQuiz();show('homeScreen')};
unlockMap();updateStars();
