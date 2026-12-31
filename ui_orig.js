/* ============================================================
   واجهة مطابقة للأصل: الردهة + السؤال التقديري
   القيم كلها من orig.css (مستخرجة من اللعبة الأصلية).
   ============================================================ */
(function(){
const $=s=>document.querySelector(s);
let ESTL=null;
const G=()=>window.__G;
const ar=v=>G().ar(v), rnd=v=>G().rnd(v), nameOf=v=>G().nameOf(v), say=v=>G().say(v);

function dashHTML(){
  const cards=[
    ['castle','lcastle','🏰','قلعتي','slate'],
    ['store','lshop','🦜','المتجر','brown'],
    ['play','lbattle','⚔️','إبدأ المعركة','gold'],
    ['hall','lhall','🏆','الرواق','blue'],
    ['rank','lrank','🥇','الترتيب','amber'],
    ['clan','lclan','<span class="cnum">1</span>🚩','عشيرة','red']
  ];
  const chips=[['🔨','المطرقة','5'],['👥','مشاورة','5'],['🔭','المنظار','5'],['⏳','تجميد','4'],['🏹','الرماة','6']];
  return '<div class="dash">'
   + '<header class="dtop">'
   +  '<div class="dprof"><div class="dav"><img src="logo.webp" alt="الشاذلي"></div>'
   +   '<div class="dpm"><div class="dpn"><strong>فارس المعرفة</strong><button title="تعديل">✏️</button></div>'
   +    '<div class="dlvl"><span>المستوى</span><span class="lvlv">23</span><span>👑</span></div>'
   +    '<div class="dxp"><i></i></div></div></div>'
   +  '<div class="dcrest"><div class="cbanner">🏰 ترسانة الملوك والفتوحات 👑</div>'
   +   '<div class="cslots"><div class="cslot on">⚔️</div><div class="cslot on">🛡️</div><div class="cslot on">🏹</div><div class="cslot on">👑</div>'
   +   '<div class="cgate">🚪<span>3</span></div></div></div>'
   +  '<div class="dbrand"><div class="dtitle">سيف النماذج الاسترشادية</div>'
   +   '<button class="dbtn on">🎵</button><button class="dbtn on">🎙️</button>'
   +   '<button class="dbtn exit">🚪 خروج من اللعبة</button></div>'
   + '</header>'
   + '<div class="dlive"><span class="dot"></span><span>لعبة فردية: تحدّ قادة الكمبيوتر في المعرفة والاستراتيجية</span></div>'
   + '<main class="dstage">'+cards.map(c=>'<div class="lcard '+c[1]+'" data-go="'+c[0]+'">'
       +'<div class="licon">'+c[2]+'</div><div class="lname">'+c[3]+'</div></div>').join('')+'</main>'
   + '<div class="dsub">'
   +   '<button class="spill">📜 الأسئلة المضافة</button>'
   +   '<button class="spill">🎯 مهمات <span class="snb">2</span></button>'
   +   '<button class="spill">👥 ضد الأصدقاء <span class="snb">2</span></button>'
   +   '<button class="spill">⚙️ الإعدادات</button>'
   +   '<button class="spill">❓ المساعدة</button>'
   + '</div>'
   + '<footer class="ddock">'
   +   '<div class="davs"><i>🛡️</i><i>⚔️</i><i>👑</i><i>🏹</i><i>🏰</i></div>'
   +   '<div class="dchips">'+chips.map(c=>'<span class="dchip"><i class="cb">+99</i><i class="ci">'+c[0]+'</i>'
        +'<i class="ct">'+c[1]+'</i><i class="cq">'+c[2]+'</i></span>').join('')+'</div>'
   +   '<div class="dgold"><span>الذهب:</span><strong>1,250</strong><button>احصل على</button></div>'
   + '</footer>'
   + '</div>';
}

function pcard(cls,ava,name,score,active){
  return '<div class="apcard '+cls+(active?' on':'')+'"><span class="ava">'+ava+'</span>'
   +'<span class="pmeta"><span class="pn">'+name+'</span>'
   +'<span class="ps">'+score+'</span></span></div>';
}
function arenaShell(body,stageLine,clock){
  const S=(G().S&&G().S.score)?G().S:{score:{you:2200,a:1800,b:1600}};
  const num=v=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  return '<div class="arena">'
   + '<header class="atop">'
   +   pcard('blue','🛡️',nameOf('you'),num(S.score.you),true)
   +   '<div class="abrand">سيف النماذج الاسترشادية</div>'
   +   '<div class="aright">'
   +     pcard('r','🏹',nameOf('a'),num(S.score.a),false)
   +     pcard('g','🦅',nameOf('b'),num(S.score.b),false)
   +     '<div class="atools">'
   +       '<button class="dbtn cancel">👑 إلغاء ملكي</button>'
   +       '<button class="dbtn on">🎵</button><button class="dbtn on">🎙️</button>'
   +       '<button class="dbtn exit">🚪 خروج</button>'
   +     '</div>'
   +     '<span class="beta">BETA</span>'
   +   '</div>'
   + '</header>'
   + '<div class="astage"><b id="estsec">'+ar(clock)+' ⏳</b><span>'+stageLine+'</span>'
   +   '<span class="atick">المرحلة 0: تأسيس القلاع</span></div>'
   + body
   + '<footer class="adock">'
   +   [['🔨','المطرقة','حذف خيارين','5'],['👥','مشاورة','رأي الجمهور','5'],['🔭','المنظار','كشف النطاق','5'],['⏳','تجميد الوقت','+10 ثوان','4']]
       .map(c=>'<span class="adk2"><i class="ab">+99</i><i class="ai">'+c[0]+'</i>'
        +'<span class="am"><strong>'+c[1]+'</strong><small>'+c[2]+'</small></span><i class="aq">'+c[3]+'</i></span>').join('')
   +   '<span class="adk">⛺ بيت المعركة المباشر</span>'
   + '</footer>'
   + '</div>';
}

window.menu=function(){
  $('#app').innerHTML=dashHTML();
  document.querySelectorAll('.lcard').forEach(c=>{
    c.onclick=()=>{
      const go=c.dataset.go;
      if(go==='play'){window.__UI_HOLD=true;G().newGame();showEstimation();return;}
      if(window.showPanel)window.showPanel(go); else G().panel(go);
    };
  });
  const ex=document.querySelector('.dbtn.exit');
  if(ex)ex.onclick=()=>{ if(confirm('ترجع لصفحة البداية؟')) menu(); };
};

window.showEstimation=function(){
  const bank=window.ESTBANK||[];
  if(!bank.length){G().beginPlay('you');return;}
  const q=bank[rnd(bank.length)];
  const seats=(G().MODE==='2p')?['you','a']:['you','a','b'];
  const humans=(G().MODE==='2p')?['you','a']:['you'];
  ESTL={q:q,seats:seats,humans:humans,hi:0,g:{},left:20,timer:null,done:false};
  const av={you:'🛡️',a:'🏹',b:'🦅'};
  const cls={you:'blue',a:'red',b:'green'};
  const bars=seats.map(p=>'<div class="pbar2 '+cls[p]+'" data-p="'+p+'">'
    +'<div class="pav">'+av[p]+'</div>'
    +'<div class="ptime">⏱️ <span>--</span></div>'
    +'<div class="pmain"><span class="pfill" style="width:0"></span><span class="pval">???</span></div>'
    +'</div>').join('');
  const card='<div class="estov" id="estov"><div class="parch">'
   + '<div class="pmeta"><div class="pflag">📜</div>'
   +   '<span class="ptag">سؤال الأرقام التقديري</span>'
   +   '<span class="ptarget">توزيع القلاع والأقاليم</span>'
   +   '<button class="preport" title="إبلاغ">!</button></div>'
   + '<div class="pq"><h3 id="estq">'+q.q+'</h3></div>'
   + '<div class="prope"><span>🔥</span><i id="estfill"></i></div>'
   + '<div class="pest">'
   +   '<div class="prow">'
   +     '<input class="pin" id="estin" inputmode="numeric" autocomplete="off" placeholder="اكتب الرقم">'
   +     '<button class="psub" id="estok">تأكيد الإجابة 🛡️</button>'
   +     '<button class="ptel" title="المنظار الفلكي"><span class="tic">🔭</span>'
   +       '<span class="tmeta"><span class="tname">المنظار الفلكي</span><span class="thint">انقر لتقليص نطاق التقدير</span></span>'
   +       '<span class="tbadge">5</span></button>'
   +   '</div>'
   +   '<div class="pbars">'+bars+'</div>'
   +   '<div class="pfoot"><div class="pmascot">👳</div>'
   +     '<div class="pmotto"><span class="pribbon">معرفة و استراتيجية</span>'
   +     '<span class="pmsub">حارب بذهنك. قهر بمعرفتك</span></div></div>'
   + '</div></div></div>';
  let back='';
  try{ if(G().mapSVG) back='<div class="estback" aria-hidden="true">'+G().mapSVG()+'</div>'; }catch(e){}
  $('#app').innerHTML=arenaShell(back||'<div style="flex:1"></div>','المرحلة الأولى: أجب بدقة على السؤال التقديري لتفوز بأسبقية اختيار مواقع قلاعك وعاصمتك',20)+card;
  $('#estok').onclick=()=>estSubmit();
  $('#estin').addEventListener('keydown',e=>{if(e.key==='Enter')estSubmit();});
  setTimeout(()=>{try{$('#estin').focus();}catch(e){}},250);
  ESTL.timer=setInterval(()=>{
    ESTL.left--;
    const s=$('#estsec'),f=$('#estfill');
    if(s)s.textContent=ar(Math.max(0,ESTL.left))+' ⏱️';
    if(f)f.style.width=Math.min(100,(20-ESTL.left)/20*100)+'%';
    if(ESTL.left<=0){clearInterval(ESTL.timer);estSubmit();}
  },1000);
  say('السؤال التقديري: '+q.q);
};

window.estSubmit=function(){
  if(!ESTL||ESTL.done)return;
  const who=ESTL.humans[ESTL.hi];
  const v=G().toNum($('#estin')?$('#estin').value:'');
  ESTL.g[who]=v>0?v:0;
  ESTL.hi++;
  if(ESTL.hi<ESTL.humans.length){
    $('#estin').value='';
    const w=$('#estq');if(w)w.textContent=ESTL.q.q+' — دور '+nameOf(ESTL.humans[ESTL.hi]);
    try{$('#estin').focus();}catch(e){}
    return;
  }
  finishEst();
};

window.finishEst=function(){
  ESTL.done=true;clearInterval(ESTL.timer);
  const q=ESTL.q;
  const spread=[0.35,0.5,0.65,0.8,1.25,1.45,1.6];
  ESTL.seats.forEach(p=>{
    if(ESTL.g[p]==null||!ESTL.g[p]){
      const f=spread[rnd(spread.length)]+(Math.random()*0.16-0.08);
      ESTL.g[p]=Math.max(1,Math.round(q.a*f));
    }
  });
  const order=ESTL.seats.slice().sort((x,y)=>Math.abs(ESTL.g[x]-q.a)-Math.abs(ESTL.g[y]-q.a));
  const i1=$('#estin'),b1=$('#estok');
  if(i1)i1.disabled=true;if(b1)b1.disabled=true;
  order.forEach((p,i)=>setTimeout(()=>{
    const bar=document.querySelector('.pbar2[data-p="'+p+'"]');
    if(bar){
      bar.querySelector('.pval').textContent=ar(ESTL.g[p]);
      const near=Math.max(0,1-Math.abs(ESTL.g[p]-q.a)/Math.max(1,q.a));
      bar.querySelector('.pfill').style.width=Math.round(12+near*88)+'%';
      if(i===0)bar.style.boxShadow='0 0 0 2px #FDE047';
    }
  },500+i*620));
  setTimeout(()=>{
    const ov=$('#estov');if(ov)ov.remove();
    G().beginPlay(order[0]);
    try{ window.showMap(order[0]); }catch(e){}
  },500+order.length*620+1400);
};


/* ---------- شاشة الخريطة على مرجع المستر ---------- */
window.showMap=function(winner){
  const S0=gs(); if(S0)S0.turn='you';
  recompute();
  const S=G().S, T=G().T;
  const num=v=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const total=(T&&T.length)?T.length:1;
  const share=p=>{const n=(T||[]).filter(t=>t.owner===p).length;return Math.round(n/total*100);};
  const card=(cls,ava,name,score)=>'<div class="mcard '+cls+'">'
    +'<span class="mtop"><span class="mav">'+ava+'</span><span class="mcnt">'+num(score)+'</span></span>'
    +'<span class="mname">'+name+'</span>'
    +'<span class="mbar"><i class="mfill" style="width:'+share(cls==='blue'?'you':(cls==='red'?'a':'b'))+'%"></i></span></div>';
  const row='<div class="mrow">'
    + card('blue','🛡️',nameOf('you'),S.score.you)
    + card('red','🏹',nameOf('a'),S.score.a)
    + card('green','🦅',nameOf('b'),S.score.b)
    +'</div>';
  const map='<div class="mmap">'+((window.MAPFLAT||window.MAPORIG)(T))
    +'<div class="mlegend">'
    + '<span class="ml"><i style="background:#3B82F6"></i>'+nameOf('you')+'</span>'
    + '<span class="ml"><i style="background:#F43F5E"></i>'+nameOf('a')+'</span>'
    + '<span class="ml"><i style="background:#10B981"></i>'+nameOf('b')+'</span>'
    + '<span class="ml hint">اضغط إقليم للهجوم</span></div></div>';
  document.querySelector('#app').innerHTML=
    '<div class="arena"><header class="atop">'
    + '<div class="abrand">سيف النماذج الاسترشادية</div>'
    + '<div class="atools"><button class="dbtn cancel">👑 إلغاء ملكي</button>'
    + '<button class="dbtn on">🎵</button><button class="dbtn on">🎙️</button>'
    + '<button class="dbtn exit">🚪 خروج</button></div><span class="beta">BETA</span></header>'
    + '<div class="astage"><b id="estsec">'+ar(20)+' ⏳</b>'
    + '<span>المرحلة الثانية: وزّع قلاعك على الأقاليم — اضغط إقليمًا لتختاره</span>'
    + '<span class="atick">المرحلة 1: توزيع القلاع</span></div>'
    + row + map
    + '<footer class="adock">'
    + [['🔨','المطرقة','حذف خيارين','5'],['👥','مشاورة','رأي الجمهور','5'],['🔭','المنظار','كشف النطاق','5'],['⏳','تجميد الوقت','+10 ثوان','4']]
        .map(c=>'<span class="adk2"><i class="ab">+99</i><i class="ai">'+c[0]+'</i>'
         +'<span class="am"><strong>'+c[1]+'</strong><small>'+c[2]+'</small></span><i class="aq">'+c[3]+'</i></span>').join('')
    + '<span class="adk">⛺ بيت المعركة المباشر</span></footer></div>';
  const ex=document.querySelector('.dbtn.exit');
  if(ex)ex.onclick=()=>{ if(confirm('ترجع لصفحة البداية؟')) menu(); };
  document.querySelectorAll('.mmap .rgn').forEach(g=>{
    g.addEventListener('click',()=>{
      const id=+g.dataset.t;
      const t=(G().T||[]).find(x=>x.id===id);
      if(t&&t.owner==='you'){
        const line=document.querySelector('.astage span');
        if(line)line.textContent='الإقليم ده بتاعك — اختار إقليم مش بتاعك تهاجمه';
        return;
      }
      try{ window.showAttack(id); }catch(e){}
    });
  });
};


/* ---------- شاشات الهجوم والحصار والنتيجة ---------- */
function pickQ(){ const b=window.QBANK||[]; return b.length?b[Math.floor(Math.random()*b.length)]:{q:'—',o:['—','—','—','—'],c:0}; }
function plateOpen(inner,stageLine,clock){
  let back=''; try{ back='<div class="estback" aria-hidden="true">'+G().mapSVG()+'</div>'; }catch(e){}
  document.querySelector('#app').innerHTML=arenaShell(back||'<div style="flex:1"></div>',stageLine,clock||20)
    +'<div class="estov" id="estov"><div class="parch">'+inner+'</div></div>';
  const ex=document.querySelector('.dbtn.exit');
  if(ex)ex.onclick=()=>{ if(confirm('ترجع لصفحة البداية؟')) menu(); };
}
function head(tag,target,ico){
  return '<div class="pmeta"><div class="pflag">'+(ico||'📜')+'</div>'
   + '<span class="ptag">'+tag+'</span><span class="ptarget">'+target+'</span>'
   + '<button class="preport" title="إبلاغ">!</button></div>';
}
function rope(){ return '<div class="prope"><span>🔥</span><i id="estfill" style="width:100%"></i></div>'; }
function opts(q){
  return '<div class="popts">'+q.o.map((o,i)=>
    '<button class="popt" data-i="'+i+'"><b>'+['أ','ب','جـ','د'][i]+'</b><span>'+o+'</span></button>').join('')+'</div>';
}
/* ---------- حالة اللعبة: الملكية والنقاط الحقيقية ---------- */
function gs(){ try{ return window.__G.S; }catch(e){ return null; } }
function gt(){ try{ return window.__G.T||[]; }catch(e){ return []; } }
function recompute(){
  const S=gs(), T=gt(); if(!S||!S.score) return;
  ['you','a','b'].forEach(p=>{ S.score[p]=T.filter(t=>t.owner===p).reduce((n,t)=>n+(t.pts||0),0); });
}
function scOf(p){ const S=gs(); return (S&&S.score&&S.score[p]!=null)?S.score[p]:0; }
function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
function markAnswer(btn,ok,correct){
  btn.classList.add(ok?'right':'wrong');
  if(!ok){ const r=document.querySelector('.popt[data-i="'+correct+'"]'); if(r)r.classList.add('right'); }
}

window.showAttack=function(id){
  const T=gt(), t=T.find(x=>x.id===id)||{n:'الأقاليم',hits:0,castle:false};
  const q=pickQ();
  const S=gs();
  const me=(S&&S.turn)?S.turn:'you';
  const owner=t.owner||null;
  plateOpen(
    head('سؤال الهجوم','إقليم '+t.n,'🛡️')
    + '<div class="pq"><h3>'+q.q+'</h3></div>'+rope()
    + '<div class="pest">'+opts(q)
    + '<div class="pfoot2">'
    +   '<span class="pchip blue">المهاجم: '+nameOf(me)+'</span>'
    +   '<span class="pchip '+(owner==='b'?'green':(owner==='you'?'blue':'red'))+'">المدافع: '+(owner?nameOf(owner):'أرض مفتوحة')+'</span>'
    + '</div></div>',
    'المرحلة 3: الهجوم — أجب صح تهدم حصن من القلعة',15);
  document.querySelectorAll('.popt').forEach(b=>b.onclick=()=>{
    const ok=Number(b.dataset.i)===q.c;
    markAnswer(b,ok,q.c);
    setTimeout(()=>{
      if(ok){ window.showSiege(id); }
      else { window.showResult({region:t.n,winner:owner||null,hits:(t.hits||0),captured:false}); }
    },900);
  });
};

window.showSiege=function(id){
  const T=gt(), t=T.find(x=>x.id===id)||{n:'الأقاليم',hits:0,castle:true};
  const q=pickQ();
  const hits=Math.min(3,(t.hits||0)+1);
  const dots=[0,1,2].map(i=>'<i class="'+(i<hits?'on':'')+'"></i>').join('');
  const owner=t.owner||null;
  plateOpen(
    head('الحصار','قلعة إقليم '+t.n,'🏰')
    + '<div class="pq"><h3>'+q.q+'</h3></div>'+rope()
    + '<div class="pest">'
    +  '<div class="psiege"><span class="pslab">حصون القلعة</span><span class="pdots">'+dots+'</span>'
    +    '<span class="pshint">'+(hits>=3?'القلعة على وشك السقوط':'الضربة القادمة تهدم حصنًا')+'</span></div>'
    +  opts(q)
    + '</div>',
    'المرحلة 4: الحصار — كل إجابة صحيحة تهدم حصنًا',15);
  document.querySelectorAll('.popt').forEach(b=>b.onclick=()=>{
    const ok=Number(b.dataset.i)===q.c;
    markAnswer(b,ok,q.c);
    setTimeout(()=>{
      if(!ok){ window.showResult({region:t.n,winner:owner||null,hits:(t.hits||0),captured:false}); return; }
      t.hits=hits;
      if(hits>=3){
        const was=owner;
        t.owner='you'; t.hits=0;
        recompute();
        window.showResult({region:t.n,winner:'you',hits:3,captured:true,from:was});
      } else {
        window.showSiege(id);
      }
    },900);
  });
};

window.showResult=function(r){
  const open=!r.winner;
  const win=r.winner||'you';
  const cls=open?'red':(win==='you'?'blue':(win==='b'?'green':'red'));
  const row=(p,label)=>'<div class="pres '+label+'"><span class="pav2">'+(p==='you'?'🛡️':(p==='a'?'🏹':'🦅'))+'</span>'
    +'<span class="pname">'+nameOf(p)+'</span><span class="pval2">'+fmt(scOf(p))+'</span></div>';
  const title = open
    ? ('إقليم '+r.region+' فضل مفتوح — مفيش ضم')
    : ((win==='you')
        ? (nameOf(win)+' ضمّ إقليم '+r.region)
        : ('إقليم '+r.region+' صمد — فضل مع '+nameOf(win)));
  plateOpen(
    head('نتيجة الجولة','إقليم '+r.region,'🏁')
    + '<div class="pq"><h3 class="pwin">'+title+'</h3></div>'
    + '<div class="pest">'
    +  '<div class="presall">'+row('you','blue')+row('a','red')+row('b','green')+'</div>'
    +  '<div class="pfoot2"><span class="pchip '+cls+'">القلعة: '+(r.captured?'سقطت':'صامدة')+'</span>'
    +    '<button class="psub" id="pnext">الجولة التالية</button></div>'
    + '</div>',
    'المرحلة 5: النتيجة — ملكية الأقاليم اتغيّرت',20);
  const _pp=document.querySelector('.parch'); if(_pp)_pp.classList.add('res-'+cls);
  const nx=document.querySelector('#pnext');
  if(nx)nx.onclick=()=>{ const S=gs(); if(S&&S.round!=null)S.round++; try{ window.showMap('you'); }catch(e){} };
};

/* ---------- لوحات: المتجر / قلعتي / الرواق / الترتيب / عشيرة ---------- */
const PANELS={
  castle:{t:'قلعتي',ico:'🏰',sub:'قلعتك في مصر — ٣ حصون',
    rows:[['🏯','القلعة','مصر'],['🛡️','الحصون','٣'],['🗺️','الأراضي','١'],['⚔️','الضربات المحتملة','٣']],
    note:'كل ضربة صح من الخصم تهدم حصنًا، والقلعة تسقط بعد ٣ ضربات وتضم أراضيها لمن أسقطها.'},
  store:{t:'المتجر',ico:'🦜',sub:'الأدوات تُشترى بالذهب',
    rows:[['⚖️','٥٠:٥٠','٢٠٠ ذهب'],['🧙','استشارة الحكيم','٢٥٠ ذهب'],['⏳','تجميد الوقت','١٥٠ ذهب'],
          ['🔭','المنظار الفلكى','٣٠٠ ذهب'],['♟️','مناورة','٤٠٠ ذهب']],
    note:'رصيدك الحالي ١٬٢٥٠ ذهب.'},
  hall:{t:'الرواق',ico:'🏆',sub:'أوسمة وبطولات تُفتح مع تقدمك',
    rows:[['🗺️','أول ضم إقليم','مفتوح'],['🏰','أول قلعة تسقطها','مفتوح'],['🎯','٣ إجابات صح متتالية','مقفول'],
          ['👑','الفوز بمعركة كاملة','مقفول']],
    note:'الأوسمة بتتفتح تلقائيًا مع كل إنجاز.'},
  rank:{t:'الترتيب',ico:'🥇',sub:'أفضل اللاعبين بالنقاط',
    rows:[['🥇','فارس المعرفة','٢٬٢٠٠'],['🥈','الروم','١٬٨٠٠'],['🥉','أنت','١٬٦٠٠']],
    note:'الترتيب بيتحدّث بعد كل جولة.'},
  clan:{t:'عشيرة',ico:'🚩',sub:'عشيرة فرسان المعرفة',
    rows:[['👥','الأعضاء','١'],['🎖️','الرتبة','قائد'],['🎁','جوائز الأسبوع','—']],
    note:'انضم للعشيرة لتفوز بجوائز جماعية.'}
};
window.showPanel=function(kind){
  const P=PANELS[kind]; if(!P)return;
  let back=''; try{ back='<div class="estback" aria-hidden="true">'+G().mapSVG()+'</div>'; }catch(e){}
  document.querySelector('#app').innerHTML=arenaShell(back||'<div style="flex:1"></div>',
      'الردهة — '+P.t,20)
   + '<div class="estov" id="estov"><div class="parch">'
   + head(P.t,P.sub,P.ico)
   + '<div class="pest"><div class="plist2">'
   + P.rows.map(r=>'<div class="prow2"><span class="pico">'+r[0]+'</span><span class="plab">'+r[1]+'</span>'
       +'<span class="pvl">'+r[2]+'</span></div>').join('')
   + '</div><p class="pnote">'+P.note+'</p>'
   + '<div class="pfoot2"><button class="psub" id="pback">رجوع للردهة</button></div>'
   + '</div></div></div>';
  const b=document.querySelector('#pback'); if(b)b.onclick=()=>menu();
  const ex=document.querySelector('.dbtn.exit');
  if(ex)ex.onclick=()=>{ if(confirm('ترجع لصفحة البداية؟')) menu(); };
};

/* إعادة رسم الردهة بعد تجاوز الدوال القديمة */
function _rerender(){try{menu();}catch(e){}}
setTimeout(_rerender,0);setTimeout(_rerender,150);setTimeout(_rerender,500);
window.addEventListener('load',function(){setTimeout(_rerender,0);setTimeout(_rerender,300);});
document.addEventListener('DOMContentLoaded',function(){setTimeout(_rerender,0);});
})();
