/* سيف النماذج الاسترشادية — حرب العقول وغزو الأقاليم (تالتة إعدادي) */
(function(){
'use strict';
const ARD=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar=n=>String(n).replace(/\d/g,d=>ARD[+d]);
const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ---------- الصوت ---------- */
let voiceOn=true;
function say(line){
  if(!voiceOn||!('speechSynthesis' in window))return;
  try{const u=new SpeechSynthesisUtterance(line);u.lang='ar-EG';u.rate=1.05;u.pitch=.9;
    speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}
}

/* ---------- الخريطة: خريطة العالم (Natural Earth) ---------- */
const REGIONS=window.WORLDMAP||[];
const CAPITALS={ 'مصر':'you', 'العراق':'a', 'أوروبا الغربية':'b' };
const NAMES={you:'أنت',a:'الروم',b:'فارس المعرفة'};
const COL={you:'#3F6FA8',a:'#B84A4A',b:'#4E9A6B'};
let T=[],S={},QB=[],MODE='bot';
const NAMES2P={you:'أنت',a:'الروم',b:'فارس المعرفة'};
function nameOf(p){return (MODE==='2p'&&NAMES2P[p])?NAMES2P[p]:NAMES[p];}
const LABEL_OFF={'مصر':[0,-20],'الشام':[34,4],'العراق':[-6,18],'الحجاز':[12,8],'تركيا':[-18,-12],'فارس':[12,8],'أوروبا الغربية':[0,-10],'أوروبا الشرقية':[8,6],'روسيا':[0,-8],'الصين':[0,-6],'الهند':[0,12],'الجزائر':[0,6],'ليبيا':[0,6],'السودان':[0,8],'أمريكا الشمالية':[0,-8],'أمريكا الجنوبية':[0,8],'أستراليا':[0,8],'اليمن':[22,6],'الخليج':[24,-2],'تونس':[-22,0],'القوقاز':[22,6],'الشمال':[-6,-10],'المغرب':[-14,6],'الحبشة':[14,6],'غرب أفريقيا':[0,6],'وسط أفريقيا':[0,6],'شرق أفريقيا':[10,6],'الجنوب الأفريقي':[0,8],'أفغانستان':[14,4],'وسط آسيا':[0,-4],'اليابان':[18,-6],'جنوب شرق آسيا':[0,10],'المكسيك':[-8,6],'الكاريبي':[14,-6]};
function newGame(){
  T=REGIONS.map((r,i)=>{
    const cap=CAPITALS[r.n];
    return {id:i,n:r.n,d:r.d,cx:r.cx,cy:r.cy,adj:r.adj,big:r.big,
      owner:cap||null,castle:!!cap,hits:0,pts:cap?1000:(100+rnd(3)*100)};
  });
  S={round:1,phase:'expand',turn:'you',score:{you:0,a:0,b:0},acts:3,log:[],mode:MODE,
     power:{fifty:1,sage:1,freeze:1},used:0,over:false,qi:0,queue:[]};
  QB=shuffle(window.QBANK||[]);
  const eg=T.find(t=>t.n==='مصر');
  VIEW.k=1.6;VIEW.x=Math.round(500-560*VIEW.k);VIEW.y=Math.round(250-250*VIEW.k);
}
function myLands(p){return T.filter(t=>t.owner===p);}
function adjacentToOwned(p){
  const own=myLands(p), out=[];
  own.forEach(o=>o.adj.forEach(i=>{const t=T[i];if(t&&t.owner!==p&&out.indexOf(t)<0)out.push(t);}));
  return out;
}
function buildLattice(){return null;}
let VIEW={k:1.6,x:0,y:0},DRAG=null,DRAGGED=false;
function mapSVG(){
  const placed=[];
  const cands=T.slice().sort((a,b)=>((b.a||0)-(a.a||0))).slice(0,10);
  const LAB={};
  cands.forEach(t=>{
    const off=LABEL_OFF[t.n]||[0,0];
    const w=t.n.length*18+12, ly=t.cy+(t.castle?44:6)+off[1];
    const lx=Math.min(1000-w/2-6,Math.max(w/2+6,t.cx+off[0]));
    const box=[lx-w/2,ly-20,lx+w/2,ly+8];
    if(box[1]<4||box[3]>496)return;
    if(placed.some(b=>!(box[2]<b[0]||box[0]>b[2]||box[3]<b[1]||box[1]>b[3])))return;
    placed.push(box);LAB[t.id]=[lx,ly];
  });
  const cells=T.map(t=>{
    const own=t.owner?COL[t.owner]:null;
    const can=canPick(t);
    const lab=LAB[t.id];
    return '<g class="rgn'+(can?' can':'')+(t.owner?' own-'+t.owner:'')+'" data-t="'+t.id+'">'
      + '<path d="'+t.d+'" fill="url(#pLand)" stroke="#5B3A18" stroke-width="2"/>'
      + (own?'<path d="'+t.d+'" fill="'+own+'" opacity=".78"/><path d="'+t.d+'" fill="none" stroke="'+own+'" stroke-width="6"/>':'')
      + (can?'<path d="'+t.d+'" fill="#fff" opacity=".10"/>':'')
      + (t.castle?'<g transform="translate('+t.cx+','+(t.cy-18*(1.8/VIEW.k))+')" scale="1"><g transform="scale('+(1.8/VIEW.k).toFixed(2)+')"><circle r="20" fill="rgba(232,196,111,.25)" stroke="rgba(232,196,111,.7)" stroke-width="2"/><path d="M-9 11V-7h5v4h4v-4h5v4h4v-4h5V11z" fill="#2B1B0C" stroke="#FFE9B0" stroke-width="1.8" stroke-linejoin="round"/><rect x="-2.5" y="3" width="5" height="8" fill="#FFE9B0"/></g></g>':'')
      + (lab?'<text class="rgn-n" data-a="'+(t.a||0)+'" x="'+lab[0]+'" y="'+lab[1]+'">'+t.n+'</text>':'')
      + (t.castle?'<text class="rgn-h" x="'+t.cx+'" y="'+(t.cy+44)+'">'+('●'.repeat(t.hits||0))+'</text>':'')
      + '</g>';
  }).join('');
  return '<svg class="map" id="mapsvg"  viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'
   + '<defs>'
   + '<linearGradient id="pLand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9D5AB"/><stop offset="1" stop-color="#CDB183"/></linearGradient>'
   + '<linearGradient id="pSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B4A5E"/><stop offset="1" stop-color="#0F2E3C"/></linearGradient>'
   + '</defs>'
   + '<rect x="0" y="0" width="1000" height="500" fill="url(#pSea)"/>'
   + '<g id="mg">'+cells+'</g></svg>';
}
function fixLabels(){
  const svg=document.getElementById('mapsvg');if(!svg)return;
  const sr=svg.getBoundingClientRect();
  const castles=[].slice.call(svg.querySelectorAll('g[data-t] > g')).map(n=>n.getBoundingClientRect());
  const keep=[];
  const labs=[].slice.call(svg.querySelectorAll('text.rgn-n')).sort((a,b)=>(+b.dataset.a||0)-(+a.dataset.a||0));
  labs.forEach(t=>{
    t.style.display='';
    const r=t.getBoundingClientRect();
    const out=(r.left<sr.left+6||r.right>sr.right-6||r.top<sr.top+6||r.bottom>sr.bottom-6);
    const hitC=castles.some(c=>!(r.right<c.left||r.left>c.right||r.bottom<c.top||r.top>c.bottom));
    const hitL=keep.some(k=>!(r.right<k.left-2||r.left>k.right+2||r.bottom<k.top-2||r.top>k.bottom+2));
    if(out||hitL){t.style.display="none";}else{keep.push(r);}
  });
}
function bindMap(){
  const svg=$('#mapsvg'),g=$('#mg');if(!svg||!g)return;
  const apply=()=>{
    const mx=Math.max(0,1000*VIEW.k-1000),my=Math.max(0,500*VIEW.k-500);
    VIEW.x=Math.min(0,Math.max(-mx,VIEW.x));VIEW.y=Math.min(0,Math.max(-my,VIEW.y));
    g.setAttribute('transform','translate('+VIEW.x+' '+VIEW.y+') scale('+VIEW.k+')');
    if(window.requestAnimationFrame)requestAnimationFrame(fixLabels);
  };
  apply();
  const zi=$('#zin'),zo=$('#zout');
  if(zi)zi.onclick=()=>{VIEW.k=Math.min(5,+(VIEW.k*1.6).toFixed(2));render();};
  if(zo)zo.onclick=()=>{VIEW.k=Math.max(1,+(VIEW.k/1.6).toFixed(2));if(VIEW.k<=1){VIEW.x=0;VIEW.y=0;}render();};
  svg.addEventListener('pointerdown',e=>{DRAG={x:e.clientX,y:e.clientY,ox:VIEW.x,oy:VIEW.y};DRAGGED=false;});
  svg.addEventListener('pointermove',e=>{
    if(!DRAG)return;
    const r=svg.getBoundingClientRect(),sc=1000/r.width;
    const dx=(e.clientX-DRAG.x)*sc,dy=(e.clientY-DRAG.y)*sc;
    if(Math.abs(e.clientX-DRAG.x)+Math.abs(e.clientY-DRAG.y)>7)DRAGGED=true;
    VIEW.x=DRAG.ox+dx;VIEW.y=DRAG.oy+dy;apply();
  });
  const up=()=>{DRAG=null;};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);svg.addEventListener('pointerleave',up);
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
      + '<div class="pbar"><i style="width:'+Math.min(100,Math.round(lands/27*100))+'%"></i><span class="q3">'+(lands?ar(lands)+' إقليم':'???')+'</span><em>""</em></div></div>';};
  $('#app').innerHTML=''
   + '<header class="hud">'
   +   '<button class="sound" id="snd">'+(voiceOn?'🔊':'🔇')+'</button>'
   +   shown.map(pbox).join('')
   + '</header>'
   + '<div class="phasebar"><span>'+(S.phase==='expand'?'مرحلة التوسّع':'مرحلة الهجوم')+'</span><b>الجولة '+ar(S.round)+'</b></div>'
   + '<div class="powers">'+pwr+'</div>'
   + '<div class="mapwrap"><div class="zoomers"><button id="zin">+</button><button id="zout">−</button></div>'+mapSVG()
   +   '<span class="lg"><i class="sw own" style="background:'+COL.you+'"></i>'+NAMES.you+'</span><span class="lg"><i class="sw own" style="background:'+COL.a+'"></i>'+NAMES.a+'</span><span class="lg"><i class="sw own" style="background:'+COL.b+'"></i>'+NAMES.b+'</span></div>'
   + '</div>'
   + '<div class="scores">'
   +   shown.map(p=>'<span class="sc" style="--c:'+COL[p]+'"><b>'+nameOf(p)+'</b><i>النقاط: <b class="scn">'+String(S.score[p])+'</b></i></span>').join('')
   + '</div>'
   + '<div class="log" id="log">'+S.log.slice(-3).map(l=>'<p>'+l+'</p>').join('')+'</div>'
   + '<p class="hint">'+((MODE==='2p')?('دور '+nameOf(S.turn)+' — '):'')+(S.phase==='expand'?'دوس على أرض فاضية واجاوب صح عشان تضمها':'دوس على إقليم تابع للخصم وهاجمه — القلعة بتقع بعد ٣ إجابات صح')+'</p>';
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{if(DRAGGED){DRAGGED=false;return;}pick(+b.dataset.t);});
  bindMap();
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
  if(window.__UI_HOLD){done();return;}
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
    const txt='لعبت سيف النماذج الاسترشادية — تالتة إعدادي، وجبت '+ar(S.score.you)+' نقطة في '+ar(S.round)+' جولة. العب معايا: https://shazly-arabic.github.io/sayf-almarifa-3prep/';
    try{ if(navigator.share){ await navigator.share({title:'سيف النماذج الاسترشادية',text:txt}); return; } }catch(e){}
    try{ await navigator.clipboard.writeText(txt); toast('النتيجة اتنسخت — الصقها في واتساب'); }catch(e){ toast('مش قادر أشارك من المتصفح ده'); }
  };
}

