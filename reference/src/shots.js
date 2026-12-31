function wheel(x,a,b,rad,C,f,major=12){
 x.save();x.translate(a,b);x.rotate(f);circ(x,0,0,rad,C[3]+'70',1.15);circ(x,0,0,rad+23,C[3]+'38',1);
 for(let i=0;i<major*12;i++){
  x.rotate(TAU/(major*12));let m=i%12===0;
  line(x,0,rad+4,0,rad+(m?22:i%3===0?14:9),m?C[4]:C[3]+'9a',m?1.7:1);
  if(m)circ(x,0,rad+32,2.5,C[5]);
 }x.restore()
}
function dusk(x,P,frame,z,u=0){
 const {C}=P;
 for(let i=0;i<4;i++){
  let dx=(.48-z)*48*(1+i);x.drawImage(P.ridges[i],dx-145,u);
 }
}
function orb(x,a,b,r,C,z,mode=0){
 x.save();x.translate(a,b);x.beginPath();x.arc(0,0,r,0,TAU);x.clip();
 let g=x.createLinearGradient(0,-r,0,r);
 g.addColorStop(0,C[mode?4:5]);g.addColorStop(1,C[mode?3:6]);x.fillStyle=g;x.fillRect(-r,-r,2*r,2*r);
 for(let i=0;i<173;i++){
  let y=lerp(-r,r,i/172);
  line(x,-r,y,r,y,C[7]+'63',.52+1.72*(i/172)**2)
 }
 if(!mode)circ(x,2.12*r*go(-12,50,z),-r*.17,1.01*r,C[0]);
 x.restore()
}
function silhouette(x,a,b,k,dir,flap,c){
 x.save();x.translate(a,b);x.rotate(dir);x.scale(k,k);
 for(const d of [-1,1]){
  x.save();x.scale(d*Math.max(.035,flap),1);
  paint(x,'M0 -6Q16 -23 59 -37Q58 -8 35 4Q39 16 13 28Q4 24 0 8Z',c);x.restore()
 }circ(x,0,6,3,c,0,18);x.restore()
}
function movie(x,P,f){
 const {C,cfg}=P,[soil,pine,sage,cel,iv,au,fire,oxide,ink]=C;
 let i=S.cuts.filter(k=>f>=k.at).length-1;
 const n=f-S.cuts[i].at,z=n/((S.cuts[i+1]?.at||N)-S.cuts[i].at);
 x.save();x.setTransform(x.canvas.width/W,0,0,x.canvas.height/H,0,0);x.drawImage(P.sky,0,0);
 if(i===0){
  let a=960,b=495+z*42;
  wheel(x,a,b,355,C,f*.0023);orb(x,a,b,307-z*15,C,f);
  dusk(x,P,f,z);
  for(let j=0;j<12;j++){
   let t=f-5*j;
   silhouette(x,696+t*6+64*j,529-Math.sin(j*.84)*65-t*3+16*Math.sin(t*.1),.16+j*.019,.75+.5*Math.sin(j+.07*t),.54+.46*Math.sin(.62*t+j),ink)
  }
  const r=prng(14);sprig(x,112-z*90,1200,.23+z*.036,1.57,ink,r);
  sprig(x,1828+z*90,1270,-.59-z*.054,1.5,ink,r);
  x.globalAlpha=go(0,17,f)*(1-go(49,62,f));
  dot(x,960,786,6,fire);label(x,'FIELD NOTES',960,822,22,iv,.91,.5);
  label(x,'NO. '+pad(cfg.edition),960,885,13,au,.62,.5);x.globalAlpha=1;
  if(n>=50){
   let t=(n-50)/16;
   silhouette(x,1100-325*t,1270-t*1030,.2+24*t*t*t,-.5,.5+t*.46,ink)
  }
 }else if(i===1){
  // Push the camera toward the secondary wing eye, then match-cut to the moon.
  let q=go(31,60,n),scale=lerp(3.32,4.18,z)+13*q*q;
  const a=lerp(1380,960,go(7,60,n)),b=lerp(634,526,z);x.save();
  x.translate(a,b);x.rotate(-.72+.42*z+.16*q);x.scale(scale,scale);x.translate(-182,-102);
  x.drawImage(P.w0,-5,-324,500,648);x.restore();
  x.fillStyle=ink;x.globalAlpha=.70*(1-go(0,7,n));x.fillRect(0,0,W,H);x.globalAlpha=1;let g=x.createLinearGradient(0,0,1100,0);g.addColorStop(0,ink+'ea');g.addColorStop(1,ink+'00');x.fillStyle=g;x.fillRect(0,0,1100,H);
  x.globalAlpha=go(0,8,n)*(1-go(35,49,n));wheel(x,a,b,256+z*82,C,-.26*z,10);
  label(x,'01   /   SCALE',176,781,22,iv,.46);line(x,176,836,566,836,au,1.5);line(x,566,836,684,718,au,1.5);
  dot(x,684,718,5,iv);x.globalAlpha=1;
  if(n>48)orb(x,960,522,go(48,60,n)*332,C,n,1)
 }else if(i===2){
  let t=go(0,59,n);let a=960+z*223,b=522-z*136;
  orb(x,a,b,336-92*z,C,f,1);wheel(x,a,b,366-92*z,C,.12*z);
  dusk(x,P,f,z,288-163*z);
  for(let j=0;j<22;j++){
   let k=(j*105+237+z*780)%2230-150;
   silhouette(x,k,493+186*Math.sin(.39*j+.044*n)+j*6+(1-z)*118,.13+.026*j,.72+Math.cos(j+n*.08)*.58,.55+.45*Math.sin(n*.56+j),j%2?pine:ink)
  }
  let h=n*.43,r=.19+1.61*go(7,69,n);
  insect(x,P,lerp(-58,2140,z),807-z*437-96*Math.sin(z*PI)+19*Math.sin(h),r,1.15+.4*Math.sin(z*TAU),.52+.469*Math.cos(h),.31*Math.sin(h*.6),Math.sin(h));
  const seed=prng(80);sprig(x,168-z*513,1222,.12,1.24,ink,seed);sprig(x,2291-z*548,1264,-.68,1.5,ink,seed);
  x.globalAlpha=go(2,18,n)*(1-go(40,56,n));x.save();let shade=x.createRadialGradient(326,878,120,326,878,395);shade.addColorStop(0,ink+'bf');shade.addColorStop(1,ink+'00');x.fillStyle=shade;x.fillRect(0,420,800,660);label(x,'02   /   FLIGHT',179,865,20,iv,.46);x.restore();x.globalAlpha=1
 }else if(i===3){
  const a=960,b=536+7*Math.sin(n*.136);let t=go(0,36,n),mag=1.045+.456*(1-t);
  const r=prng(12);
  for(const q of [-1,1]){x.save();x.translate(960,0);x.scale(q,1);sprig(x,-919-72*z,1167,.163,1.36,pine,r);x.restore()}
  circ(x,a,b,317,ink);circ(x,a,b,318,oxide,1.5);
  wheel(x,a,b,413,C,-n*.0017);wheel(x,a,b,365,C,n*.0027,6);
  for(let j of [-1,1]){
   x.save();x.globalAlpha=go(14,28,n);line(x,a+j*302,b,a+j*784,b,cel+'a2',1);
   dot(x,a+j*784,b,6,fire);label(x,j===1?'03 / IMAGO':'NO. '+pad(cfg.edition),a+j*746,b-42,15,iv,.38,j===1?1:0);x.restore()
  }
  insect(x,P,a,b,mag,.11*(1-t),.26+.71*t+.17*(1-t)*Math.sin(n*.475)+.025*Math.sin(n*.25),.07*(1-t),.23*Math.cos(n*.1));
  for(let j of [-1,1])dot(x,a,b+457*j,4,au)
 }else{
  const t=out(go(-7,39,n)),a=lerp(960,1334,t),b=536+6*Math.sin(n*.087);
  const r=prng(73);
  x.globalAlpha=.54*t;sprig(x,1922,1186,-.434+.03*Math.cos(n*.053),1.69,pine,r);sprig(x,846,1180,.19,1.01,pine,r);x.globalAlpha=1;
  wheel(x,a,b,lerp(414,380,t),C,-.113-n*.0015);
  circ(x,a,b,lerp(317,320,t),ink);circ(x,a,b,321,oxide,1.3);
  orb(x,a,b,305*t,C,f);
  insect(x,P,a,b,1.043-.123*t,-.033*t+.012*Math.sin(n*.054),.965-.13*Math.exp(-((n-37)**2)/61)+.024*Math.cos(n*.091),.029*Math.sin(n*.15),.25*Math.sin(n*.089));
  x.globalAlpha=go(2,28,n);dot(x,161,181,6,fire);
  label(x,'FIELD NOTES   /   '+pad(cfg.edition),197,171,18,iv,.31);
  line(x,156,231,156+563*t,231,cel,1.3);
  label(x,'A NOCTURNAL STUDY',159,888,18,cel,.39);
  line(x,156,849,156+563*t,849,cel,1.3);x.globalAlpha=1;
  headline(x,cfg.line1,155,281,569,232,iv,n-7);
  headline(x,cfg.line2,155,568,569,232,iv,n-14);
 }
 for(const [a,b,v,w]of P.dust){
  let y=((b+H-f*(.22+v*1.32))%H+H)%H;
  circ(x,(a+Math.cos(f*.018+w*48)*20+f*w*.31)%W,y,.65+w*1.82,iv+(w>.82?'ad':'55'))
 }
 // A tactile two-print exposure grain. No wall-clock or hidden history in the image.
 x.save();x.translate(-(f%5)*122,-(f%7)*81);
 x.fillStyle=x.createPattern(P.grain,'repeat');x.fillRect(0,0,W+640,H+540);x.restore();
 x.restore();return i
}
