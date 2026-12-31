/* سيف المعرفة — حرب العقول وغزو الأقاليم (تالتة إعدادي) */
(function(){
'use strict';
const ARD=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar=n=>String(n).replace(/\d/g,d=>ARD[+d]);
const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ---------- الصوت ---------- */
const SFX={sah:['sfx-sah1-04726a37.mp3','sfx-sah2-b2132ca5.mp3','sfx-sah3-b4d2a2c8.mp3','sfx-sah4-8a90b4f6.mp3','sfx-sah5-dfe7a68a.mp3'],
 khatta:['sfx-khatta1-faed83a5.mp3','sfx-khatta2-d875fa53.mp3','sfx-khatta3-dff68bb5.mp3','sfx-khatta4-5704bd48.mp3']};
const STK={sah:['stk-sah1-6c7928ef.webp','stk-sah2-79700a6e.webp','stk-sah3-b2fb278e.webp'],khatta:['stk-khatta1-d117e894.webp','stk-khatta2-ed69eca1.webp','stk-khatta3-f0c8c113.webp']};
function playSfx(kind){try{const a=new Audio(SFX[kind][rnd(SFX[kind].length)]);a.volume=.6;a.play().catch(()=>{});}catch(e){}}
function sticker(kind){
  const img=el('div','stk');img.innerHTML='<img src="'+STK[kind][rnd(STK[kind].length)]+'" alt="">';
  document.body.appendChild(img);
  setTimeout(()=>{img.style.opacity='0';setTimeout(()=>img.remove(),400);},1900);
}
let voiceOn=true;
function say(line){
  if(!voiceOn||!('speechSynthesis' in window))return;
  try{const u=new SpeechSynthesisUtterance(line);u.lang='ar-EG';u.rate=1.05;u.pitch=.9;
    speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}
}

/* ---------- الخريطة ---------- */
const LANDS=[
 {id:0,n:'سيناء',k:'desert'},{id:1,n:'الدلتا',k:'green'},{id:2,n:'الإسكندرية',k:'sea'},
 {id:3,n:'الصعيد',k:'green'},{id:4,n:'الواحات',k:'desert'},{id:5,n:'البحر الأحمر',k:'sea'},
 {id:6,n:'النوبة',k:'desert'},{id:7,n:'الفيوم',k:'green'},{id:8,n:'القناة',k:'sea'},
 {id:9,n:'مطروح',k:'desert'},{id:10,n:'أسيوط',k:'green'},{id:11,n:'أسوان',k:'sea'}
];
const CASTLES=[
 {id:100,n:'قلعة الروم',e:'🏰',owner:'a',hits:0},
 {id:101,n:'قلعة الفرس',e:'🏯',owner:'b',hits:0},
 {id:102,n:'قلعتك',e:'🏰',owner:'you',hits:0}
];
const NAMES={you:'فارس المعرفة',a:'قائد الروم',b:'قائد الفرس'};
const COL={you:'#E8C46F',a:'#C8463D',b:'#2F6B8F'};

let T=[];  // territories
function newGame(){
  T=[];
  LANDS.forEach(l=>T.push({id:l.id,n:l.n,k:l.k,owner:null,castle:false,pts:100+rnd(3)*100}));
  CASTLES.forEach(c=>T.push({id:c.id,n:c.n,k:'castle',owner:c.owner,castle:true,hits:0,pts:1000}));
  S={round:1,phase:'expand',turn:'you',score:{you:0,a:0,b:0},acts:3,log:[],mode:MODE,
     power:{fifty:1,sage:1,freeze:1},used:0,over:false,qi:0,queue:[]};
  QB=shuffle(window.QBANK||[]);
}
let S={},QB=[],MODE='bot';
const NAMES2P={you:'اللاعب الأول',a:'اللاعب التاني',b:'قائد الفرس'};
function nameOf(p){return (MODE==='2p'&&NAMES2P[p])?NAMES2P[p]:NAMES[p];}

/* ---------- الأسئلة ---------- */
function nextQ(){
  if(!QB.length)QB=shuffle(window.QBANK||[]);
  return QB.pop();
}
let QA=null;
function askQuestion(mode,terr,cb){
  const q=nextQ();
  QA={q,mode,terr,cb,left:15,timer:null,locked:false,hidden:[]};
  renderQuestion();
  startTimer();
}
function startTimer(){
  clearInterval(QA.timer);
  QA.timer=setInterval(()=>{
    QA.left--;
    const bar=$('#qbar i'),num=$('#qtime');
    if(bar)bar.style.width=(QA.left/15*100)+'%';
    if(num)num.textContent=ar(Math.max(0,QA.left));
    if(QA.left<=0){clearInterval(QA.timer);resolve(-1);}
  },1000);
}
function renderQuestion(){
  const q=QA.q;
  const opts=q.o.map((o,i)=>'<button class="opt" data-i="'+i+'"><b>'+['أ','ب','جـ','د'][i]+'</b><span>'+o+'</span></button>').join('');
  const m=$('#modal');
  m.innerHTML='<div class="qbox">'
   + '<div class="qtop"><span class="qtag">'+(QA.terr?('إقليم '+QA.terr.n):'سؤال')+'</span>'
   +   '<span class="qtime-wrap">⏱ <b id="qtime">'+ar(QA.left)+'</b></span></div>'
   + '<div class="qbar" id="qbar"><i style="width:'+(QA.left/15*100)+'%"></i></div>'
   + '<p class="qtext">'+q.q+'</p>'
   + '<div class="opts" id="qopts">'+opts+'</div>'
   + '<div class="pw">'
   +   '<button class="pwbtn" id="pw50">٥٠:٥٠</button>'
   +   '<button class="pwbtn" id="pwsage">استشارة الحكيم</button>'
   +   '<button class="pwbtn" id="pwfreeze">تجميد الوقت</button>'
   + '</div></div>';
  m.hidden=false;
  m.querySelectorAll('.opt').forEach(b=>b.onclick=()=>resolve(+b.dataset.i));
  const setPw=(id,k,lbl)=>{const b=$('#'+id);if(!b)return;if(S.power[k]){b.textContent=lbl+' · متاح';b.classList.add('on');}else{b.textContent=lbl+' · مستخدم';b.disabled=true;}};
  setPw('pw50','fifty','٥٠:٥٠');setPw('pwsage','sage','استشارة الحكيم');setPw('pwfreeze','freeze','تجميد الوقت');
  $('#pw50').onclick=()=>usePower('fifty');
  $('#pwsage').onclick=()=>usePower('sage');
  $('#pwfreeze').onclick=()=>usePower('freeze');
}
function usePower(k){
  if(QA.locked)return;
  if(k==='fifty'){
    if(!S.power.fifty){toast('استخدمت ٥٠:٥٠ خلاص');return;}
    S.power.fifty=0;
    const wrong=shuffle([0,1,2,3].filter(i=>i!==QA.q.c)).slice(0,2);
    wrong.forEach(i=>{const b=document.querySelector('#qopts [data-i="'+i+'"]');if(b){b.disabled=true;b.classList.add('dim');}});
    say('اتشال جوابين، ركز في الباقي');
  }
  if(k==='sage'){
    if(!S.power.sage){toast('الحكيم استنفد استشاراته');return;}
    S.power.sage=0;
    const wrong=shuffle([0,1,2,3].filter(i=>i!==QA.q.c)).slice(0,2);
    wrong.forEach(i=>{const b=document.querySelector('#qopts [data-i="'+i+'"]');if(b){b.disabled=true;b.classList.add('dim');}});
    toast('الحكيم بيقول: الجواب مش في دول');
    say('الحكيم بيقولك، الجواب مش في الاتنين دول');
  }
  if(k==='freeze'){
    if(!S.power.freeze){toast('مفيش تجميد متبقي');return;}
    S.power.freeze=0;
    QA.left+=10;
    $('#qtime').textContent=ar(QA.left);
    toast('الوقت اتجمّد +١٠ ثواني');
    say('الوقت اتجمد، خد وقتك');
  }
  paintPower();
}
function resolve(i){
  if(QA.locked)return;
  QA.locked=true;
  clearInterval(QA.timer);
  const ok=i===QA.q.c;
  document.querySelectorAll('#qopts .opt').forEach(b=>{
    const bi=+b.dataset.i;b.disabled=true;
    if(bi===QA.q.c)b.classList.add('ok');
    else if(bi===i)b.classList.add('bad');
    else b.classList.add('dim');
  });
  const box=$('.qbox');
  box.appendChild(el('div','qfeed '+(ok?'good':'bad'),
    (ok?'<b>إجابة صح!</b> ':'<b>الإجابة الصح: '+['أ','ب','جـ','د'][QA.q.c]+'</b> ')+
    '<span>'+(QA.q.a||'')+'</span>'+
    (QA.q.e?'<i>'+QA.q.e+'</i>':'')));
  sticker(ok?'sah':'khatta');
  playSfx(ok?'sah':'khatta');
  if(ok)say(pickPraise());else say('مش مشكلة، الجواب الصح اتوضح قدامك');
  const btn=el('button','nextbtn',QA.mode==='attack'?'كمّل المعركة':'كمّل');
  btn.onclick=()=>{const cb=QA.cb;const res=ok;QA=null;const m=$('#modal');m.hidden=true;m.innerHTML='';cb(res);};
  box.appendChild(btn);
  setTimeout(()=>{if(QA&&QA.locked)btn.focus();},100);
}
function pickPraise(){
  const l=['إجابة صحيحة، عاش يا بطل','صح عليك، كده بنكسب أرض','برافو، ذكاء عالي','تمام، إقليم جديد في الطريق','إجابة نموذجية'];
  return l[rnd(l.length)];
}
function toast(t){
  const d=el('div','toast',t);document.body.appendChild(d);
  setTimeout(()=>d.classList.add('out'),1200);
  setTimeout(()=>d.remove(),1700);
}

/* ---------- اللعب ---------- */
function neighbors(terr){
  // كل الأقاليم متجاورة في الخريطة المصغّرة عدا القلاع (بتحتاج ٣ ضربات)
  return T.filter(t=>t.owner&&t.owner!==S.turn&&!t.castle);
}
function render(){
  const map=T.map(t=>{
    const own=t.owner?NAMES[t.owner]:'أرض محتلة';
    const cls='terr k-'+(t.k||'desert')+(t.castle?' castle':'')+(t.owner?' own-'+t.owner:'')+(!t.owner&&S.phase==='expand'?' open':'');
    const hits=t.castle&&t.hits?'<span class="hits">'+'●'.repeat(t.hits)+'</span>':'';
    return '<button class="'+cls+'" data-t="'+t.id+'" '+(canPick(t)?'':'disabled')+'>'
      + '<span class="tn">'+t.n+'</span>'
      + '<span class="tp">'+ar(t.pts)+'</span>'+hits
      + (t.owner?'<span class="flag" style="background:'+COL[t.owner]+'"></span><span class="own">'+NAMES[t.owner].replace('فارس المعرفة','أنت')+'</span>':'<span class="own free">فاضية</span>')
      + '</button>';
  }).join('');
  const pwr=['fifty','sage','freeze'].map(k=>{
    const lbl={fifty:'٥٠:٥٠',sage:'استشارة الحكيم',freeze:'تجميد الوقت'}[k];
    return '<span class="pwchip'+(S.power[k]?'':' used')+'">'+lbl+(S.power[k]?' · متاح':' · خلص')+'</span>';
  }).join('');
  const shown=(MODE==='2p')?['you','a']:['you','a','b'];
  const pbox=(p)=>'<div class="pbox'+(S.turn===p?' turn':'')+'" style="--c:'+COL[p]+'"><b>'+ar(S.score[p])+'</b><i>'+nameOf(p).replace('فارس المعرفة','أنت')+'</i></div>';
  $('#app').innerHTML=''
   + '<header class="hud">'
   +   '<button class="sound" id="snd">'+(voiceOn?'🔊':'🔇')+'</button>'
   +   shown.map(pbox).join('')
   + '</header>'
   + '<div class="phasebar"><span>'+(S.phase==='expand'?'مرحلة التوسّع':'مرحلة الهجوم')+'</span><b>الجولة '+ar(S.round)+'</b></div>'
   + '<div class="powers">'+pwr+'</div>'
   + '<div class="mapwrap"><div class="board">'+map+'</div></div>'
   + '<div class="scores">'
   +   shown.map(p=>'<span class="sc" style="--c:'+COL[p]+'"><b>'+nameOf(p)+'</b><i>'+ar(S.score[p])+' نقطة</i></span>').join('')
   + '</div>'
   + '<div class="log" id="log">'+S.log.slice(-3).map(l=>'<p>'+l+'</p>').join('')+'</div>'
   + '<p class="hint">'+((MODE==='2p')?('دور '+nameOf(S.turn)+' — '):'')+(S.phase==='expand'?'دوس على أرض فاضية واجاوب صح عشان تضمها':'دوس على إقليم تابع للخصم وهاجمه — القلعة بتقع بعد ٣ إجابات صح')+'</p>';
  document.querySelectorAll('.terr').forEach(b=>b.onclick=()=>pick(+b.dataset.t));
  $('#snd').onclick=()=>{voiceOn=!voiceOn;if(!voiceOn&&window.speechSynthesis)speechSynthesis.cancel();render();};
  paintPower();
}
function paintPower(){
  const chips=document.querySelectorAll('.pwchip');
  ['fifty','sage','freeze'].forEach((k,i)=>{if(chips[i])chips[i].classList.toggle('used',!S.power[k]);});
}
function canPick(t){
  if(S.over)return false;
  if(S.turn!=='you' && !(MODE==='2p' && S.turn==='a'))return false;
  if(S.phase==='expand')return !t.owner;
  return t.owner&&t.owner!=='you';
}
function pick(id){
  const t=T.find(x=>x.id===id);
  if(!canPick(t))return;
  const me=S.turn;
  const mode=S.phase==='expand'?'expand':'attack';
  askQuestion(mode,t,(ok)=>{
    if(ok){
      if(t.castle){
        t.hits=(t.hits||0)+1;
        S.score[me]+=300;
        log(nameOf(me)+' ضرب '+t.n+' — ضربة '+ar(t.hits)+' من ٣');
        if(t.hits>=3){t.owner=me;t.hits=0;S.score[me]+=1000;log('سقطت '+t.n+'! ضمها '+nameOf(me));say('سقطت القلعة');}
      }else{
        t.owner=me;S.score[me]+=t.pts;
        log(nameOf(me)+' ضم '+t.n+' (+'+ar(t.pts)+' نقطة)');
      }
    }else{
      log('فلتت '+t.n+' من '+nameOf(me));
    }
    afterPlayer();
  });
}
function log(t){S.log.push(t);}

function afterPlayer(){
  render();
  if(checkEnd())return;
  if(MODE==='2p'){
    if(S.turn==='you'){S.turn='a';render();return;}
    S.turn='you';S.round++;
    if(S.phase==='expand'&&S.round>2){S.phase='attack';log('بدأت مرحلة الهجوم');}
    render();checkEnd();return;
  }
  S.turn='a';render();
  setTimeout(()=>botTurn('a',()=>{S.turn='b';render();setTimeout(()=>botTurn('b',()=>{
    S.turn='you';S.round++;
    if(S.phase==='expand'&&S.round>2){S.phase='attack';log('بدأت مرحلة الهجوم — هاجم أقاليم الخصوم');say('انتهت مرحلة التوسع، ابدأ الهجوم');}
    render();checkEnd();
  }),700);}),700);
}
function botTurn(who,done){
  const targets=T.filter(t=>!t.castle&&(S.phase==='expand'?!t.owner:t.owner&&t.owner!==who));
  const castles=T.filter(t=>t.castle&&t.owner&&t.owner!==who);
  if(!targets.length&&!castles.length){done();return;}
  const t=targets.length?targets[rnd(targets.length)]:(castles.length?castles[rnd(castles.length)]:null);
  if(!t){done();return;}
  const ok=Math.random()<0.45;
  if(ok){
    if(t.castle){t.hits=(t.hits||0)+1;S.score[who]+=300;
      if(t.hits>=3){t.owner=who;t.hits=0;S.score[who]+=1000;log(NAMES[who]+' أسقط '+t.n);}
      else log(NAMES[who]+' ضرب '+t.n);
    }else{t.owner=who;S.score[who]+=t.pts;log(NAMES[who]+' خد '+t.n);}
  }else{
    log(NAMES[who]+' فشل في '+t.n);
  }
  render();
  done();
}
function checkEnd(){
  if(S.over)return true;
  const mine=T.filter(t=>t.owner==='you').length;
  const others=T.filter(t=>t.owner&&t.owner!=='you').length;
  const enemyCastles=T.filter(t=>t.castle&&t.owner&&t.owner!=='you').length;
  const myCastle=T.find(t=>t.castle&&t.id===102);
  if(enemyCastles===0||others===0){S.over=true;endScreen(true);return true;}
  if(myCastle.owner!=='you'){S.over=true;endScreen(false);return true;}
  if(S.round>16){
    S.over=true;
    const win=S.score.you>=Math.max(S.score.a,S.score.b);
    endScreen(win);return true;
  }
  return false;
}
function endScreen(win){
  const rank=['you','a','b'].sort((x,y)=>S.score[y]-S.score[x]);
  const place=rank.indexOf('you')+1;
  const medal=win?['الأول','التاني','التالت'][place-1]:'خسارة';
  say(win?'مبروك، كسبت المعركة، أنت فارس المعرفة':'انتهت المعركة، حاول تاني وتقدر تكسب');
  sticker(win?'sah':'khatta');playSfx(win?'sah':'khatta');
  $('#app').innerHTML='<div class="end '+(win?'win':'lose')+'">'
   + '<div class="medal">'+medal+'</div>'
   + '<h1>'+(win?'كسبت المعركة!':'خسرت الجولة')+'</h1>'
   + '<p class="end-sub">'+(win?'إمبراطوريتك بقت الأكبر في المنطقة':'الخصم كان أسرع… جرّب تاني')+'</p>'
   + '<div class="end-rows">'+(MODE==='2p'?['you','a']:['you','a','b']).map(p=>'<div class="end-row"><span style="color:'+COL[p]+'">'+nameOf(p)+'</span><b>'+ar(S.score[p])+' نقطة</b></div>').join('')+'</div>'
   + '<p class="end-note">'+ar(T.filter(t=>t.owner==='you').length)+' إقليم · لعبت '+ar(S.round)+' جولة · مجموعك '+ar(S.score.you)+' نقطة</p>'
   + '<button class="play" id="again">العب تاني</button></div>';
  $('#again').onclick=()=>{newGame();render();};
}

/* ---------- البداية ---------- */
function menu(){
  $('#app').innerHTML='<div class="menu">'
   + '<div class="crest"><svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#E8C46F" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l10 10M14 4L4 14M16 18l4 4M20 18l-4 4"/></svg></div>'
   + '<h1>سيف المعرفة</h1>'
   + '<p class="sub">حرب العقول وغزو الأقاليم — أسئلة تالتة إعدادي</p>'
   + '<div class="mcards">'
   +   '<div class="mcard"><span class="mic i1"></span><b>مرحلة التوسّع</b><i>جاوب صح وضم الأراضي الفاضية</i></div>'
   +   '<div class="mcard"><span class="mic i2"></span><b>مرحلة الهجوم</b><i>هاجم أقاليم الخصم في ١٥ ثانية</i></div>'
   +   '<div class="mcard"><span class="mic i3"></span><b>حصار القلاع</b><i>٣ إجابات صح تسقط القلعة</i></div>'
   + '</div>'
   + '<div class="modes"><button class="mode on" id="mBot">ضد البوت</button><button class="mode" id="m2p">لاعبين على نفس التليفون</button></div>'
   + '<button class="play" id="start">ابدأ المعركة</button>'
   + '<p class="tiny">'+ar((window.QBANK||[]).length)+' سؤال من نماذج تالتة إعدادي · إجاباتها النموذجية من البنك</p>'
   + '</div>';
  const mB=$('#mBot'),m2=$('#m2p');
  const paint=()=>{mB.classList.toggle('on',MODE==='bot');m2.classList.toggle('on',MODE==='2p');};
  mB.onclick=()=>{MODE='bot';paint();};
  m2.onclick=()=>{MODE='2p';paint();};
  $('#start').onclick=()=>{newGame();render();say('ابدأ المعركة، ووريهم قوتك');};
}
document.addEventListener('DOMContentLoaded',menu);
})();
