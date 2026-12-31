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

/* ---------- الخريطة: محافظات مصر ---------- */
const REGIONS=window.EGMAP||[];
const SEA=['الإسكندرية','بورسعيد','السويس','البحر الأحمر','دمياط','كفر الشيخ'];
const DESERT=['مطروح','الوادي الجديد','شمال سيناء','جنوب سيناء','أسوان','الأقصر','قنا','سوهاج','المنيا','بني سويف','أسيوط','الفيوم'];
const CAPITALS={ 'القاهرة':'you', 'الإسكندرية':'a', 'أسيوط':'b' };
const NAMES={you:'فارس المعرفة',a:'قائد الروم',b:'قائد الفرس'};
const COL={you:'#E8C46F',a:'#C8463D',b:'#2F6B8F'};
let T=[],S={},QB=[],MODE='bot';
const NAMES2P={you:'اللاعب الأول',a:'اللاعب التاني',b:'قائد الفرس'};
function nameOf(p){return (MODE==='2p'&&NAMES2P[p])?NAMES2P[p]:NAMES[p];}
const LABEL_OFF={'كفر الشيخ':[-14,10],'الدقهلية':[16,6],'الغربية':[-10,14],'المنوفية':[12,12],'القليوبية':[-14,-6],'دمياط':[18,-8],'بورسعيد':[20,4],'الإسماعيلية':[14,10],'السويس':[16,4],'الجيزة':[-12,10],'القاهرة':[6,-12],'بني سويف':[-10,8],'الفيوم':[-12,4]};
function terrainOf(n){
  if(SEA.indexOf(n)>-1)return 'sea';
  if(n==='الشرقية'||n==='الدقهلية'||n==='الغربية'||n==='المنوفية'||n==='القليوبية'||n==='البحيرة'||n==='الإسماعيلية'||n==='القاهرة'||n==='الجيزة')return 'green';
  return 'desert';
}
function newGame(){
  T=REGIONS.map((r,i)=>{
    const cap=CAPITALS[r.n];
    return {id:i,n:r.n,k:terrainOf(r.n),d:r.d,cx:r.cx,cy:r.cy,adj:r.adj,big:r.big,
      owner:cap||null,castle:!!cap,hits:0,pts:cap?1000:(100+rnd(3)*100)};
  });
  S={round:1,phase:'expand',turn:'you',score:{you:0,a:0,b:0},acts:3,log:[],mode:MODE,
     power:{fifty:1,sage:1,freeze:1},used:0,over:false,qi:0,queue:[]};
  QB=shuffle(window.QBANK||[]);
}
function myLands(p){return T.filter(t=>t.owner===p);}
function adjacentToOwned(p){
  const own=myLands(p), out=[];
  own.forEach(o=>o.adj.forEach(i=>{const t=T[i];if(t&&t.owner!==p&&out.indexOf(t)<0)out.push(t);}));
  return out;
}
function buildLattice(){return null;}
function mapSVG(){
  const cells=T.map(t=>{
    const own=t.owner?COL[t.owner]:null;
    const can=canPick(t);
    return '<g class="rgn'+(can?' can':'')+(t.owner?' own-'+t.owner:'')+'" data-t="'+t.id+'">'
      + '<path d="'+t.d+'" fill="url(#'+(t.k==='sea'?'tSea':(t.k==='green'?'tGreen':'tDesert'))+')" stroke="rgba(10,5,2,.92)" stroke-width="1.4"/>'
      + (own?'<path d="'+t.d+'" fill="'+own+'" opacity=".62"/><path d="'+t.d+'" fill="none" stroke="'+own+'" stroke-width="2.4"/>':'')
      + (can?'<path d="'+t.d+'" fill="#fff" opacity=".07"/>':'')
      + (t.castle?'<g transform="translate('+t.cx+','+(t.cy-8)+')"><circle r="11" fill="rgba(232,196,111,.18)" stroke="rgba(232,196,111,.5)" stroke-width="1"/><path d="M-7 6V-3l2.3 1.6V-4l2.3 1.6V-4l2.3 1.6V-4l2.3 1.6v8.8z" fill="rgba(26,15,7,.85)" stroke="#FFE9B0" stroke-width="1.4" stroke-linejoin="round"/><path d="M-8.5 6h17" stroke="#FFE9B0" stroke-width="1.4"/></g>':'')
      + (t.big||t.castle?'<text class="rgn-n" x="'+(t.cx+((LABEL_OFF[t.n]||[0,0])[0]))+'" y="'+(t.cy+(t.castle?20:4)+((LABEL_OFF[t.n]||[0,0])[1]))+'">'+t.n+'</text>':'<circle cx="'+t.cx+'" cy="'+t.cy+'" r="1.6" fill="#FFE9B0" opacity=".85"/>')
      + (t.castle?'<text class="rgn-h" x="'+t.cx+'" y="'+(t.cy+24)+'">'+('●'.repeat(t.hits||0))+'</text>':'')
      + '</g>';
  }).join('');
  const HH=(window.EGH||430);
  return '<svg class="map" viewBox="0 0 340 '+HH+'" preserveAspectRatio="xMidYMid meet">'
   + '<defs>'
   + '<linearGradient id="tDesert" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8A6A32"/><stop offset="1" stop-color="#5B4520"/></linearGradient>'
   + '<linearGradient id="tGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A6A40"/><stop offset="1" stop-color="#22402A"/></linearGradient>'
   + '<linearGradient id="tSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A6580"/><stop offset="1" stop-color="#15384C"/></linearGradient>'
   + '</defs>'
   + '<rect x="0" y="0" width="340" height="'+HH+'" rx="16" fill="#1B0F06"/>'
   + '<g opacity=".18" stroke="#E8C46F" stroke-width="1" fill="none">'
   +   '<path d="M0 40h340M0 90h340M0 140h340M0 190h340M0 240h340M0 290h340M0 340h340M0 390h340"/>'
   + '</g>'
   + cells + '</svg>';
}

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
  const pwr=['fifty','sage','freeze'].map(k=>{
    const lbl={fifty:'٥٠:٥٠',sage:'استشارة الحكيم',freeze:'تجميد الوقت'}[k];
    return '<span class="pwchip'+(S.power[k]?'':' used')+'">'+lbl+(S.power[k]?' · متاح':' · خلص')+'</span>';
  }).join('');
  const shown=(MODE==='2p')?['you','a']:['you','a','b'];
  const pbox=(p)=>{const lands=T.filter(t=>t.owner===p).length;
    return '<div class="pbox'+(S.turn===p?' turn':'')+'" style="--c:'+COL[p]+'">'
      + '<div class="pb-top2"><b>'+nameOf(p).replace('فارس المعرفة','أنت')+'</b><span>'+ar(S.score[p])+'</span></div>'
      + '<div class="pbar"><i style="width:'+Math.min(100,Math.round(lands/27*100))+'%"></i><span class="q3">'+(lands?ar(lands)+' إقليم':'???')+'</span><em>🏰</em></div></div>';};
  $('#app').innerHTML=''
   + '<header class="hud">'
   +   '<button class="sound" id="snd">'+(voiceOn?'🔊':'🔇')+'</button>'
   +   shown.map(pbox).join('')
   + '</header>'
   + '<div class="phasebar"><span>'+(S.phase==='expand'?'مرحلة التوسّع':'مرحلة الهجوم')+'</span><b>الجولة '+ar(S.round)+'</b></div>'
   + '<div class="powers">'+pwr+'</div>'
   + '<div class="mapwrap">'+mapSVG()
   +   '<div class="legend"><span class="lg"><i class="sw sea"></i>بحر</span><span class="lg"><i class="sw green"></i>دلتا ووادي</span><span class="lg"><i class="sw desert"></i>صحراء</span>'
   +   '<span class="lg"><i class="sw own" style="background:'+COL.you+'"></i>أنت</span><span class="lg"><i class="sw own" style="background:'+COL.a+'"></i>الروم</span><span class="lg"><i class="sw own" style="background:'+COL.b+'"></i>الفرس</span></div>'
   + '</div>'
   + '<div class="scores">'
   +   shown.map(p=>'<span class="sc" style="--c:'+COL[p]+'"><b>'+nameOf(p)+'</b><i>'+ar(S.score[p])+' نقطة</i></span>').join('')
   + '</div>'
   + '<div class="log" id="log">'+S.log.slice(-3).map(l=>'<p>'+l+'</p>').join('')+'</div>'
   + '<p class="hint">'+((MODE==='2p')?('دور '+nameOf(S.turn)+' — '):'')+(S.phase==='expand'?'دوس على أرض فاضية واجاوب صح عشان تضمها':'دوس على إقليم تابع للخصم وهاجمه — القلعة بتقع بعد ٣ إجابات صح')+'</p>';
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>pick(+b.dataset.t));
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
  return t.owner!==S.turn && adjacentToOwned(S.turn).indexOf(t)>-1;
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
  let targets=adjacentToOwned(who);
  if(!targets.length)targets=T.filter(t=>!t.owner);
  if(!targets.length){done();return;}
  const t=targets[rnd(targets.length)];
  const ok=Math.random()<0.45;
  if(ok){
    if(t.castle){t.hits=(t.hits||0)+1;S.score[who]+=300;
      if(t.hits>=3){t.owner=who;t.hits=0;S.score[who]+=1000;log(nameOf(who)+' أسقط '+t.n);}
      else log(nameOf(who)+' ضرب '+t.n);
    }else{t.owner=who;S.score[who]+=t.pts;log(nameOf(who)+' خد '+t.n);}
  }else{
    log(nameOf(who)+' فشل في '+t.n);
  }
  render();
  done();
}
function checkEnd(){
  if(S.over)return true;
  const mine=T.filter(t=>t.owner==='you').length;
  const others=T.filter(t=>t.owner&&t.owner!=='you').length;
  const enemyCastles=T.filter(t=>t.castle&&t.owner&&t.owner!=='you').length;
  const myCastle=T.find(t=>t.castle&&t.n==='القاهرة');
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
   + '<button class="play" id="again">العب تاني</button>'
   + '<button class="share" id="share">شارك نتيجتك</button></div>';
  $('#again').onclick=()=>{newGame();render();};
  $('#share').onclick=async()=>{
    const txt='لعبت سيف المعرفة — تالتة إعدادي، وجبت '+ar(S.score.you)+' نقطة في '+ar(S.round)+' جولة. العب معايا: https://shazly-arabic.github.io/sayf-almarifa-3prep/';
    try{ if(navigator.share){ await navigator.share({title:'سيف المعرفة',text:txt}); return; } }catch(e){}
    try{ await navigator.clipboard.writeText(txt); toast('النتيجة اتنسخت — الصقها في واتساب'); }catch(e){ toast('مش قادر أشارك من المتصفح ده'); }
  };
}

