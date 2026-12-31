/* ============================================================
   خريطة مسطحة حديثة (flat) — بحر تركوازي غامق متدرج، يابسة كريمي،
   حدود ناعمة، وكل إقليم بيتوهج بلون صاحبه. نفس هندسة الأقاليم (t.d).
   ============================================================ */
(function(){
const OWN={you:'#3B82F6',a:'#F43F5E',b:'#10B981'};

function route(T){
  const seen={},out=[];
  T.forEach(a=>{
    (a.adj||[]).forEach(j=>{
      const b=T[j]; if(!b)return;
      const k=Math.min(a.id,b.id)+'-'+Math.max(a.id,b.id);
      if(seen[k])return; seen[k]=1;
      const mx=(a.cx+b.cx)/2, my=(a.cy+b.cy)/2;
      const dx=b.cx-a.cx, dy=b.cy-a.cy, len=Math.hypot(dx,dy)||1;
      const bend=len*0.14;
      const cx=mx-dy/len*bend, cy=my+dx/len*bend;
      out.push('<path d="M'+a.cx+' '+a.cy+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+b.cx+' '+b.cy
        +'" fill="none" stroke="rgba(45,212,191,.38)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="7 10"/>');
    });
  });
  return '<g class="mroute">'+out.join('')+'</g>';
}

window.MAPFLAT=function(T){
  const land=T.map(t=>{
    const o=t.owner?OWN[t.owner]:null;
    return '<g class="rgn'+(o?' own':'')+'" data-t="'+t.id+'">'
     + (o?'<path d="'+t.d+'" fill="'+o+'" opacity=".5" filter="url(#fBlur)"/>':'')
     + '<path d="'+t.d+'" fill="#F3EDDF" stroke="rgba(11,16,32,.28)" stroke-width="1.4" stroke-linejoin="round"/>'
     + (o?'<path d="'+t.d+'" fill="'+o+'" opacity=".58"/>'
        +'<path d="'+t.d+'" fill="none" stroke="'+o+'" stroke-width="2.4" opacity="1"/>':'')
     + '</g>';
  }).join('');

  const dots=T.map(t=>{
    const o=t.owner?OWN[t.owner]:null;
    const c=o||'#94A3B8';
    return '<g class="mdot" transform="translate('+t.cx+','+t.cy+')">'
     + '<circle r="'+(o?7.5:5.2)+'" fill="'+c+'" opacity="'+(o?'.95':'.5')+'"/>'
     + '<circle r="'+(o?13:8)+'" fill="none" stroke="'+c+'" stroke-width="1.4" opacity="'+(o?'.55':'.28')+'"/>'
     + '</g>';
  }).join('');

  return '<svg class="map mflat" id="mapsvg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'
   + '<defs>'
   + '<linearGradient id="fSea" x1="0" y1="0" x2="0.4" y2="1">'
   +   '<stop offset="0" stop-color="#0E4E5C"/><stop offset=".55" stop-color="#0A3644"/><stop offset="1" stop-color="#061E29"/></linearGradient>'
   + '<filter id="fBlur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="9"/></filter>'
   + '<radialGradient id="fGlow" cx=".5" cy=".5" r=".5">'
   +   '<stop offset="0" stop-color="#2DD4BF" stop-opacity=".22"/><stop offset="1" stop-color="#2DD4BF" stop-opacity="0"/></radialGradient>'
   + '</defs>'
   + '<rect width="1000" height="500" fill="url(#fSea)"/>'
   + '<ellipse cx="470" cy="250" rx="420" ry="240" fill="url(#fGlow)"/>'
   + route(T)
   + '<g id="mg">'+land+'</g>'
   + '<g id="msh">'+dots+'</g>'
   + '</svg>';
};
})();