/* ---------- البداية ---------- */

/* ===== السؤال التقديري: أسبقية اختيار القلاع ===== */
const ESTCOL={you:'#3F6FA8',a:'#B84A4A',b:'#4E9A6B'};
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
   +'<div class="esttop"><b id="estsec">'+ar(20)+'</b><span>المرحلة الأولى: جاوب السؤال التقديري بدقة عشان تختار مكان قلاعك الأول</span></div>'
   +'<div class="estcard">'
   + '<div class="esthead"><b>توزيع القلاع والأقاليم</b><span class="estpill">سؤال التقديري</span></div>'
   + '<p class="estq">'+q.q+'</p>'
   + '<div class="esttrack"><i id="estfill"></i></div>'
   + '<div class="estrow"><input id="estin" inputmode="numeric" autocomplete="off" placeholder="اكتب الرقم"><button class="estbtn" id="estok">تأكيد الإجابة</button></div>'
   + '<div class="estwho" id="estwho">'+(humans.length>1?('دور '+nameOf(humans[0])):'')+'</div>'
   + '<div class="estbars">'+seats.map(p=>'<div class="estbar" data-p="'+p+'" style="--c:'+ESTCOL[p]+'"><i></i><span class="q3">???</span><em>""</em></div>').join('')+'</div>'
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