/* ---------- البداية ---------- */

/* ===== السؤال التقديري: أسبقية اختيار القلاع ===== */
const ESTCOL={you:'#3F6FA8',a:'#4E9A6B',b:'#B84A4A'};
let EST=null;
function toNum(s){
  s=String(s||'').replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/[\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)-0x06F0));
  s=s.replace(/[^\d]/g,'');
  return s?parseInt(s,10):0;
}
function showEstimation(){
  const bank=window.ESTBANK||[];
  if(!bank.length){beginPlay('you');return;}
  const q=bank[rnd(bank.length)];
  const seats=(MODE==='2p')?['you','a']:['you','a','b'];
  const humans=(MODE==='2p')?['you','a']:['you'];
  EST={q:q,seats:seats,humans:humans,hi:0,g:{},left:20,timer:null,done:false};
  render();
  const ov=el('div','estov');ov.id='estov';
  ov.innerHTML=''
   +'<div class="esttop"><b id="estsec">'+ar(20)+'</b><span>المرحلة الأولى: أجب بدقة على السؤال التقديري لتفوز بأسبقية اختيار مواقع قلاعك وعاصمتك</span></div>'
   +'<div class="estcard">'
   + '<div class="esthead"><b>توزيع القلاع والأقاليم</b><span class="estpill">سؤال التقديري</span></div>'
   + '<p class="estq">'+q.q+'</p>'
   + '<div class="esttrack"><i id="estfill"></i></div>'
   + '<div class="estrow"><input id="estin" inputmode="numeric" autocomplete="off" placeholder="اكتب رقمك التقديري مثل: ١٩٩١"><button class="estbtn" id="estok">تأكيد الإجابة</button></div>'
   + '<div class="estwho" id="estwho">'+(humans.length>1?('دور '+nameOf(humans[0])):'')+'</div>'
   + '<div class="estbars">'+seats.map(p=>'<div class="estbar" data-p="'+p+'" style="--c:'+ESTCOL[p]+'"><i></i><span class="q3">???</span><em>🏰</em></div>').join('')+'</div>'
   + '<div class="estfoot"><span class="estpill2">معرفة واستراتيجية</span><i>الأقرب للرقم الصحيح يختار أرضه الأول</i></div>'
   + '</div>';
  $('#app').appendChild(ov);
  $('#estok').onclick=()=>estSubmit();
  $('#estin').addEventListener('keydown',e=>{if(e.key==='Enter')estSubmit();});
  setTimeout(()=>{try{$('#estin').focus();}catch(e){}},250);
  EST.timer=setInterval(()=>{
    EST.left--;
    const s=$('#estsec'),f=$('#estfill');
    if(s)s.textContent=ar(Math.max(0,EST.left));
    if(f)f.style.width=Math.min(100,(20-EST.left)/20*100)+'%';
    if(EST.left<=0){clearInterval(EST.timer);estSubmit();}
  },1000);
  say('السؤال التقديري: '+q.q);
}
function estSubmit(){
  if(!EST||EST.done)return;
  const who=EST.humans[EST.hi];
  const v=toNum($('#estin')?$('#estin').value:'');
  EST.g[who]=v>0?v:0;
  EST.hi++;
  if(EST.hi<EST.humans.length){
    $('#estin').value='';
    const w=$('#estwho');if(w)w.textContent='دور '+nameOf(EST.humans[EST.hi])+' — اكتب رقمك من غير ما تشوف رقم اللي قبلك';
    try{$('#estin').focus();}catch(e){}
    return;
  }
  finishEst();
}
function finishEst(){
  EST.done=true;clearInterval(EST.timer);
  const q=EST.q;
  const spread=[0.35,0.5,0.65,0.8,1.25,1.45,1.6];
  EST.seats.forEach(p=>{
    if(EST.g[p]==null||!EST.g[p]){
      const f=spread[rnd(spread.length)]+(Math.random()*0.16-0.08);
      EST.g[p]=Math.max(1,Math.round(q.a*f));
    }
  });
  const order=EST.seats.slice().sort((x,y)=>Math.abs(EST.g[x]-q.a)-Math.abs(EST.g[y]-q.a));
  const i1=$('#estin'),b1=$('#estok');
  if(i1)i1.disabled=true;if(b1)b1.disabled=true;
  order.forEach((p,i)=>setTimeout(()=>{
    const bar=document.querySelector('.estbar[data-p="'+p+'"]');
    if(bar){
      bar.querySelector('.q3').textContent=ar(EST.g[p]);
      const near=Math.max(0,1-Math.abs(EST.g[p]-q.a)/Math.max(1,q.a));
      bar.querySelector('i').style.width=Math.round(12+near*88)+'%';
      if(i===0)bar.classList.add('win');
    }
    const w=$('#estwho');
    if(i===0&&w)w.textContent='الأسبقية: '+nameOf(p)+' — الرقم الصحيح '+ar(q.a)+' '+q.u;
    if(i>0)playSfx('sah');
  },500+i*620));
  setTimeout(()=>{
    const ov=$('#estov');if(ov)ov.remove();
    beginPlay(order[0]);
  },500+order.length*620+1400);
}
function beginPlay(winner){
  render();
  if(winner==='you'){log('الأسبقية لك — اختار أرضك الأول');S.turn='you';render();say('الأسبقية لك، اختار أرضك');return;}
  log('الأسبقية: '+nameOf(winner));
  if(MODE==='2p'){S.turn='a';render();return;}
  S.turn=winner;
  setTimeout(()=>{botTurn(winner,()=>{S.turn='you';render();});},700);
}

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
   + '<p class="tiny">'+ar((window.QBANK||[]).length)+' سؤال من نماذج تالتة إعدادي · '+ar((window.ESTBANK||[]).length)+' سؤال تقديري موثّق</p>'
   + '</div>';
  const mB=$('#mBot'),m2=$('#m2p');
  const paint=()=>{mB.classList.toggle('on',MODE==='bot');m2.classList.toggle('on',MODE==='2p');};
  mB.onclick=()=>{MODE='bot';paint();};
  m2.onclick=()=>{MODE='2p';paint();};
  $('#start').onclick=()=>{newGame();showEstimation();};
}
document.addEventListener('DOMContentLoaded',menu);
})();
