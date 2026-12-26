// Two families of fine curves echo the SRF Systems Playground.
(function thread(){
const line=(path,c,w,alpha)=>'<path d="'+path+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+alpha+'" fill="none"/>';
let art='<svg viewBox="0 0 960 360" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><filter id="silk" x="-60%" width="220%" y="-90%" height="280%"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="spark"><stop stop-color="#fff5ec"/><stop offset="0.13" stop-color="#fff8ef" stop-opacity=".85"/><stop offset="1" stop-color="#fff3d4" stop-opacity="0"/></radialGradient></defs>';
const blue=t=>'M-30 '+(45+t*215)+' C190 '+(-125+350*t)+' 267 '+(417-245*t)+' 470 '+(170+105*t)+' S730 '+(15+415*t)+' 1070 '+(295-395*t);
const gold=t=>'M-50 '+(195-180*t)+' C160 '+(375-260*t)+' 255 '+(-70+480*t)+' 445 '+(166+94*t)+' S750 '+(270-460*t)+' 1030 '+(175+320*t);
for(const [curve,c,high] of [[blue,'#8fc5ff','#e1f3ff'],[gold,'#f9b36f','#ffdfab']]){
 art+='<g filter="url(#silk)">'+line(curve(.08),c,13,.23)+line(curve(.84),c,18,.14)+'</g>';
 for(let i=0;i<76;i++){
  const t=(1-Math.cos(i/75*Math.PI))/2;
  art+=line(curve(t),c,.73,.11+.24*Math.pow(Math.cos(t*Math.PI),4));
 }
 art+=line(curve(.035),high,1.3,.73)+line(curve(.977),high,1,.48);
}
art+='</svg>';const box=el('threads');box.innerHTML=art;
const svg=box.firstElementChild,paths=svg.querySelectorAll('path');
for(const [index,at,rad] of [[78,.31,12],[79,.41,7],[158,.245,10],[159,.55,13],[158,.131,6]]){
 const path=paths[index],point=path.getPointAtLength(path.getTotalLength()*at);
 const n=document.createElementNS(svg.namespaceURI,'circle');
 for(const [k,v] of Object.entries({cx:point.x,cy:point.y,r:rad,fill:'url(#spark)'}))n.setAttribute(k,v);
 svg.appendChild(n);
}
})();
