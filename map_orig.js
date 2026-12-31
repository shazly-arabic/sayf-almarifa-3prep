/* ============================================================
   شاشة الخريطة على مرجع المستر:
   خريطة عالم ورقية، بحر أخضر مزرق، حدود بني، درع صغير لكل إقليم،
   مسارات هجوم بيضاء متقطعة، و٣ كروت لاعبين فوق الخريطة.
   القيم من الصورة المرجعية.
   ============================================================ */
(function(){
const OWN={you:'#3F6FA8',a:'#B84A4A',b:'#4E9A6B'};
const SHIELD='M0 -13 L10 -7 V4 C10 10 0 15 0 15 C0 15 -10 10 -10 4 V-7 Z';

function shieldPath(t){
  const o=t.owner?OWN[t.owner]:null;
  const s=0.62;
  return '<g transform="translate('+t.cx+','+t.cy+') scale('+s+')" class="shld">'
   + '<path d="'+SHIELD+'" fill="'+(o||'#FFF6E3')+'" stroke="#6B3F16" stroke-width="2.2" stroke-linejoin="round"/>'
   + '<path d="'+SHIELD+'" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1" transform="scale(.72)"/>'
   + (o?'<circle r="3.2" fill="#FFF6E3" opacity=".9"/>':'<circle r="3.2" fill="#8A5A2B" opacity=".55"/>')
   + '</g>';
}

function paths(T){
  const seen={},out=[];
  T.forEach(a=>{
    (a.adj||[]).forEach(j=>{
      const b=T[j]; if(!b)return;
      const k=Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id);
      if(seen[k])return; seen[k]=1;
      const mx=(a.cx+b.cx)/2, my=(a.cy+b.cy)/2;
      const dx=b.cx-a.cx, dy=b.cy-a.cy, len=Math.hypot(dx,dy)||1;
      const bend=len*0.16;
      const cx=mx-dy/len*bend, cy=my+dx/len*bend;
      out.push('<path d="M'+a.cx+' '+a.cy+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+b.cx+' '+b.cy
        +'" fill="none" stroke="rgba(255,255,255,.62)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="9 9"/>');
    });
  });
  return '<g class="mroute">'+out.join('')+'</g>';
}

window.MAPORIG=function(T){
  const land=T.map(t=>{
    const o=t.owner?OWN[t.owner]:null;
    return '<g class="rgn'+(o?' own':'')+'" data-t="'+t.id+'">'
     + '<path d="'+t.d+'" fill="url(#pLand)" stroke="#7A4A1E" stroke-width="2.4" stroke-linejoin="round"/>'
     + '<path d="'+t.d+'" fill="url(#pGrain)" opacity=".5"/>'
     + (o?'<path d="'+t.d+'" fill="'+o+'" opacity=".38"/>'
        +'<path d="'+t.d+'" fill="url(#pGrain)" opacity=".55"/>'
        +'<path d="'+t.d+'" fill="none" stroke="'+o+'" stroke-width="4.5" opacity=".9"/>':'')
     + '</g>';
  }).join('');
  const shields=T.map(shieldPath).join('');
  return '<svg class="map mo" id="mapsvg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'
   + '<defs>'
   + '<linearGradient id="pSea" x1="0" y1="0" x2="0" y2="1">'
   +   '<stop offset="0" stop-color="#57A08A"/><stop offset=".55" stop-color="#3E8478"/><stop offset="1" stop-color="#2C6A60"/></linearGradient>'
   + '<linearGradient id="pLand" x1="0" y1="0" x2="1" y2="1">'
   +   '<stop offset="0" stop-color="#F6E7C4"/><stop offset=".5" stop-color="#EBD6A8"/><stop offset="1" stop-color="#DCC191"/></linearGradient>'
   + '<pattern id="pGrain" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">'
   +   '<path d="M0 6h26M0 18h26" stroke="#8A5A2B" stroke-width=".7" opacity=".22"/>'
   +   '<path d="M0 12h26" stroke="#A97B44" stroke-width=".5" opacity=".16"/></pattern>'
   + '<pattern id="pWave" width="60" height="26" patternUnits="userSpaceOnUse">'
   +   '<path d="M0 13q7-6 15 0t15 0 15 0 15 0" fill="none" stroke="#8FD3BE" stroke-width="1" opacity=".25"/></pattern>'
   + '</defs>'
   + '<rect width="1000" height="500" fill="url(#pSea)"/>'
   + '<rect width="1000" height="500" fill="url(#pWave)"/>'
   + paths(T)
   + '<g id="mg">'+land+'</g>'
   + '<g id="msh">'+shields+'</g>'
   + '</svg>';
};
})();
