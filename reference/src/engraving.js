// The two wing contours, engraved scale fields and live vein junctions share local specimen coordinates.
function plate(kind,C,r){
 const [soil,pine,sage,cel,iv,au,fire,oxide,ink]=C;
 const img=surface(1500,1944),x=img.getContext('2d');x.scale(3,3);x.translate(5,324);x.lineJoin='round';
 const fore=kind===1;
 const edge=new Path2D(fore?
 'M6 -30Q139 -176 312 -234Q412 -274 474 -289Q480 -258 460 -221Q457 -201 443 -167Q443 -143 426 -116Q423 -82 404 -63Q404 -35 380 -13Q370 16 345 26Q334 50 304 50Q275 63 249 53Q187 89 77 33L13 3Z':
 'M7 0C96 -45 306 -76 359 -11Q396 62 329 132Q306 145 294 166Q270 183 251 210Q234 230 211 238Q182 247 170 283Q155 310 127 301Q105 286 114 251Q113 223 79 192Q21 162 15 60Z');
 let grad=x.createLinearGradient(0,0,fore?463:170,fore?-210:283);
 [pine,fore?cel:fire,fore?au:oxide,ink].forEach((v,i)=>grad.addColorStop([0,.30,.75,1][i],v));
 paint(x,edge,grad);x.save();x.clip(edge);
 if(fore){
  paint(x,'M12 -36Q180 -135 320 -177Q423 -241 493 -319L432 -376L-2 -236Z',ink);
  paint(x,'M8 -29C132 -142 335 -161 480 -295Q306 -176 156 -125Q84 -104 8 -29Z',iv);
  paint(x,'M301 -232Q306 -192 338 -182Q319 -158 288 -157Q295 -130 263 -120Q257 -91 216 -71Q225 -56 208 -37Q208 -13 160 13L79 42L-5 2L0 -100Z',sage);
  paint(x,'M-6 -45Q122 -73 186 -141Q171 -105 185 -99Q114 -87 69 -17Q97 4 142 47L1 28Z',pine);
  paint(x,'M145 -136Q214 -168 254 -202Q251 -160 242 -148Q213 -135 201 -107L137 -79Q167 -111 145 -136Z',cel);
  paint(x,'M374 -291Q397 -239 375 -198Q392 -159 363 -140Q354 -108 339 -102Q336 -75 313 -63Q303 -39 280 -35Q279 -16 255 -4Q251 22 219 25Q204 45 146 60L202 116L509 48L525 -315Z',ink);
  paint(x,'M446 -259Q426 -236 405 -213Q420 -201 403 -184Q414 -154 383 -131Q394 -103 354 -79Q363 -56 330 -43Q329 -19 305 -11Q282 12 257 13Q243 37 191 48Q246 31 274 31Q346 17 399 -57Q458 -114 446 -259Z',fire);
  paint(x,'M480 -277Q437 -222 417 -211Q390 -217 389 -235Q425 -268 480 -277Z',iv);
  paint(x,'M446 -259Q433 -233 422 -226Q407 -227 407 -237Z',fire);
  for(let k=0;k<8;k++){
    let a=444-14*k-1.8*k*k,b=-181+40*k-k*k; x.save();x.translate(a,b);x.rotate(-.78+.16*k);
    paint(x,'M-14 6Q0 -13 14 3Q-1 -5 -14 6',iv);circ(x,0,-7,2.4,au);x.restore()
  }
  for(let i=0;i<8;i++){
   let a=10+i*44;
   paint(x,'M'+a+' -27Q'+(a+84)+' -79 '+(a+189)+' -204',ink+'36',1.5)
  }
 }else{
  paint(x,'M16 -40L312 -40Q326 66 219 147Q167 184 112 181L95 236L2 178Z',fire);
  paint(x,'M46 160Q90 191 121 173Q176 192 197 162Q239 164 245 133Q289 136 296 92Q324 89 334 30Q353 2 357 -30L402 -31V324L69 319Z',ink);
  paint(x,'M91 182Q124 218 152 195Q186 206 212 179Q252 182 262 150Q288 153 314 102Q344 94 353 34Q347 112 314 118Q298 159 271 158Q255 191 225 199Q194 217 164 216Q144 226 119 216Z',au);
  paint(x,'M122 299Q138 276 143 238Q150 271 196 236Q165 269 159 312Z',oxide);
  for(let k=0;k<6;k++){
   let a=138+k*39,b=234-8*k-3.45*k*k;
   circ(x,a,b,8,k%2?cel:iv,0,4.5);circ(x,a+3,b,4,ink,0,3)
  }
 }
 // Dense directional scales, cut by the wing edge. Texture depends only on the shot seed.
 const pigments=[iv,cel,ink,iv,ink,au,ink];
 for(let i=0;i<44300;i++){
  const a=r()*474,b=fore?-283+r()*349:-37+r()*341;
  const th=Math.atan2(b+12,a)+r()*.42-.2,L=1.1+r()*7.1;
  x.globalAlpha=.085+r()*.22;
  line(x,a,b,a+Math.cos(th)*L,b+Math.sin(th)*L,pigments[i%7],.25+r()*.86)
 }x.globalAlpha=1;
 const veins=fore?[[473,-284],[453,-207],[435,-153],[413,-93],[393,-42],[365,2],[334,40],[273,60],[216,64]]:[[362,20],[343,95],[299,150],[242,203],[202,239],[137,300],[110,208],[70,189]];
 for(let j=0;j<veins.length;j++){
  const [a,b]=veins[j],v=fore?1:-1,k=fore?-24:14;
  const branch='M11 '+k+'Q'+(a*.38)+' '+(b*.66-12)+' '+(a*.58)+' '+(b*.63)+'T'+a+' '+b;
  paint(x,branch,ink+'96',2.4);x.save();x.translate(0,-1.5*v);paint(x,branch,iv+'9f',.71);x.restore();
  for(let i=0;i<11;i++){
   let t=.73+i*.021;circ(x,lerp(11,a,t),lerp(k,b,t)+3.7*Math.sin(PI*t),.7+(i%3)*.35,i%4===0?iv:ink)
  }
 }
 function ocellus(u,v,sz,rot){
  x.save();x.translate(u,v);x.rotate(rot);x.scale(sz,sz*.77);
  for(const [radius,color]of [[65,ink],[61,iv],[57,oxide],[54,fire],[47,au],[43,ink],[35,pine],[33,ink],[24,sage],[22,ink]])circ(x,0,0,radius,color);
  for(let j=0;j<390;j++){let a=j*TAU/390,l=45+r()*10;line(x,Math.cos(a)*l,Math.sin(a)*l,57*Math.cos(a),57*Math.sin(a),j%4?ink+'82':iv,.64)}
  paint(x,'M-32 -10Q-4 -53 28 -17Q2 -35 -17 -6Z',iv);circ(x,17,9,7,fire);circ(x,-3,-7,4,cel);
  x.restore()
 }
 if(fore){ocellus(236,-95,.76,-.52);ocellus(359,-180,.26,-.75)}
 else{ocellus(182,102,1.02,.37);ocellus(278,61,.32,.56)}
 for(let i=0;i<1700;i++){
  let a=r()*481,b=r()*(fore?-317:316);
  circ(x,a,b,r()*1.6, i%2?iv+'83':ink+'75',0,.4+r()*.77)
 }
 paint(x,edge,ink,9);paint(x,edge,au,4.3);paint(x,edge,iv,1.3);
 x.restore();return img
}
function torso(C,r){
 const [soil,pine,sage,cel,iv,au,fire,oxide,ink]=C;
 const a=surface(1140,1320),x=a.getContext('2d');x.scale(3,3);x.translate(190,218);
 for(const s of [-1,1]){
  x.save();x.scale(s,1);
  paint(x,'M10 -58Q55 -183 148 -163Q177 -151 165 -126',au,2);
  for(let i=0;i<52;i++){
   let t=i/52,u=lerp(10,55,t)*(1-t)+lerp(55,148,t)*t,v=lerp(-58,-183,t)*(1-t)+lerp(-183,-163,t)*t,f=Math.sin(PI*t);
   line(x,u,v,u+3-21*f,v-25*f,iv,1);line(x,u,v,u+10*f,v+21*f,au,.95)
  }
  paint(x,'M4 -25Q43 -48 62 -87L111 -98M10 10L65 53L85 133M10 -7L61 5L116 75',ink,4);
  paint(x,'M4 -25Q43 -48 62 -87L111 -98M10 10L65 53L85 133M10 -7L61 5L116 75',iv,1.1);
  x.restore()
 }
 circ(x,0,78,23,ink,0,113);
 for(let i=0;i<10;i++){
  const w=24-(i/10)**3*21;
  circ(x,0,171-i*14,23-(1-i/10)**3*18,au,0,16);
  circ(x,0,165-i*14,23-(1-i/10)**3*17,pine,0,16);
  circ(x,-4,173-i*14,2+i*.48,iv,0,2.8)
 }
 circ(x,0,0,35,ink,0,68);
 for(let i=0;i<7300;i++){
  let u=r()*2-1,v=r()*2-1;if(u*u+v*v>1)continue;
  let a=31*u,b=57*v-7;let h=2+r()*11;
  line(x,a,b,a+u*h,b+v*h+5,([iv,au,fire,cel,ink,ink,ink,ink,pine])[i%9],r()*1.7)
 }
 for(let s of [-1,1]){circ(x,s*15,-55,12,au,0,16);circ(x,s*16,-54,11,ink,0,15);circ(x,s*18-3,-61,3,iv)}
 paint(x,'M-18 -25L0 -14L18 -25L0 0Z',fire);return a
}
function insect(x,P,a,b,k,angle,open,bank,body=0){
 x.save();x.translate(a,b);x.rotate(angle);x.scale(k,k);
 // Each wing uses a separate articulated rotation at the thorax with a projected foreshortening axis.
 for(let j=0;j<2;j++)for(const d of [-1,1]){
  x.save();x.scale(d,1);x.translate(5,j?-13:0);
  let th=(1-open)*(j?1.38:1.16)+d*bank;
  x.transform(Math.max(.038,Math.cos(th)),Math.sin(th)*-.14,.04*Math.sin(th),1,0,0);
  x.rotate((1-open)*(j?.12:.22)+body*(j?.06:.1));
  x.drawImage(j?P.w1:P.w0,-5,-324,500,648);x.restore()
 }
 x.drawImage(P.spine,-190,-218,380,440);x.restore()
}
function sprig(x,X,Y,a,scale,c,r){
 x.save();x.translate(X,Y);x.rotate(a);x.scale(scale,scale);
 paint(x,'M0 0Q-66 -337 133 -624',c,5);
 for(let i=0;i<44;i++){
  const t=(i+1)/47,u=lerp(0,-66,t)*(1-t)+lerp(-66,133,t)*t,v=lerp(0,-337,t)*(1-t)+lerp(-337,-624,t)*t;
  let l=(.5+r()*.6)*Math.sqrt(1-t)*190,sgn=i%2?-1:1;
  x.save();x.translate(u,v);x.rotate(.46*t+sgn*(.98-t*.65));x.scale(l/147,l/147);paint(x,'M0 3Q-38 -53 0 -147Q2 -109 14 -83Q20 -51 0 3Z',c);x.restore()
 }x.restore()
}
function landscape(C,r,z){
 let x=surface(2220,H).getContext('2d');x.translate(145,0);let c=[C[2],C[1],C[0],C[8]][z];
 let p=new Path2D('M-155 1100');
 for(let i=-155;i<=2080;i+=4){
  let h=517+z*126-118*Math.cos((i+340-z*40)*.00325)+r()*5+19*Math.sin(i*.014+z)+12*Math.sin(i*.022-z*.6)+5*Math.cos(i*.060);
  p.lineTo(i,h);
  if(z>0&&i<2070){let s=(r()*.57+.10)*(z+.7)*25;x.fillStyle=c;x.fillRect(i,h-s,1.6,s+8);for(let j=0;j<4;j++){let d=s*(.16+.21*j),b=(j+1)*.035*s;x.beginPath();x.moveTo(i+.8,h-s+d-.28*s);x.lineTo(i+b,h-s+d+.16*s);x.lineTo(i-b,h-s+d+.16*s);x.fill()}}
 }p.lineTo(2080,1100);paint(x,p,c);
 if(z>1)for(let j=0;j<27;j++)sprig(x,r()*2120-100,1150+r()*145,r()*.9-.45,.10+r()*.51,c,r);
 return x.canvas
}
function makePlate(cfg){
 const r=prng(cfg.seed),C=S.inks[cfg.palette];
 const w0=plate(0,C,r),w1=plate(1,C,r),spine=torso(C,r);
 const sky=surface(W,H),x=sky.getContext('2d');
 let g=x.createRadialGradient(1110,441,55,911,538,1140);
 g.addColorStop(0,C[1]);g.addColorStop(.65,C[0]);g.addColorStop(1,C[8]);x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<1307;i++)circ(x,r()*W,r()*H,.25+r()*1.61,C[4]+(i%7?'48':'b8'));
 const grain=surface(640,540),y=grain.getContext('2d');let o=y.createImageData(640,540);
 for(let i=0;i<o.data.length;i+=4){let a=r()<.51?0:255;o.data[i]=o.data[i+1]=o.data[i+2]=a;o.data[i+3]=r()*22}y.putImageData(o,0,0);
 return {C,w0,w1,spine,sky,grain,ridges:[0,1,2,3].map(i=>landscape(C,r,i)),dust:Array.from({length:158},()=>[r()*W,r()*H,r(),r()]),cfg:{...cfg}}
}