const ICO={
castle:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 21V8l3 2V7l3 2V7l3 2V7l3 2V7l3 2v13z"/><path d="M10 21v-5h4v5"/></svg>',
store:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 8h18l-2-4H5z"/><path d="M4 8v12h16V8"/><path d="M9 20v-6h6v6"/></svg>',
sword:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l9 9M13 4L4 13M14 14l6 6M18 20l2-2M20 18l-2 2"/><path d="M15 15l5-5"/></svg>',
cup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3"/><path d="M12 14v4M8 21h8"/></svg>',
medal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="15" r="5"/><path d="M9 10L6 3M15 10l3-7"/></svg>',
flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M6 21V4h11l-2 4 2 4H6"/></svg>'
};

function panel(kind){
  const P={
    castle:{t:'قلعتي',b:'قلعتك في مصر — ٣ حصون. كل ضربة صح من الخصم تهدم حصنًا، والقلعة تسقط بعد ٣ ضربات وتضم أراضيها لمن أسقطها.',x:['القلعة: مصر','الحصون: ٣','الأراضي: ١']},
    store:{t:'المتجر',b:'الأدوات تُشترى بالذهب. الأدوات المتاحة في شريط اللعب:',x:['٥٠:٥٠ — ٢٠٠ ذهب','استشارة الحكيم — ٢٥٠ ذهب','تجميد الوقت — ١٥٠ ذهب','المنظار الفلكى — ٣٠٠ ذهب','مناورة — ٤٠٠ ذهب']},
    hall:{t:'الرواق',b:'أوسمة وبطولات تُفتح مع تقدمك في المعارك.',x:['أول ضم إقليم','أول قلعة تسقطها','٣ إجابات صح متتالية','الفوز بمعركة كاملة']},
    rank:{t:'الترتيب',b:'أفضل اللاعبين بالنقاط.',x:['١ — فارس المعرفة — ٢٬٢٠٠','٢ — الروم — ١٬٨٠٠','٣ — أنت — ١٬٦٠٠']},
    clan:{t:'عشيرة',b:'عشيرة فرسان المعرفة — انضم لتفوز بجوائز جماعية.',x:['الأعضاء: ١','الرتبة: قائد','جوائز الأسبوع: —']}
  }[kind];
  if(!P)return;
  const m=el('div','pmodal');
  m.innerHTML='<div class="pbox"><div class="phead"><b>'+P.t+'</b><button class="pclose">✕</button></div><p class="ptext">'+P.b+'</p><ul class="plist">'+P.x.map(i=>'<li>'+i+'</li>').join('')+'</ul></div>';
  document.body.appendChild(m);
  m.querySelector('.pclose').onclick=()=>m.remove();
  m.onclick=e=>{if(e.target===m)m.remove();};
}
function menu(){
  const pw=[['الرماة','6'],['تجديد','4'],['المنظار','5'],['مناورة','2'],['المدفع','5']];
  $('#app').innerHTML=''
   + '<div class="hub">'
   +   '<div class="hubtop">'
   +     '<div class="ht-r"><span class="av"><img src="logo.webp" alt="الشاذلي"></span><b>فارس المعرفة</b><i>المستوى <em>٢٣</em></i></div>'
   +     '<div class="ht-l"><span class="ars">ترسانة الملوك والفتوحات</span><span class="troph">جوائز <b>٣</b> · أوسمة <b>١</b></span></div>'
   +   '</div>'
   +   '<div class="hubhead"><button class="exitbtn">خروج من اللعبة</button><div class="htitle"><b>سيف النماذج الاسترشادية</b></div></div>'
   +   '<p class="hubsub">لعبة فردية: تحدّ قادة الكمبيوتر في المعرفة والاستراتيجية</p>'
   +   '<div class="hcards">'
   +     '<button class="hcard" data-go="castle"><span class="hic">'+ICO.castle+'</span><b>قلعتي</b></button>'
   +     '<button class="hcard" data-go="store"><span class="hic">'+ICO.store+'</span><b>المتجر</b></button>'
   +     '<button class="hcard gold" data-go="play"><span class="hic">'+ICO.sword+'</span><b>إبدأ المعركة</b></button>'
   +     '<button class="hcard blue" data-go="hall"><span class="hic">'+ICO.cup+'</span><b>الرواق</b></button>'
   +     '<button class="hcard orange" data-go="rank"><span class="hic">'+ICO.medal+'</span><b>الترتيب</b></button>'
   +     '<button class="hcard red" data-go="clan"><span class="hic">'+ICO.flag+'</span><b>عشيرة</b></button>'
   +   '</div>'
   +   '<div class="hubrow"><span>المساعدة</span><span>الإعدادات</span><span>الأصدقاء</span><span>مهام ٢</span></div>'
   +   '<div class="hubtools">'
   +     '<span class="ht-ico">'+ICO.flag+'</span><span class="ht-ico">'+ICO.sword+'</span><span class="ht-ico">'+ICO.store+'</span><span class="ht-ico">'+ICO.cup+'</span><span class="ht-ico">'+ICO.castle+'</span>'
   +     pw.map(p=>'<span class="htool"><em>'+p[1]+'</em> '+p[0]+'</span>').join('')
   +   '</div>'
   +   '<button class="livebtn">بيت المعركة المباشر</button>'
   + '</div>';
  document.querySelectorAll('.hcard').forEach(b=>b.onclick=()=>{
    const go=b.dataset.go;
    if(go==='play'){newGame();showEstimation();return;}
    panel(go);
  });
}

/* تصدير الدوال الداخلية لملف الواجهة المطابقة للأصل */
window.__G={newGame:newGame,showEstimation:showEstimation,beginPlay:beginPlay,panel:panel,say:say,log:log,
  toNum:toNum,ar:ar,rnd:rnd,nameOf:nameOf,render:render,mapSVG:mapSVG,
  get S(){return S},get MODE(){return MODE},get T(){return T},get EST(){return EST},set EST(v){EST=v}};
document.addEventListener('DOMContentLoaded',menu);
})();
