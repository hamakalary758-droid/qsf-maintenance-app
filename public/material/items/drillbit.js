/* ===== 3D ENGINE (draws a 3D model as small coloured surfaces in SVG) ===== */
var D3={};
(function(){
var PI=Math.PI,BIN=1.4;
function nrm(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
function crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function sstep(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
var A=nrm([0.80,-0.30,0.52]);
var EX=nrm(crs(A,[0,1,0])),EY=crs(A,EX);
var LV=nrm([-0.55,-0.65,-0.55]),FV=nrm([0.6,0.55,-0.45]);
var PAL={
 steel:[[0,[38,46,56]],[0.38,[112,124,138]],[0.72,[198,208,219]],[1,[246,249,252]]],
 steelL:[[0,[52,60,70]],[0.38,[132,144,158]],[0.72,[214,222,231]],[1,[255,255,255]]],
 carb:[[0,[16,20,26]],[0.4,[58,68,80]],[0.8,[126,139,153]],[1,[205,214,224]]],
 gold:[[0,[104,76,18]],[0.6,[200,160,60]],[1,[250,222,130]]]
};
function col(p,b){var st=PAL[p],i=0;while(i<st.length-2&&b>st[i+1][0])i++;var a=st[i],c=st[i+1],t=Math.max(0,Math.min(1,(b-a[0])/(c[0]-a[0])));
 var r=Math.round(a[1][0]+(c[1][0]-a[1][0])*t),g=Math.round(a[1][1]+(c[1][1]-a[1][1])*t),bl=Math.round(a[1][2]+(c[1][2]-a[1][2])*t);
 return '#'+((1<<24)+(r<<16)+(g<<8)+bl).toString(16).slice(1);}
// surface grid. fn(theta,u)->[x,y,z] model coords. us: array of u values. sign: +1 keep (theta x u) orientation, -1 flip
function grid(Q,nT,us,fn,pal,sign,dim){
 var P=[];for(var i=0;i<=nT;i++){P.push([]);for(var j=0;j<us.length;j++)P[i].push(fn(2*PI*i/nT,us[j]));}
 for(var i=0;i<nT;i++)for(var j=0;j<us.length-1;j++){
  var p00=P[i][j],p10=P[i+1][j],p11=P[i+1][j+1],p01=P[i][j+1];
  var n=crs(sub(p11,p00),sub(p01,p10));
  Q.push({p:[p00,p10,p11,p01],n:[n[0]*sign,n[1]*sign,n[2]*sign],pal:pal,dim:dim||1});}
}
D3.sstep=sstep;D3.grid=grid;D3.PI=PI;
// render quads from a given end. L = model length. nearTip: tip (z=0) near the viewer, else shank end (z=L)
D3.render=function(Q,L,nearTip,N,k,Dc){
 Dc=Dc||210;
 function T(p){var z=nearTip?p[2]:L-p[2];return [p[0]*EX[0]+p[1]*EY[0]+z*A[0],p[0]*EX[1]+p[1]*EY[1]+z*A[1],p[0]*EX[2]+p[1]*EY[2]+z*A[2]];}
 function TV(n){var z=nearTip?n[2]:-n[2];return [n[0]*EX[0]+n[1]*EY[0]+z*A[0],n[0]*EX[1]+n[1]*EY[1]+z*A[1],n[0]*EX[2]+n[1]*EY[2]+z*A[2]];}
 var bb=[1e9,1e9,-1e9,-1e9],used={},out=[],minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
 for(var q=0;q<Q.length;q++){
  var Qd=Q[q],pc=Qd.p.map(T),c=[0,0,0];pc.forEach(function(v){c[0]+=v[0]/4;c[1]+=v[1]/4;c[2]+=v[2]/4;});
  var n=nrm(TV(Qd.n)),tc=nrm([-c[0],-c[1],-Dc-c[2]]),cv=dot(n,tc);
  if(cv<=0.02)continue;
  var diff=Math.max(0,dot(n,LV)),H=nrm([LV[0]+tc[0],LV[1]+tc[1],LV[2]+tc[2]]),spec=Math.pow(Math.max(0,dot(n,H)),26);
  var hemi=0.5-0.5*n[1];var fill=Math.max(0,dot(n,FV));var spec2=Math.pow(Math.max(0,dot(n,H)),90);var b=Math.min(1,(0.1+0.5*diff+0.2*hemi+0.14*fill+0.38*spec+0.5*spec2+0.04*(1-cv))*Qd.dim);
  var sp=pc.map(function(v){var s=Dc/(Dc+v[2]);var x=N[0]+k*v[0]*s,y=N[1]+k*v[1]*s;minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);return [Math.round(x*10),Math.round(y*10)];});
  var d='M'+sp[0][0]+' '+sp[0][1]+'l'+(sp[1][0]-sp[0][0])+' '+(sp[1][1]-sp[0][1])+' '+(sp[2][0]-sp[1][0])+' '+(sp[2][1]-sp[1][1])+' '+(sp[3][0]-sp[2][0])+' '+(sp[3][1]-sp[2][1])+'z';
  var f=col(Qd.pal,b),edge=cv<0.2;
  var lv=Math.round(Math.max(0,Math.min(1,b))*23),cn='dq'+Qd.pal.charAt(0)+(Qd.pal=='steelL'?'L':'')+lv;used[cn]=[Qd.pal,lv/23];
  out.push({z:c[2],c:cn+(edge?' dqE':''),d:d});}
 out.forEach(function(o){o.bin=Math.round(o.z/BIN);});out.sort(function(a,b){return b.bin-a.bin||(a.c<b.c?-1:a.c>b.c?1:0);});
 var mg=[];out.forEach(function(o){var l=mg[mg.length-1];if(l&&l.c===o.c)l.d+=o.d;else mg.push({c:o.c,d:o.d});});
 var css='';for(var cn in used){var hx=col(used[cn][0],used[cn][1]);css+='.'+cn+'{fill:'+hx+';stroke:'+hx+'}';}css+='.dqE{stroke:#4B5563}';
 return {svg:'<style>'+css+'</style><g transform="scale(.1)" stroke-width="4" stroke-linejoin="round">'+mg.map(function(o){return '<path class="'+o.c+'" d="'+o.d+'"/>';}).join('')+'</g>',bbox:[minx,miny,maxx,maxy],n:out.length,bbox:[minx,miny,maxx,maxy]};
};
D3.nrm=nrm;
})();

/* ===== 3D MODELS of the four drill bit types (type 0 METAL, 1 CONCRETE, 2 COUNTER CENTER, 3 ANNULAR CUTTER) ===== */
var PI=Math.PI,sstep=D3.sstep,grid=D3.grid;
function rng(a,b,st){var o=[];for(var v=a;v<b-1e-6;v+=st)o.push(v);o.push(b);return o;}
function surf(Q,nT,zs,rf,pal,roll,sign,bf){var n0=Q.length;grid(Q,nT,zs,function(t,z){var r=rf(t,z);return [r*Math.cos(t+roll),r*Math.sin(t+roll),z];},pal,sign||1);if(bf)for(var i=n0;i<Q.length;i++){var q=Q[i],cx=0,cy=0,cz=0;q.p.forEach(function(v){cx+=v[0]/4;cy+=v[1]/4;cz+=v[2]/4;});var r=Math.sqrt(cx*cx+cy*cy),nom=bf(cz)||1;q.dim=0.5+0.5*Math.min(1,r/nom);}}
function disk(Q,nT,z,r0,r1,pal,sign,roll){grid(Q,nT,[0,0.5,1],function(t,u){var r=r0+(r1-r0)*u;return [r*Math.cos(t),r*Math.sin(t),z];},pal,sign,0.9);}
function ringZ(Q,nT,z,r0,r1,pal,sign){grid(Q,nT,[0,1],function(t,u){var r=r0+(r1-r0)*u;return [r*Math.cos(t+0.5),r*Math.sin(t+0.5),z];},pal,sign,0.85);}
function build(type,det){det=det||1;   /* det=1 is the LIGHT level the user chose. Do not raise it. */
 var Q=[],nT=Math.round(30*det),L;
 if(type==0){ // METAL twist drill
  L=172;var TW=2*PI/52;
  var base=function(z){return z<10.2?17*z/10.2:(z>168?17-1.8*(z-168)/4:17);};
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s-0.2)/0.8),0.9),fade=1-sstep(90,104,z);return base(z)*(1-0.5*f*fade);};
  surf(Q,nT,[0,1.5,3,4.5,6,7.5,9,10.2].concat(rng(12,104,2.4/det)),rf,'steel',0.5,1,base);
  surf(Q,nT,[104,130,160,166,168,170,172],rf,'steelL',0.5);
  disk(Q,nT,172,0,15.2,'steelL',-1);
 }
 if(type==1){ // CONCRETE SDS+
  L=168;var TW=2*PI/90;
  surf(Q,nT,[0,2.5,5,7.5,10,19,28],function(t,z){return z<10?1+17*z/10:18;},'carb',0.5);
  surf(Q,nT,[28,29.2],function(){return 18.3;},'gold',0.5);
  surf(Q,nT,rng(29.2,99,2.4/det),function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s+0.1)/1.1),0.8),fd=sstep(29,36,z)*(1-sstep(90,99,z));return 17*(1-0.44*f*fd);},'steel',0.5,1,function(){return 17;});
  surf(Q,nT,[99,105],function(){return 18;},'steel',0.5);
  ringZ(Q,nT,99,16.8,18,'steel',1);ringZ(Q,nT,105,13.8,18,'steel',-1);ringZ(Q,nT,29.2,16.8,18.3,'carb',-1);
  var slot=function(t,z){var d=0;
   var dp=function(t0,w,dep,z0,z1,rz){var dt=Math.abs(Math.atan2(Math.sin(t-t0),Math.cos(t-t0)));var g=Math.pow(Math.max(0,1-dt/w),0.5);var zz=sstep(z0,z0+rz,z)*(1-sstep(z1-rz,z1,z));return dep*g*zz;};
   d+=dp(PI/2,0.26,2.6,134,170,3)+dp(3*PI/2,0.26,2.6,134,170,3);
   d+=dp(0,0.2,2.2,118,146,3.5)+dp(PI,0.2,2.2,118,146,3.5);
   return 14-d-(z>164?1.6*(z-164)/4:0);};
  surf(Q,nT*1,rng(105,168,2/det),slot,'steelL',0.5);
  disk(Q,nT,168,0,12.4,'steelL',-1);
 }
 if(type==2){ // COUNTER CENTER
  L=150;var TW=2*PI/16;
  var base=function(z){return z<3?5*z/3:(z<34?5:(z<49.6?5+9*(z-34)/15.6:14));};
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s-0.1)/0.9),0.9),fd=z<34?1:(1-sstep(34,49,z))*0.6;if(z>=49.6)fd=0;return base(z)*(1-0.42*f*fd)-(z>146?1.6*(z-146)/4:0);};
  surf(Q,nT,[0,1.5,3].concat(rng(4.6,34,1.6/det)).concat(rng(36.6,49.6,2.6/det)),rf,'steel',0.4,1,base);
  surf(Q,nT,[49.6,70,100,130,146,148,150],rf,'steelL',0.4);
  disk(Q,nT,150,0,12.4,'steelL',-1);
 }
 if(type==3){ // ANNULAR CUTTER
  L=174;nT=Math.round(30*det);var TW=2*PI/130;
  var zend=function(t){var m=Math.floor(t*6/(2*PI)),f=t*6/(2*PI)-m;return 4.6*f*(m%2?0.72:1);};
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(3*ph),f=Math.pow(Math.max(0,s),0.8),fd=1-sstep(98,110,z);return 20-3.4*f*fd;};
  var us=rng(0,1,1/(34*det));
  grid(Q,nT,us,function(t,u){var z=zend(t)+u*(110-zend(t));var r=rf(t,z);var rr=Math.sqrt(r*r);return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),z];},'steel',1);
  Q.slice(Q.length-nT*(us.length-1)).forEach(function(q){var cx=0,cy=0;q.p.forEach(function(v){cx+=v[0]/4;cy+=v[1]/4;});q.dim=0.5+0.5*Math.min(1,Math.sqrt(cx*cx+cy*cy)/20);});
  // end ring (teeth face)
  grid(Q,nT,[0,0.5,1],function(t,u){var r=15+5*u;var z=zend(t);return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),z];},'steel',1);
  // inner wall (hollow)
  grid(Q,nT,rng(0,1,1/6),function(t,u){var z=zend(t)+u*(36-zend(t));return [15*Math.cos(t+0.3),15*Math.sin(t+0.3),z];},'steel',-1);
  Q.slice(Q.length-nT*6).forEach(function(q){q.dim=0.5;});
  grid(Q,nT,[0,0.5,1],function(t,u){var r=15*u;return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),36];},'steel',1);
  Q.slice(Q.length-nT*2).forEach(function(q){q.dim=0.35;});
  // shoulder + weldon shank
  var sh=function(t,z){var r=z<114?20-6*(z-110)/4:14;
   if(z>=124&&z<=162){var dt=Math.atan2(Math.sin(t-1.2),Math.cos(t-1.2));var lim=Math.acos(11.2/14);if(Math.abs(dt)<lim){var rz=sstep(124,128,z)*(1-sstep(158,162,z));var rr=11.2/Math.cos(dt);r=Math.min(r,14-(14-Math.min(14,rr))*rz);}}
   return r-(z>170?1.6*(z-170)/4:0);};
  surf(Q,nT,[110,114].concat(rng(116,170,2/det)).concat([172,174]),sh,'steelL',0.3);
  disk(Q,nT,174,0,12.4,'steelL',-1);
 }
 if(type==4){ // MULTI-MATERIAL (carbide chisel tip, spiral flutes, round shank)
  L=172;var TW=2*PI/56;
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s-0.15)/0.85),0.9),fd=sstep(20,25,z)*(1-sstep(92,104,z));return 17*(1-0.46*f*fd)-(z>168?1.6*(z-168)/4:0);};
  surf(Q,nT,[0,2.5,5,7.5,10,16,20],function(t,z){return z<10?1.2+16.3*z/10:17.5;},'carb',0.5);
  surf(Q,nT,[20,21.4],function(){return 17.7;},'gold',0.5);
  ringZ(Q,nT,21.4,16.4,17.7,'carb',-1);
  surf(Q,nT,rng(21.4,104,2.4/det),rf,'steel',0.5,1,function(){return 17;});
  surf(Q,nT,[104,132,160,168,170,172],rf,'steelL',0.5);
  disk(Q,nT,172,0,15.4,'steelL',-1);
 }
 if(type==5){ // TILE (spear-shaped carbide tip, plain straight body, no flutes)
  L=172;
  var pQ=function(p0,p1,p2,p3,pal,dim){
   var ax=p2[0]-p0[0],ay=p2[1]-p0[1],az=p2[2]-p0[2];
   var bx=p3[0]-p1[0],by=p3[1]-p1[1],bz=p3[2]-p1[2];
   var nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   Q.push({p:[p0,p1,p2,p3],n:[nx,ny,nz],pal:pal,dim:dim||1});
  };
  var sPts=[[0,0],[21,26],[13.5,38],[-13.5,38],[-21,26]];
  var hx=3.2;
  for(var si=0;si<sPts.length;si++){
   var a=sPts[si],b=sPts[(si+1)%sPts.length];
   pQ([-hx,a[0],a[1]],[-hx,b[0],b[1]],[hx,b[0],b[1]],[hx,a[0],a[1]],'carb',1);
  }
  // Wide diamond spear faces at +hx and -hx with outward normals
  pQ([hx,0,0],[hx,21,26],[hx,13.5,38],[hx,-13.5,38],'carb',1);
  pQ([hx,0,0],[hx,-13.5,38],[hx,-21,26],[hx,-21,26],'carb',1);
  pQ([-hx,0,0],[-hx,-13.5,38],[-hx,13.5,38],[-hx,21,26],'carb',0.9);
  pQ([-hx,0,0],[-hx,-21,26],[-hx,-21,26],[-hx,-13.5,38],'carb',0.9);
  disk(Q,nT,38,0,17.3,'gold',1);
  surf(Q,nT,[38,40],function(){return 17.3;},'gold',0.5);
  ringZ(Q,nT,40,16.4,17.3,'steel',-1);
  surf(Q,nT,[40,70,104],function(){return 17;},'steel',0.5);
  surf(Q,nT,[104,136,168,170,172],function(t,z){return 17-(z>168?1.6*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,15.4,'steelL',-1);
 }
 if(type==6){ // WOOD (brad point center spike + 2 side spurs, spiral flutes)
  L=172;var TW=2*PI/56;
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(2*ph),f=Math.pow(Math.max(0,(s-0.18)/0.82),0.9),fd=1-sstep(92,104,z);return 17*(1-0.48*f*fd)-(z>168?1.6*(z-168)/4:0);};
  var pQw=function(p0,p1,p2,p3,pal,dim){
   var ax=p2[0]-p0[0],ay=p2[1]-p0[1],az=p2[2]-p0[2];
   var bx=p3[0]-p1[0],by=p3[1]-p1[1],bz=p3[2]-p1[2];
   var nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   Q.push({p:[p0,p1,p2,p3],n:[nx,ny,nz],pal:pal,dim:dim||1});
  };
  // Center brad point cone
  surf(Q,Math.max(12,Math.round(nT*0.5)),[0,3,6,9,12],function(t,z){return 0.6+3.8*z/12;},'steel',0.5);
  // Two sharp outer side spurs at t=0.5 and t=PI+0.5
  for(var sp=0;sp<2;sp++){
   var sa=sp*PI+0.5,dx=Math.cos(sa),dy=Math.sin(sa),px=-dy*3.2,py=dx*3.2;
   var ro=17,ri=13.2;
   var tip=[ro*dx,ro*dy,4.8],bl1=[ro*dx+px,ro*dy+py,12],bl2=[ro*dx-px,ro*dy-py,12];
   var ibl1=[ri*dx+px*0.7,ri*dy+py*0.7,12],ibl2=[ri*dx-px*0.7,ri*dy-py*0.7,12],itip=[ri*dx,ri*dy,6.2];
   pQw(tip,bl2,bl1,bl1,'steel',1);
   pQw(itip,ibl1,ibl2,ibl2,'steel',0.75);
   pQw(tip,itip,ibl2,bl2,'steel',0.9);
   pQw(tip,bl1,ibl1,itip,'steel',0.9);
  }
  disk(Q,nT,12,4.4,17,'steel',1);
  surf(Q,nT,rng(12,104,2.4/det),rf,'steel',0.5,1,function(){return 17;});
  surf(Q,nT,[104,132,160,168,170,172],rf,'steelL',0.5);
  disk(Q,nT,172,0,15.4,'steelL',-1);
 }
 if(type==7){ // AUGER (screw tip, wide spiral flight around thin core)
  L=174;var TW=2*PI/38;
  // Tapered screw tip with fine threads
  surf(Q,Math.max(14,Math.round(nT*0.6)),rng(0,18,1.5/det),function(t,z){var b=0.8+5.2*(z/18);var th=0.9*Math.pow(Math.max(0,Math.sin(t-2*PI*z/4.5)),2);return b+th;},'steel',0.5);
  disk(Q,nT,18,0,17.2,'steel',1);
  // Wide spiral flight wrapping around thin inner core (r=6 -> r=17)
  var rf=function(t,z){var ph=t-TW*z,s=Math.cos(ph),fl=Math.pow(Math.max(0,(s+0.25)/1.25),0.55),fd=sstep(18,22,z)*(1-sstep(126,134,z));return 6+11*fl*fd;};
  surf(Q,nT,rng(18,134,2.2/det),rf,'steel',0.5,1,function(){return 17;});
  surf(Q,nT,[134,146,168,171,174],function(t,z){return 9.5-(z>170?1.2*(z-170)/4:0);},'steelL',0.5);
  ringZ(Q,nT,134,6,9.5,'steel',1);
  disk(Q,nT,174,0,8.3,'steelL',-1);
 }
 if(type==8){ // SPADE (flat blade with centre spike & 2 spurs, thin shaft, hex end)
  L=172;
  var pQs=function(p0,p1,p2,p3,pal,dim){
   var ax=p2[0]-p0[0],ay=p2[1]-p0[1],az=p2[2]-p0[2];
   var bx=p3[0]-p1[0],by=p3[1]-p1[1],bz=p3[2]-p1[2];
   var nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   Q.push({p:[p0,p1,p2,p3],n:[nx,ny,nz],pal:pal,dim:dim||1});
  };
  // Flat spade paddle in YZ plane so wide blade faces the isometric camera
  var hx=2.4;
  var bPts=[
   [0,0],[4.5,16],[15.5,16],[20,7.5],[22,16],[22,42],[5.5,58],[-5.5,58],[-22,42],[-22,16],[-20,7.5],[-15.5,16],[-4.5,16]
  ];
  for(var bi=0;bi<bPts.length;bi++){
   var a=bPts[bi],b=bPts[(bi+1)%bPts.length];
   pQs([-hx,a[0],a[1]],[-hx,b[0],b[1]],[hx,b[0],b[1]],[hx,a[0],a[1]],'steel',1);
  }
  // Helper: draw one double-sided flat triangle/quad on +hx and -hx with exact outward normals
  var addFace=function(p0,p1,p2,p3){
   pQs([hx,p0[0],p0[1]],[hx,p1[0],p1[1]],[hx,p2[0],p2[1]],[hx,p3[0],p3[1]],'steelL',1);
   pQs([-hx,p3[0],p3[1]],[-hx,p2[0],p2[1]],[-hx,p1[0],p1[1]],[-hx,p0[0],p0[1]],'steel',0.85);
  };
  // Main paddle body (single clean rectangle + angled shoulder quad)
  addFace([-22,16],[22,16],[22,42],[-22,42]);
  addFace([-22,42],[22,42],[5.5,58],[-5.5,58]);
  // Center spike & 2 outer spurs (built as narrow quads meeting z=16 cleanly)
  addFace([-0.5,0],[0.5,0],[4.5,16],[-4.5,16]);
  addFace([19.5,7.5],[20.5,7.5],[22,16],[15.5,16]);
  addFace([-20.5,7.5],[-19.5,7.5],[-15.5,16],[-22,16]);
  // Thin round shaft
  surf(Q,18,[56,92,130],function(){return 5.4;},'steel',0.5);
  // Hex end (6 flat faces)
  var hr=7.8;
  for(var hi=0;hi<6;hi++){
   var a0=hi*PI/3,a1=(hi+1)*PI/3;
   var p00=[hr*Math.cos(a0),hr*Math.sin(a0),130],p10=[hr*Math.cos(a1),hr*Math.sin(a1),130];
   var p11=[hr*Math.cos(a1),hr*Math.sin(a1),172],p01=[hr*Math.cos(a0),hr*Math.sin(a0),172];
   pQs(p00,p10,p11,p01,'steelL',hi%2?0.95:0.8);
  }
  ringZ(Q,12,130,5.4,hr,'steel',1);
  disk(Q,12,172,0,hr*0.92,'steelL',-1);
 }
 if(type==9){ // FORSTNER (round hollow rim, flat bottom, centre point, plain shaft)
  L=172;
  // Centre point cone inside the rim
  surf(Q,Math.max(12,Math.round(nT*0.5)),[0,4,8,12,18],function(t,z){return 0.6+3.8*(z/18);},'steel',0.5);
  // Flat bottom inside the rim
  disk(Q,nT,18,0,19.5,'steel',1);
  // Inner rim wall (hollow cup)
  grid(Q,nT,[6,12,18],function(t,z){return [19.5*Math.cos(t+0.5),19.5*Math.sin(t+0.5),z];},'steel',-1,0.58);
  // Front thin rim edge
  disk(Q,nT,6,19.5,24,'steelL',1);
  // Outer round rim body
  surf(Q,nT,[6,18,32,42],function(){return 24;},'steel',0.5);
  // Beveled back shoulder tapering to plain shaft
  surf(Q,nT,[42,49],function(t,z){return 24-16.5*(z-42)/7;},'steel',0.5);
  // Plain round shaft
  surf(Q,nT,[49,92,136,168,170,172],function(t,z){return 7.5-(z>168?1.0*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,6.5,'steelL',-1);
 }
 if(type==10){ // MORTICE (square hollow chisel with auger inside, sharp corner teeth, round shaft)
  L=172;
  var pQm=function(p0,p1,p2,p3,pal,dim){
   var ax=p2[0]-p0[0],ay=p2[1]-p0[1],az=p2[2]-p0[2];
   var bx=p3[0]-p1[0],by=p3[1]-p1[1],bz=p3[2]-p1[2];
   var nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   Q.push({p:[p0,p1,p2,p3],n:[nx,ny,nz],pal:pal,dim:dim||1});
  };
  var sO=18,sI=13.5,z0=16,z1=108;
  // Inner auger tip & helical flutes peeking inside & just past the square chisel
  surf(Q,Math.max(12,Math.round(nT*0.5)),[0,4,8,12,18],function(t,z){return 0.6+7.5*(z/18);},'steelL',0.5);
  surf(Q,Math.max(16,Math.round(nT*0.6)),rng(18,108,3.2/det),function(t,z){var ph=t-2*PI*z/34;return 5.5+4.2*Math.pow(Math.max(0,(Math.cos(ph)+0.3)/1.3),0.6);},'steel',0.5);
  // Square hollow chisel outer 4 walls with beveled front teeth dipping in the middle of each edge
  var corners=[[sO,sO],[-sO,sO],[-sO,-sO],[sO,-sO]];
  var icorn=[[sI,sI],[-sI,sI],[-sI,-sI],[sI,-sI]];
  for(var ci=0;ci<4;ci++){
   var c0=corners[ci],c1=corners[(ci+1)%4];
   var i0=icorn[ci],i1=icorn[(ci+1)%4];
   // Outer wall (main square body)
   pQm([c0[0],c0[1],z0],[c1[0],c1[1],z0],[c1[0],c1[1],z1],[c0[0],c0[1],z1],'steel',ci%2?0.92:0.78);
   // Inner wall (hollow cavity facing inward)
   pQm([i1[0],i1[1],z0],[i0[0],i0[1],z0],[i0[0],i0[1],z1],[i1[0],i1[1],z1],'steel',0.52);
   // Front rim edge (z0)
   pQm([c0[0],c0[1],z0],[i0[0],i0[1],z0],[i1[0],i1[1],z0],[c1[0],c1[1],z0],'steelL',1);
   // Rear wall cap (z1)
   pQm([c0[0],c0[1],z1],[c1[0],c1[1],z1],[i1[0],i1[1],z1],[i0[0],i0[1],z1],'steel',0.85);
  }
  // Short round collar + plain round shaft
  surf(Q,nT,[108,116],function(t,z){return 14.5-4.5*(z-108)/8;},'steel',0.5);
  surf(Q,nT,[116,144,168,170,172],function(t,z){return 10-(z>168?1.2*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,8.8,'steelL',-1);
 }
 if(type==11){ // COUNTERSINK (wide multi-flute cone head, straight shank)
  L=172;
  // Front narrow face
  disk(Q,nT,18,0,25,'steelL',1);
  // Wide fluted cone head tapering from r=25 at z=18 to r=8 at z=68
  var rfCs=function(t,z){var base=25-17*(z-18)/50;var f=Math.pow(Math.max(0,Math.cos(5*t)),1.6);var fd=1-sstep(62,68,z);return base*(1-0.22*f*fd);};
  surf(Q,nT,rng(18,68,2.5/det),rfCs,'steel',0.5,1,function(z){return 25-17*(z-18)/50;});
  // Straight round shank
  surf(Q,nT,[68,104,140,168,170,172],function(t,z){return 8-(z>168?1.0*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,7.0,'steelL',-1);
 }
 if(type==12){ // COUNTERBORE (flat cylinder head with small pilot pin in front, straight shank)
  L=172;
  // Small front pilot pin
  disk(Q,Math.max(12,Math.round(nT*0.5)),8,0,6.5,'steelL',1);
  surf(Q,Math.max(12,Math.round(nT*0.5)),[8,18,28,36],function(){return 6.5;},'steelL',0.5);
  // Flat cylinder cutter face at z=36
  disk(Q,nT,36,6.5,21,'steelL',1);
  // Cylindrical cutter head with 4 straight chip flutes
  var rfCb=function(t,z){var f=Math.pow(Math.max(0,Math.cos(4*t)),2.0);var fd=1-sstep(86,92,z);return 21*(1-0.24*f*fd);};
  surf(Q,nT,rng(36,92,3.5/det),rfCb,'steel',0.5,1,function(){return 21;});
  ringZ(Q,nT,92,9,21,'steel',-1);
  // Straight round shank
  surf(Q,nT,[92,126,158,168,170,172],function(t,z){return 9-(z>168?1.2*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,7.8,'steelL',-1);
 }
 if(type==13){ // STEP (6-step tapered cone with straight chip flutes, straight shank)
  L=172;
  // Front tip cone
  surf(Q,Math.max(14,Math.round(nT*0.6)),[0,4,8,12],function(t,z){return 0.6+5.4*(z/12);},'steel',0.5);
  // 6 stepped cylindrical tiers expanding from tip toward straight shank
  var stR=[6,9.5,13,16.5,20,23.5],stZ0=12,stDz=16;
  var rfSt=function(t,z){
   var idx=Math.max(0,Math.min(5,Math.floor((z-stZ0)/stDz)));
   var loc=z-stZ0-idx*stDz;
   var base=stR[idx];
   if(idx>0&&loc<2.2)base=stR[idx-1]+(stR[idx]-stR[idx-1])*(loc/2.2);
   var f=Math.pow(Math.max(0,Math.cos(2*t)),2.6);
   return base*(1-0.28*f);
  };
  var zSt=[];for(var si=0;si<6;si++){var za=stZ0+si*stDz;zSt.push(za,za+2.2,za+stDz-0.2);}zSt.push(108);
  surf(Q,nT,zSt,rfSt,'steel',0.5,1,function(z){var idx=Math.max(0,Math.min(5,Math.floor((z-stZ0)/stDz)));return stR[idx];});
  ringZ(Q,nT,108,8.5,23.5,'steel',-1);
  // Straight round shank
  surf(Q,nT,[108,138,168,170,172],function(t,z){return 8.5-(z>168?1.0*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,7.5,'steelL',-1);
 }
 if(type==14){ // HOLE SAW (hollow cup with saw teeth on rim, centre pilot drill, arbor at back)
  L=174;
  // Centre pilot drill sticking out past the saw teeth
  surf(Q,Math.max(12,Math.round(nT*0.5)),[0,4,8,12,24,42],function(t,z){return z<12?0.5+3.7*(z/12):4.2;},'carb',0.5);
  // Hollow cup saw-tooth rim
  var zendH=function(t){var m=Math.floor(t*10/(2*PI)),f=t*10/(2*PI)-m;return 38+5.2*f;};
  var usH=rng(0,1,1/10);
  grid(Q,nT,usH,function(t,u){var z=zendH(t)+u*(104-zendH(t));return [24*Math.cos(t+0.3),24*Math.sin(t+0.3),z];},'steel',1);
  grid(Q,nT,[0,1],function(t,u){var r=20+4*u;var z=zendH(t);return [r*Math.cos(t+0.3),r*Math.sin(t+0.3),z];},'steelL',1);
  grid(Q,nT,rng(0,1,1/4),function(t,u){var z=zendH(t)+u*(96-zendH(t));return [20*Math.cos(t+0.3),20*Math.sin(t+0.3),z];},'steel',-1,0.48);
  disk(Q,nT,96,4.2,20,'steel',1);
  // Closed back plate + arbor collar + arbor shaft
  ringZ(Q,nT,104,13,24,'steel',-1);
  surf(Q,nT,[104,120],function(){return 13;},'steelL',0.5);
  ringZ(Q,nT,120,7.5,13,'steel',-1);
  surf(Q,nT,[120,148,170,172,174],function(t,z){return 7.5-(z>170?1.0*(z-170)/4:0);},'steelL',0.5);
  disk(Q,nT,174,0,6.5,'steelL',-1);
 }
 if(type==15){ // CORE (smooth toothless cup with diamond grit dot band, straight shank)
  L=172;
  // Flat smooth front diamond rim band (no teeth)
  disk(Q,nT,18,19.2,24.6,'steelL',1);
  surf(Q,nT,[18,22,26,30,34],function(t,z){var g=((Math.sin(t*14)+Math.sin(z*1.7))>1.05)?0.85:0;return 24.4+g;},'carb',0.5);
  ringZ(Q,nT,34,23.6,24.4,'steel',-1);
  // Smooth hollow cylinder body
  surf(Q,nT,[34,64,96,106],function(){return 23.6;},'steel',0.5);
  grid(Q,nT,[18,52,86,98],function(t,z){return [19.2*Math.cos(t+0.5),19.2*Math.sin(t+0.5),z];},'steel',-1,0.52);
  disk(Q,nT,98,0,19.2,'steel',1);
  // Beveled back shoulder + straight shank
  surf(Q,nT,[106,118],function(t,z){return 23.6-15.6*(z-106)/12;},'steel',0.5);
  surf(Q,nT,[118,144,168,170,172],function(t,z){return 8-(z>168?1.0*(z-168)/4:0);},'steelL',0.5);
  disk(Q,nT,172,0,7.0,'steelL',-1);
 }
 if(type==16){ // STRAIGHT-FLUTED (like METAL but straight flutes, no twist)
  L=172;
  var baseS=function(z){return z<10.2?17*z/10.2:(z>168?17-1.8*(z-168)/4:17);};
  var rfS=function(t,z){var s=Math.cos(2*t),f=Math.pow(Math.max(0,(s-0.2)/0.8),0.9),fade=1-sstep(90,104,z);return baseS(z)*(1-0.5*f*fade);};
  surf(Q,nT,[0,1.5,3,4.5,6,7.5,9,10.2].concat(rng(12,104,3.2/det)),rfS,'steel',0.5,1,baseS);
  surf(Q,nT,[104,130,160,166,168,170,172],rfS,'steelL',0.5);
  disk(Q,nT,172,0,15.2,'steelL',-1);
 }
 return {Q:Q,L:L};
}

/* ===== USE: build once per type and keep it; draw both views from it ===== */
var QS_DRILL3D_CACHE={};
function qsDrill3D(typeIdx,nearTip,N,k){
  var key=typeIdx;if(!QS_DRILL3D_CACHE[key]){QS_DRILL3D_CACHE[key]=build(typeIdx,1);qsDrill3D.buildCount=(qsDrill3D.buildCount||0)+1;}
  var m=QS_DRILL3D_CACHE[key];return D3.render(m.Q,m.L,nearTip,N,k);   // returns {svg, bbox:[minx,miny,maxx,maxy], n}
}

/* ----- DRILL BIT MODULE ----- */
window.QS_MODULES.push({
  id: "drillbit",
  name: "Drill bit",
  searchWords: ["drill", "drill bit", "drillbit", "hss", "carbide", "annular"],
  tileBg: "#E2ECE8",
  tileColor: "#0D3A2F",
  iconSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2v20"></path>' +
      '<path d="M7 6l10 4"></path>' +
      '<path d="M7 12l10 4"></path>' +
      '<path d="M7 18l10 4"></path>' +
    '</svg>',

  /* SAP export defaults for Drill bit */
  exportDefaults: {
    materialType: "ERSA",
    baseUnit: "EA",
    materialGroup: "Mechanical"
  },

  /* TEMPORARY - NOT APPROVED */
  lists: {
    material: ["HSS", "HSS-CO", "CARBIDE", "CARBIDE TIPPED"],
    type: ["METAL", "CONCRETE", "COUNTER CENTER", "ANNULAR CUTTER", "MULTI-MATERIAL", "TILE", "WOOD", "AUGER", "SPADE", "FORSTNER", "MORTICE", "COUNTERSINK", "COUNTERBORE", "STEP", "HOLE SAW", "CORE", "STRAIGHT-FLUTED"],
    diameter: ["3", "5", "5.5", "6", "8", "10", "12", "14", "16", "18", "20", "20.5", "22", "24", "28", "32", "35"],
    length: ["30", "50", "150", "210", "300"],
    shank: [
      "SDS+",
      "WELDON",
      "STRAIGHT",
      "REDUCED",
      "1/2 REDUCED",
      "TRI-FLATS",
      "HEX DIN3126.C",
      "HEX DIN3126.E",
      "DOUBLE R HEX",
      "THREADED HEX",
      "MORSE TAPER"
    ]
  },

  /* TEMPORARY - NOT APPROVED */
  materialColors: {
    "HSS": { c1: "#E8EDF2", c2: "#B0C4DE", c3: "#4682B4", cs: "#2C5282" },
    "HSS-CO": { c1: "#FDF8E2", c2: "#EEDC82", c3: "#DAA520", cs: "#B8860B" },
    "CARBIDE": { c1: "#4A5568", c2: "#2D3748", c3: "#1A202C", cs: "#0D1117" },
    "CARBIDE TIPPED": { c1: "#E8EDF2", c2: "#B0C4DE", c3: "#2D3748", cs: "#1A202C" }
  },

  /* TEMPORARY - NOT APPROVED */
  meanings: {
    material: {
      "HSS": "high speed steel",
      "HSS-CO": "high speed steel with cobalt",
      "CARBIDE": "carbide",
      "CARBIDE TIPPED": "carbide tipped"
    },
    type: {
      "METAL": "Metal drill bit",
      "CONCRETE": "Concrete drill bit",
      "COUNTER CENTER": "Counter center drill bit",
      "ANNULAR CUTTER": "Annular cutter drill bit",
      "MULTI-MATERIAL": "Multi-material drill bit",
      "TILE": "Tile drill bit",
      "WOOD": "Wood drill bit",
      "AUGER": "Auger drill bit",
      "SPADE": "Spade drill bit",
      "FORSTNER": "Forstner drill bit",
      "MORTICE": "Mortice drill bit",
      "COUNTERSINK": "Countersink drill bit",
      "COUNTERBORE": "Counterbore drill bit",
      "STEP": "Step drill bit",
      "HOLE SAW": "Hole saw drill bit",
      "CORE": "Core drill bit",
      "STRAIGHT-FLUTED": "Straight-fluted drill bit"
    },
    shank: {
      "SDS+": "SDS Plus",
      "WELDON": "Weldon",
      "STRAIGHT": "Straight (round)",
      "REDUCED": "Reduced shank",
      "1/2 REDUCED": "1/2 reduced shank",
      "TRI-FLATS": "Tri-flats shank",
      "HEX DIN3126.C": "Hex DIN 3126 C",
      "HEX DIN3126.E": "Hex DIN 3126 E",
      "DOUBLE R HEX": "Double R hex shank",
      "THREADED HEX": "Threaded hex shank",
      "MORSE TAPER": "Morse taper shank"
    }
  },

  /* Build SAP Short Text (max 40 chars, UPPERCASE, no commas, one space) */
  buildShortText: function (values) {
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ").toUpperCase();
    };

    const material = clean(values.material);
    const type = clean(values.type);
    const diameter = clean(values.diameter);
    const length = clean(values.length);
    const shank = clean(values.shank);

    const matPart = material || "?";
    const typePart = type || "?";
    const sizePart = (diameter || "?") + "X" + (length || "?");
    const shankPart = shank ? (" " + shank) : "";

    const fullText = [matPart, typePart, "DRILL BIT", sizePart + shankPart].filter(Boolean).join(" ");
    const cleaned = fullText.replace(/\s+/g, " ").trim();
    if (cleaned.length > 40) {
      return "OVER 40 - DECIDE";
    }
    return cleaned;
  },

  /* Build plain-word Long Text */
  buildLongText: function (values) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };

    const matCode = upper(values.material);
    const typeCode = upper(values.type);
    const diaVal = clean(values.diameter);
    const lenVal = clean(values.length);
    const shankCode = upper(values.shank);

    const hasAny = Boolean(matCode || typeCode || diaVal || lenVal || shankCode);
    if (!hasAny) {
      return "";
    }

    const typePhrase = (mod.meanings && mod.meanings.type && mod.meanings.type[typeCode])
      ? mod.meanings.type[typeCode]
      : "Drill bit";

    const parts = [];
    parts.push(typePhrase);

    const matMeaning = (mod.meanings && mod.meanings.material && mod.meanings.material[matCode])
      ? mod.meanings.material[matCode]
      : "";
    if (matMeaning) {
      parts.push("material " + matMeaning);
    }

    if (diaVal) {
      parts.push("diameter " + diaVal + " mm");
    }

    if (lenVal) {
      const isAnnular = typeCode === "ANNULAR CUTTER";
      const lenWord = isAnnular ? "depth of cut" : "length";
      parts.push(lenWord + " " + lenVal + " mm");
    }

    const shankMeaning = (mod.meanings && mod.meanings.shank && mod.meanings.shank[shankCode])
      ? mod.meanings.shank[shankCode]
      : "";
    if (shankMeaning) {
      parts.push("shank " + shankMeaning);
    }

    if (parts.length === 0) return "";
    return parts.join(", ") + ".";
  },

  /* Find which Required fields are still empty */
  getMissingRequired: function (values) {
    const missing = [];
    if (!String(values.type || "").trim()) missing.push("Type");
    if (!String(values.diameter || "").trim()) missing.push("Diameter");
    if (!String(values.length || "").trim()) missing.push("Length");
    return missing;
  },

  /* Build high-quality shaded 5-view technical drawing */
  buildDrawingSvg: function (values, shortNameText) {
    const mod = this;
    const clean = function (v) {
      return String(v || "").trim().replace(/\s+/g, " ");
    };
    const upper = function (v) {
      return clean(v).toUpperCase();
    };
    const esc = function (s) {
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    };
    const wrapLines = function (text, maxChars) {
      const str = clean(text);
      if (!str) return [];
      const words = str.split(" ");
      const lines = [];
      let current = "";
      words.forEach(function (w) {
        if (w.length > maxChars) {
          if (current) {
            lines.push(current);
            current = "";
          }
          for (let i = 0; i < w.length; i += maxChars) {
            lines.push(w.slice(i, i + maxChars));
          }
        } else if (!current) {
          current = w;
        } else if ((current + " " + w).length <= maxChars) {
          current += " " + w;
        } else {
          lines.push(current);
          current = w;
        }
      });
      if (current) lines.push(current);
      return lines;
    };

    const material = upper(values && values.material);
    const type = upper(values && values.type);
    const diameter = clean(values && values.diameter);
    const length = clean(values && values.length);
    const shank = upper(values && values.shank);

    const dNum = diameter ? Number(diameter) : NaN;
    const hasDia = !isNaN(dNum) && isFinite(dNum) && dNum > 0;
    const lNum = length ? Number(length) : NaN;
    const hasLen = !isNaN(lNum) && isFinite(lNum) && lNum > 0;

    mod._svgUid = (mod._svgUid || 0) + 1;
    const uid = "db" + mod._svgUid;
    function gid(name) {
      return uid + "_" + name;
    }

    const topText = clean(shortNameText);
    const topLines = topText ? wrapLines(topText, 36) : ["? ? DRILL BIT ?X?"];
    const topIsPlaceholder = !topText || topText === "? ? DRILL BIT ?X?";
    const topShift = Math.max(0, topLines.length - 1) * 15;

    const topSvg = topLines.map(function (line, i) {
      const y = 20 + i * 15;
      const color = topIsPlaceholder ? "#64748B" : "#10302A";
      return (
        '<text x="190" y="' + y + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + color + '">' +
          esc(line) +
        "</text>"
      );
    }).join("");

    const typeMap = {
      "METAL": 0,
      "CONCRETE": 1,
      "COUNTER CENTER": 2,
      "ANNULAR CUTTER": 3,
      "MULTI-MATERIAL": 4,
      "TILE": 5,
      "WOOD": 6,
      "AUGER": 7,
      "SPADE": 8,
      "FORSTNER": 9,
      "MORTICE": 10,
      "COUNTERSINK": 11,
      "COUNTERBORE": 12,
      "STEP": 13,
      "HOLE SAW": 14,
      "CORE": 15,
      "STRAIGHT-FLUTED": 16
    };
    const typeIdx = typeMap[type] !== undefined ? typeMap[type] : 0;

    const shankEnd = [100, 112, 138, 88, 100, 100, 100, 82, 82, 220, 134, 196, 174, 104, 104, 104, 100];
    const tipEnd = [332, 347, 209, 307, 340, 336, 334, 342, 338, 290, 316, 286, 314, 330, 338, 310, 332];
    const shadowCy = [74, 77, 77, 79, 75, 74, 74, 76, 74, 80, 80, 80, 78, 79, 81, 81, 74];

    const clamp = function (v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    };
    const ft = hasDia ? clamp(0.85 + dNum / 80, 0.85, 1.25) : 1;
    const span = tipEnd[typeIdx] - shankEnd[typeIdx];
    const fmax = Math.min(1.25, (360 - shankEnd[typeIdx]) / span);
    const fl = hasLen ? clamp(0.8 + lNum / 500, 0.8, fmax) : 1;
    const newTipEnd = shankEnd[typeIdx] + span * fl;

    const OL = "#4B5563", DK = "#3B4551";
    const STOPS = {
      steel: [[0, "#8E9AA8"], [22, "#F1F5F9"], [58, "#B4BFCB"], [100, "#5F6B79"]],
      steelL: [[0, "#A9B4C0"], [22, "#FFFFFF"], [55, "#D5DCE3"], [100, "#7D8896"]],
      carb: [[0, "#39424D"], [22, "#8794A2"], [55, "#4A5563"], [100, "#161B22"]]
    };

    function G(id, st, h) {
      var o = '<linearGradient id="' + gid(id) + '" x1="0%" y1="0%" x2="' + (h ? 100 : 0) + '%" y2="' + (h ? 0 : 100) + '%">';
      st.forEach(function (s) {
        o += '<stop offset="' + s[0] + '%" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>";
      });
      return o + "</linearGradient>";
    }

    function R(id, st, cx, cy) {
      var o = '<radialGradient id="' + gid(id) + '" cx="' + (cx || 35) + '%" cy="' + (cy || 30) + '%" r="80%">';
      st.forEach(function (s) {
        o += '<stop offset="' + s[0] + '%" stop-color="' + s[1] + '"/>';
      });
      return o + "</radialGradient>";
    }

    var BASE = "<defs>" +
      G("steel", STOPS.steel) +
      G("steelL", STOPS.steelL) +
      G("carb", STOPS.carb) +
      G("groove", [[0, "#252E38"], [40, "#55616F"], [100, "#A3AEBA"]]) +
      G("shade", [[0, "#000000", 0.3], [20, "#FFFFFF", 0.5], [48, "#FFFFFF", 0], [88, "#000000", 0.45], [100, "#FFFFFF", 0.25]]) +
      G("flat", [[0, "#8A96A4"], [28, "#F8FAFC"], [100, "#AEB9C5"]]) +
      G("aoL", [[0, "#000000", 0.38], [100, "#000000", 0]], 1) +
      G("aoR", [[0, "#000000", 0], [100, "#000000", 0.38]], 1) +
      G("gold", [[0, "#8A6A1F"], [40, "#F2D27A"], [100, "#9A7421"]]) +
      R("rsteel", [[0, "#F8FAFC"], [55, "#B4BFCB"], [100, "#6B7785"]]) +
      R("rsteelL", [[0, "#FFFFFF"], [55, "#D5DCE3"], [100, "#8793A0"]]) +
      R("rcarb", [[0, "#8794A2"], [55, "#4A5563"], [100, "#1C222A"]]) +
      R("cavity", [[0, "#0B0F14"], [60, "#252E38"], [100, "#4B5563"]], 60, 70) +
    "</defs>";

    function t(x, y, s, a, sz) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "start") + '" style="font-size:' + (sz || 11) + 'px;fill:#64748B">' + esc(s) + "</text>";
    }

    function th(x, y, s, a, sz) {
      return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "start") + '" style="font-size:' + (sz || 12) + 'px;font-weight:700;fill:#10302A">' + esc(s) + "</text>";
    }

    function eng(x, y, s, sz, maxW) {
      if (!s) return "";
      var isLong = s.length > 8;
      var fsz = isLong ? 6 : sz;
      var ls = isLong ? 0.35 : 0.7;
      var estW = s.length * (fsz * 0.72 + ls);
      var fitAttr = (maxW && estW > maxW) ? (' textLength="' + maxW + '" lengthAdjust="spacingAndGlyphs"') : "";
      var st = "font-size:" + fsz + "px;font-weight:700;letter-spacing:" + ls + "px;";
      return (
        '<text x="' + (x + 0.5) + '" y="' + (y + 0.7) + '"' + fitAttr + ' style="' + st + 'fill:#fff;opacity:.8">' + esc(s) + "</text>" +
        '<text x="' + x + '" y="' + y + '"' + fitAttr + ' style="' + st + 'fill:#3B4551;opacity:.9">' + esc(s) + "</text>"
      );
    }

    function cyl(x, y, w, h, g, rx) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="url(#' + gid(g) + ')" stroke="' + OL + '" stroke-width="1.3"/>';
    }

    function shade(x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + gid("shade") + ')"/>';
    }

    function hl(x1, x2, y, o) {
      return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="' + (o || 0.7) + '"/>';
    }

    function grind(x1, x2, y0, y1, n) {
      var o = "";
      for (var k = 1; k < n; k++) {
        var y = y0 + (y1 - y0) * k / n;
        o += '<line x1="' + x1 + '" y1="' + y.toFixed(1) + '" x2="' + x2 + '" y2="' + y.toFixed(1) + '" stroke="' + (k % 2 ? "#fff" : "#1E2733") + '" stroke-width="0.45" opacity="' + (k % 2 ? 0.22 : 0.12) + '"/>';
      }
      return o;
    }

    function ao(x, y, w, h, left) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + gid(left ? "aoL" : "aoR") + ')"/>';
    }

    function ring(x, y0, y1) {
      return '<line x1="' + x + '" y1="' + y0 + '" x2="' + x + '" y2="' + y1 + '" stroke="' + OL + '" stroke-width="1" opacity="0.7"/><line x1="' + (x + 1.4) + '" y1="' + y0 + '" x2="' + (x + 1.4) + '" y2="' + y1 + '" stroke="#fff" stroke-width="0.8" opacity="0.65"/>';
    }

    function chamf(x, y0, y1) {
      return '<line x1="' + x + '" y1="' + (y0 + 1.5) + '" x2="' + x + '" y2="' + (y1 - 1.5) + '" stroke="' + OL + '" stroke-width="0.9" opacity="0.65"/><line x1="' + (x + 1.3) + '" y1="' + (y0 + 1.5) + '" x2="' + (x + 1.3) + '" y2="' + (y1 - 1.5) + '" stroke="#fff" stroke-width="0.8" opacity="0.7"/>';
    }

    function slot(x, y, w, h, r) {
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="1"/>' +
        '<rect x="' + (x + 1) + '" y="' + (y + 0.8) + '" width="' + (w - 2) + '" height="1.4" rx="0.7" fill="#000" opacity="0.35"/>' +
        '<line x1="' + (x + r) + '" y1="' + (y + h + 0.8) + '" x2="' + (x + w - r) + '" y2="' + (y + h + 0.8) + '" stroke="#fff" stroke-width="0.9" opacity="0.75"/>'
      );
    }

    function flute(x, w, sk, y0, y1) {
      var d = "M" + x + "," + y1 + " C" + (x + sk * 0.35) + "," + y1 + " " + (x + sk * 0.65) + "," + y0 + " " + (x + sk) + "," + y0 + " L" + (x + sk + w) + "," + y0 + " C" + (x + sk * 0.65 + w) + "," + y0 + " " + (x + sk * 0.35 + w) + "," + y1 + " " + (x + w) + "," + y1 + " Z";
      var lead = "M" + x + "," + y1 + " C" + (x + sk * 0.35) + "," + y1 + " " + (x + sk * 0.65) + "," + y0 + " " + (x + sk) + "," + y0;
      var trail = "M" + (x + w) + "," + y1 + " C" + (x + sk * 0.35 + w) + "," + y1 + " " + (x + sk * 0.65 + w) + "," + y0 + " " + (x + sk + w) + "," + y0;
      var inner = "M" + (x + w * 0.62) + "," + y1 + " C" + (x + sk * 0.35 + w * 0.62) + "," + y1 + " " + (x + sk * 0.65 + w * 0.62) + "," + y0 + " " + (x + sk + w * 0.62) + "," + y0;
      return (
        '<path d="' + d + '" fill="url(#' + gid("groove") + ')"/>' +
        '<path d="' + lead + '" fill="none" stroke="#fff" stroke-width="1.3" opacity="0.85"/>' +
        '<path d="' + trail + '" fill="none" stroke="#1B232C" stroke-width="1" opacity="0.85"/>' +
        '<path d="' + inner + '" fill="none" stroke="#DCE4EC" stroke-width="0.8" opacity="0.4"/>'
      );
    }

    function flutes(x0, x1, y0, y1, step, w, sk, back) {
      var o = "";
      for (var x = x0; x < x1; x += step) {
        if (back) {
          var bx = x + step / 2;
          o += '<path d="M' + bx + "," + y1 + " C" + (bx + sk * 0.35) + "," + y1 + " " + (bx + sk * 0.65) + "," + y0 + " " + (bx + sk) + "," + y0 + '" fill="none" stroke="#3B4551" stroke-width="' + (w * 0.35) + '" opacity="0.28"/>';
        }
        o += flute(x, w, sk, y0, y1);
      }
      return o;
    }

    const diaText = hasDia ? ("Ø" + diameter) : "";
    const shankEng = [material, diaText].filter(Boolean).join(" ");

    /* side(i): i = 0 METAL, 1 CONCRETE, 2 COUNTER CENTER, 3 ANNULAR CUTTER. Centre line y=70. */
    function side(i) {
      var shankSvg = "";
      var cutSvg = '<clipPath id="' + gid("cl") + '">';
      if (i == 0) cutSvg += '<rect x="100" y="53" width="220" height="34"/>';
      if (i == 1) cutSvg += '<rect x="112" y="53" width="188" height="34"/>';
      if (i == 2) cutSvg += '<rect x="161" y="62" width="40" height="16"/>';
      if (i == 3) cutSvg += '<rect x="88" y="48" width="204" height="44"/>';
      if (i == 4) cutSvg += '<rect x="100" y="53" width="208" height="34"/>';
      if (i == 5) cutSvg += '<rect x="100" y="53" width="194" height="34"/>';
      if (i == 6) cutSvg += '<rect x="100" y="53" width="214" height="34"/>';
      if (i == 7) cutSvg += '<rect x="82" y="52" width="226" height="36"/>';
      if (i == 8) cutSvg += '<rect x="82" y="48" width="232" height="44"/>';
      if (i == 9) cutSvg += '<rect x="220" y="46" width="70" height="48"/>';
      if (i == 10) cutSvg += '<rect x="134" y="48" width="182" height="44"/>';
      if (i == 11) cutSvg += '<rect x="196" y="42" width="90" height="56"/>';
      if (i == 12) cutSvg += '<rect x="174" y="48" width="140" height="44"/>';
      if (i == 13) cutSvg += '<rect x="104" y="42" width="226" height="56"/>';
      if (i == 14) cutSvg += '<rect x="104" y="40" width="234" height="60"/>';
      if (i == 15) cutSvg += '<rect x="104" y="42" width="206" height="56"/>';
      if (i == 16) cutSvg += '<rect x="100" y="53" width="220" height="34"/>';
      cutSvg += "</clipPath>";

      if (i == 0) {
        var engX0 = shankEng.length > 8 ? 28 : 36;
        shankSvg += cyl(20, 53, 76, 34, "steelL", 4) + grind(22, 94, 53, 87, 9) + shade(20, 53, 76, 34) + hl(28, 92, 60) + chamf(25, 53, 87) + ring(86, 55, 85) + eng(engX0, 74, shankEng, 7.5, 56);
        shankSvg += '<polygon points="96,53 100,55 100,85 96,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + ao(96, 53, 4, 34, 0);
        cutSvg += cyl(100, 53, 220, 34, "steel", 0) + grind(100, 320, 53, 87, 10) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(80, 330, 53, 87, 26, 11, 24, 1) + "</g>" + ao(100, 53, 12, 34, 1) + shade(100, 53, 220, 34) + hl(104, 316, 59);
        cutSvg += '<polygon points="320,53 332,70 320,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="320,53 332,70 322,62" fill="#000" opacity="0.2"/><polygon points="320,87 332,70 322,78" fill="#fff" opacity="0.28"/><line x1="332" y1="70" x2="322" y2="56" stroke="#1B232C" stroke-width="0.9"/><line x1="332" y1="70" x2="322" y2="84" stroke="#1B232C" stroke-width="0.9"/>';
      }
      if (i == 1) {
        shankSvg += cyl(20, 56, 85, 28, "steelL", 4) + grind(22, 103, 56, 84, 7) + slot(32, 56.5, 34, 6, 2) + slot(32, 77.5, 34, 6, 2) + slot(72, 66, 30, 8, 4) + shade(20, 56, 85, 28) + hl(68, 100, 60) + chamf(25, 56, 84) + (shank === "SDS+" ? eng(36, 73.2, "SDS+", 6.5, 34) : "");
        shankSvg += cyl(105, 51, 7, 38, "steel", 1.5) + shade(105, 51, 7, 38) + ring(109, 52, 88);
        cutSvg += cyl(112, 53, 188, 34, "steel", 0) + grind(112, 300, 53, 87, 10) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(86, 300, 53, 87, 46, 24, 26, 1) + "</g>" + ao(112, 53, 14, 34, 1) + ao(286, 53, 14, 34, 0) + shade(112, 53, 188, 34) + hl(116, 296, 59) + eng(120, 73, diaText, 6.5, 165);
        cutSvg += cyl(300, 50, 32, 40, "carb", 2) + '<rect x="300" y="50" width="2.6" height="40" fill="url(#' + gid("gold") + ')"/><polygon points="302.6,50 332,50 329,53 305,53" fill="#B9C5D1" opacity="0.55"/><polygon points="302.6,90 332,90 329,87 305,87" fill="#000" opacity="0.4"/>' + shade(300, 50, 32, 40) + hl(306, 328, 56.5);
        cutSvg += '<polygon points="332,50 347,70 332,90" fill="url(#' + gid("carb") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="332,50 347,70 332,70" fill="#fff" opacity="0.3"/><polygon points="332,70 347,70 332,90" fill="#000" opacity="0.35"/><line x1="332" y1="70" x2="347" y2="70" stroke="#fff" stroke-width="0.9" opacity="0.6"/><line x1="332" y1="50" x2="347" y2="70" stroke="#E2E8F0" stroke-width="0.9" opacity="0.8"/>';
      }
      if (i == 2) {
        var engX2 = shankEng.length > 8 ? 29 : 34;
        shankSvg += cyl(20, 50, 118, 40, "steelL", 4) + grind(22, 136, 50, 90, 11) + shade(20, 50, 118, 40) + hl(28, 134, 56.5) + chamf(25, 50, 90) + ring(124, 52, 88) + eng(engX2, 74, shankEng, 8, 92);
        cutSvg += '<polygon points="138,50 161,62 161,78 138,90" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/>';
        cutSvg += '<clipPath id="' + gid("cone") + '"><polygon points="138,50 161,62 161,78 138,90"/></clipPath><g clip-path="url(#' + gid("cone") + ')">';
        for (var k = 0; k < 5; k++) {
          var cx = 142 + k * 4.6;
          cutSvg += '<line x1="' + cx + '" y1="45" x2="' + cx + '" y2="95" stroke="' + OL + '" stroke-width="0.6" opacity="0.45"/><line x1="' + (cx + 1.2) + '" y1="45" x2="' + (cx + 1.2) + '" y2="95" stroke="#fff" stroke-width="0.5" opacity="0.5"/>';
        }
        cutSvg += '<path d="M138,90 C146,88 152,76 161,72 L161,78 Z" fill="#1B232C" opacity="0.55"/><path d="M138,50 C146,52 152,64 161,68 L161,62 Z" fill="#1B232C" opacity="0.4"/></g>';
        cutSvg += '<polygon points="138,50 161,62 161,70 138,70" fill="#fff" opacity="0.25"/><polygon points="138,70 161,70 161,78 138,90" fill="#000" opacity="0.2"/>' + ao(138, 50, 8, 40, 1);
        cutSvg += cyl(161, 62, 40, 16, "steel", 0) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(148, 205, 62, 78, 13, 5, 9, 0) + "</g>" + shade(161, 62, 40, 16) + hl(163, 199, 65.5);
        cutSvg += '<polygon points="201,62 209,70 201,78" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/><line x1="209" y1="70" x2="203" y2="64" stroke="#1B232C" stroke-width="0.8"/><line x1="209" y1="70" x2="203" y2="76" stroke="#1B232C" stroke-width="0.8"/>';
      }
      if (i == 3) {
        shankSvg += cyl(20, 56, 68, 28, "steelL", 4) + grind(22, 86, 56, 84, 7) + shade(20, 56, 68, 28) + chamf(25, 56, 84) + hl(28, 84, 60.5, 0.5);
        shankSvg += '<rect x="34" y="60.5" width="46" height="19" rx="3" fill="url(#' + gid("flat") + ')" stroke="' + OL + '" stroke-width="1.1"/><rect x="34" y="60.5" width="46" height="3" rx="1.5" fill="#000" opacity="0.25"/><line x1="36" y1="78" x2="78" y2="78" stroke="#fff" stroke-width="1" opacity="0.7"/><line x1="36" y1="66" x2="78" y2="66" stroke="#fff" stroke-width="0.6" opacity="0.5"/>' + ao(34, 60.5, 5, 19, 1) + ao(75, 60.5, 5, 19, 0);
        cutSvg += cyl(88, 48, 204, 44, "steel", 0) + grind(88, 292, 48, 92, 12) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(104, 296, 48, 92, 40, 17, 26, 1) + "</g>" + ao(88, 48, 10, 44, 1) + shade(88, 48, 204, 44) + hl(92, 288, 54.5) + eng(94, 73, material, 6.5, 186) + eng(94, 82, diaText, 6.5, 186);
        cutSvg += '<line x1="88" y1="48" x2="88" y2="92" stroke="' + OL + '" stroke-width="1.6"/>' + ring(100, 49, 91);
        /* cutting rim: flat end ring, then a saw-tooth edge (tooth tips at x=307 and x=304, alternating) */
        cutSvg += '<rect x="288" y="48" width="8" height="44" fill="url(#' + gid("steel") + ')"/><rect x="288" y="48" width="8" height="44" fill="url(#' + gid("shade") + ')"/><line x1="288" y1="48" x2="288" y2="92" stroke="' + OL + '" stroke-width="0.8" opacity="0.7"/>';
        var d = "M296,48", ys = [48, 59, 70, 81], tx = [307, 304, 307, 304];
        for (var j = 0; j < 4; j++) {
          var y0 = ys[j];
          d += " L" + tx[j] + "," + y0 + " L" + tx[j] + "," + (y0 + 3.5) + " L298," + (y0 + 8) + " L298," + (y0 + 11);
        }
        d += " L296,92 Z";
        cutSvg += '<path d="' + d + '" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/><path d="' + d + '" fill="url(#' + gid("shade") + ')"/>';
        for (var j = 0; j < 4; j++) {
          var y0 = ys[j];
          cutSvg += '<line x1="' + tx[j] + '" y1="' + (y0 + 0.6) + '" x2="' + tx[j] + '" y2="' + (y0 + 3) + '" stroke="#fff" stroke-width="1.5" opacity="0.95"/><line x1="' + tx[j] + '" y1="' + y0 + '" x2="296" y2="' + y0 + '" stroke="#fff" stroke-width="0.9" opacity="0.8"/><polygon points="298,' + (y0 + 8) + " " + tx[j] + "," + (y0 + 3.5) + " " + tx[j] + "," + (y0 + 11) + " 298," + (y0 + 11) + '" fill="#0F141A" opacity="0.5"/>';
        }
      }
      if (i == 4) {
        var engX4 = shankEng.length > 8 ? 28 : 36;
        shankSvg += cyl(20, 53, 76, 34, "steelL", 4) + grind(22, 94, 53, 87, 9) + shade(20, 53, 76, 34) + hl(28, 92, 60) + chamf(25, 53, 87) + ring(86, 55, 85) + eng(engX4, 74, shankEng, 7.5, 56);
        shankSvg += '<polygon points="96,53 100,55 100,85 96,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + ao(96, 53, 4, 34, 0);
        cutSvg += cyl(100, 53, 208, 34, "steel", 0) + grind(100, 308, 53, 87, 10) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(80, 316, 53, 87, 28, 12, 24, 1) + "</g>" + ao(100, 53, 12, 34, 1) + ao(296, 53, 12, 34, 0) + shade(100, 53, 208, 34) + hl(104, 304, 59);
        /* braze line + carbide chisel tip */
        cutSvg += '<rect x="308" y="52" width="3" height="36" fill="url(#' + gid("gold") + ')"/>';
        cutSvg += '<rect x="311" y="52" width="13" height="36" rx="1" fill="url(#' + gid("carb") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + shade(311, 52, 13, 36) + hl(313, 323, 57.5);
        cutSvg += '<polygon points="324,52 340,70 324,88" fill="url(#' + gid("carb") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="324,52 340,70 324,70" fill="#fff" opacity="0.28"/><polygon points="324,70 340,70 324,88" fill="#000" opacity="0.34"/><line x1="324" y1="70" x2="340" y2="70" stroke="#fff" stroke-width="0.9" opacity="0.65"/>';
      }
      if (i == 5) {
        var engX5 = shankEng.length > 8 ? 28 : 36;
        shankSvg += cyl(20, 53, 76, 34, "steelL", 4) + grind(22, 94, 53, 87, 9) + shade(20, 53, 76, 34) + hl(28, 92, 60) + chamf(25, 53, 87) + ring(86, 55, 85) + eng(engX5, 74, shankEng, 7.5, 56);
        shankSvg += '<polygon points="96,53 100,55 100,85 96,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + ao(96, 53, 4, 34, 0);
        /* plain straight unfluted body */
        cutSvg += cyl(100, 53, 194, 34, "steel", 0) + grind(100, 294, 53, 87, 10) + ao(100, 53, 12, 34, 1) + ao(282, 53, 12, 34, 0) + shade(100, 53, 194, 34) + hl(104, 290, 59) + eng(120, 73, diaText, 6.5, 155);
        /* braze joint + wide spear-shaped carbide tip */
        cutSvg += '<rect x="294" y="52.5" width="3" height="35" fill="url(#' + gid("gold") + ')"/>';
        cutSvg += '<polygon points="297,56 308,46 336,70 308,94 297,84" fill="url(#' + gid("carb") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="297,56 308,46 336,70 297,70" fill="#fff" opacity="0.28"/>';
        cutSvg += '<polygon points="297,70 336,70 308,94 297,84" fill="#000" opacity="0.34"/>';
        cutSvg += '<line x1="297" y1="70" x2="336" y2="70" stroke="#E2E8F0" stroke-width="0.95" opacity="0.7"/>';
        cutSvg += '<line x1="308" y1="46" x2="336" y2="70" stroke="#fff" stroke-width="0.9" opacity="0.75"/>';
      }
      if (i == 6) {
        var engX6 = shankEng.length > 8 ? 28 : 36;
        shankSvg += cyl(20, 53, 76, 34, "steelL", 4) + grind(22, 94, 53, 87, 9) + shade(20, 53, 76, 34) + hl(28, 92, 60) + chamf(25, 53, 87) + ring(86, 55, 85) + eng(engX6, 74, shankEng, 7.5, 56);
        shankSvg += '<polygon points="96,53 100,55 100,85 96,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + ao(96, 53, 4, 34, 0);
        cutSvg += cyl(100, 53, 214, 34, "steel", 0) + grind(100, 314, 53, 87, 10) + '<g clip-path="url(#' + gid("cl") + ')">' + flutes(80, 322, 53, 87, 26, 11, 24, 1) + "</g>" + ao(100, 53, 12, 34, 1) + shade(100, 53, 214, 34) + hl(104, 310, 59);
        /* brad point: flat shoulder, 2 outer side spurs, small sharp centre point */
        cutSvg += '<line x1="314" y1="53" x2="314" y2="87" stroke="' + OL + '" stroke-width="1.3"/>';
        cutSvg += '<polygon points="314,53 326,53 314,61" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="314,87 326,87 314,79" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/>';
        cutSvg += '<line x1="314.8" y1="53.8" x2="325" y2="53.8" stroke="#fff" stroke-width="0.9" opacity="0.85"/>';
        cutSvg += '<polygon points="314,66 334,70 314,74" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="314,66 334,70 314,70" fill="#fff" opacity="0.28"/>';
        cutSvg += '<polygon points="314,70 334,70 314,74" fill="#000" opacity="0.28"/>';
      }
      if (i == 7) {
        /* AUGER: round shank, thin core with wide spiral flight, threaded screw tip */
        shankSvg += cyl(20, 60, 58, 20, "steelL", 3) + shade(20, 60, 58, 20) + hl(25, 75, 64) + chamf(24, 60, 80) + eng(28, 72.5, diaText, 6.2, 46);
        shankSvg += '<polygon points="78,60 82,63 82,77 78,80" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1"/>';
        /* thin central core */
        cutSvg += cyl(82, 64, 226, 12, "groove", 0) + shade(82, 64, 226, 12);
        /* wide spiral auger flights wrapping across the core */
        cutSvg += '<g clip-path="url(#' + gid("cl") + ')">';
        for (var fx = 76; fx < 312; fx += 28) {
          cutSvg += '<polygon points="' + fx + ',87 ' + (fx + 10) + ',87 ' + (fx + 22) + ',53 ' + (fx + 12) + ',53" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1" stroke-linejoin="round"/>';
          cutSvg += '<line x1="' + (fx + 12) + '" y1="54" x2="' + (fx + 2) + '" y2="86" stroke="#fff" stroke-width="1.2" opacity="0.78"/>';
          cutSvg += '<polygon points="' + (fx + 12) + ',53 ' + (fx + 22) + ',53 ' + (fx + 20) + ',59 ' + (fx + 10) + ',59" fill="#000" opacity="0.16"/>';
        }
        cutSvg += '</g>';
        cutSvg += '<line x1="82" y1="53" x2="308" y2="53" stroke="' + OL + '" stroke-width="0.9" stroke-dasharray="10 18"/>';
        cutSvg += '<line x1="82" y1="87" x2="308" y2="87" stroke="' + OL + '" stroke-width="0.9" stroke-dasharray="10 18"/>';
        /* cutting head shoulder + tapered threaded screw tip */
        cutSvg += '<rect x="306" y="52" width="6" height="36" rx="1" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + shade(306, 52, 6, 36);
        cutSvg += '<polygon points="312,64 342,70 312,76" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        for (var tx7 = 315; tx7 <= 337; tx7 += 4) {
          var tFrac = (tx7 - 312) / 30;
          var hh = Math.max(1.5, 6.2 * (1 - tFrac));
          cutSvg += '<line x1="' + tx7 + '" y1="' + (70 - hh).toFixed(1) + '" x2="' + (tx7 + 2) + '" y2="' + (70 + hh).toFixed(1) + '" stroke="' + DK + '" stroke-width="1"/>';
        }
      }
      if (i == 8) {
        /* SPADE: hex end, thin plain shaft, flat paddle blade with 2 spurs & centre spike */
        shankSvg += '<rect x="20" y="61" width="62" height="18" rx="1.5" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.2"/>';
        shankSvg += '<line x1="20" y1="66" x2="82" y2="66" stroke="' + OL + '" stroke-width="0.9"/>';
        shankSvg += '<line x1="20" y1="74" x2="82" y2="74" stroke="' + OL + '" stroke-width="0.9"/>';
        shankSvg += '<rect x="36" y="60.5" width="7" height="19" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="0.9"/>';
        shankSvg += hl(45, 79, 63.5, 0.75) + shade(20, 61, 62, 18);
        /* thin round shaft */
        cutSvg += cyl(82, 64.5, 174, 11, "steel", 0) + shade(82, 64.5, 174, 11) + hl(86, 250, 67) + eng(120, 72.5, [material, diaText].filter(Boolean).join(" "), 6.2, 120);
        /* flat wide spade blade with angled shoulders, 2 sharp outer spurs, and centre spike */
        var bPath = "M252,64.5 L268,48 L314,48 L325,50 L314,55 L314,66 L338,70 L314,74 L314,85 L325,90 L314,92 L268,92 L252,75.5 Z";
        cutSvg += '<path d="' + bPath + '" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="268,48 314,48 314,58 268,62" fill="#fff" opacity="0.32"/>';
        cutSvg += '<polygon points="268,92 314,92 314,82 268,78" fill="#000" opacity="0.22"/>';
        cutSvg += '<line x1="252" y1="70" x2="338" y2="70" stroke="' + OL + '" stroke-width="0.85" opacity="0.65"/>';
        cutSvg += '<line x1="268" y1="48" x2="314" y2="48" stroke="#fff" stroke-width="1.2" opacity="0.85"/>';
        cutSvg += eng(272, 72.5, diaText, 6.2, 38);
      }
      if (i == 9) {
        /* FORSTNER: plain round shaft, beveled shoulder, wide round rim with flat bottom & centre point */
        shankSvg += cyl(20, 62, 200, 16, "steelL", 3) + grind(22, 218, 62, 78, 5) + shade(20, 62, 200, 16) + hl(28, 214, 65.5) + chamf(25, 62, 78) + eng(42, 72.5, shankEng, 6.8, 130);
        /* beveled collar expanding to wide round Forstner head */
        cutSvg += '<polygon points="220,62 232,46 232,94 220,78" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        cutSvg += cyl(232, 46, 44, 48, "steel", 0) + grind(232, 276, 46, 94, 12) + ao(232, 46, 8, 48, 1) + shade(232, 46, 44, 48) + hl(236, 272, 52.5);
        /* outer rim edge & flat recessed bottom indication */
        cutSvg += '<rect x="272" y="46" width="5" height="48" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.1"/>';
        cutSvg += '<line x1="272" y1="53" x2="277" y2="53" stroke="' + DK + '" stroke-width="0.9" opacity="0.7"/>';
        cutSvg += '<line x1="272" y1="87" x2="277" y2="87" stroke="' + DK + '" stroke-width="0.9" opacity="0.7"/>';
        /* sharp centre point */
        cutSvg += '<polygon points="277,66 290,70 277,74" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="277,66 290,70 277,70" fill="#fff" opacity="0.3"/>';
        cutSvg += '<polygon points="277,70 290,70 277,74" fill="#000" opacity="0.28"/>';
      }
      if (i == 10) {
        /* MORTICE: round shaft, square hollow chisel with chip slot showing auger inside, sharp corner teeth */
        shankSvg += cyl(20, 60, 106, 20, "steelL", 3) + grind(22, 124, 60, 80, 6) + shade(20, 60, 106, 20) + hl(28, 122, 64) + chamf(25, 60, 80) + eng(38, 72.5, shankEng, 6.4, 74);
        shankSvg += '<polygon points="126,60 134,50 134,90 126,80" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        /* square hollow chisel outer body */
        cutSvg += '<rect x="134" y="50" width="164" height="40" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3"/>';
        cutSvg += '<line x1="134" y1="59" x2="298" y2="59" stroke="' + OL + '" stroke-width="0.9" opacity="0.55"/>';
        cutSvg += '<line x1="134" y1="81" x2="298" y2="81" stroke="' + OL + '" stroke-width="0.9" opacity="0.55"/>';
        cutSvg += hl(138, 294, 53.5, 0.72) + '<rect x="134" y="81" width="164" height="9" fill="#000" opacity="0.16"/>';
        /* chip window showing spiral auger running inside */
        cutSvg += '<rect x="158" y="61" width="102" height="18" rx="4" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1.1"/>';
        cutSvg += '<clipPath id="' + gid("mw") + '"><rect x="158" y="61" width="102" height="18" rx="4"/></clipPath>';
        cutSvg += '<g clip-path="url(#' + gid("mw") + ')">' + flutes(148, 268, 61, 79, 20, 9, 14, 0) + '</g>';
        /* scalloped corner teeth at front + auger point peeking out */
        cutSvg += '<path d="M298,50 L306,50 Q300,70 306,90 L298,90 Z" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="301,64 316,70 301,76" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/>';
      }
      if (i == 11) {
        /* COUNTERSINK: straight round shank + wide multi-flute cone head */
        shankSvg += cyl(20, 61, 176, 18, "steelL", 3) + grind(22, 194, 61, 79, 6) + shade(20, 61, 176, 18) + hl(28, 190, 65) + chamf(25, 61, 79) + eng(42, 72.5, shankEng, 6.8, 120);
        cutSvg += '<polygon points="196,61 280,44 286,44 286,96 280,96 196,79" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/>';
        cutSvg += '<clipPath id="' + gid("csk") + '"><polygon points="196,61 280,44 286,44 286,96 280,96 196,79"/></clipPath>';
        cutSvg += '<g clip-path="url(#' + gid("csk") + ')">';
        cutSvg += '<polygon points="196,61 286,44 286,70 196,70" fill="#fff" opacity="0.22"/>';
        cutSvg += '<polygon points="196,70 286,70 286,96 196,79" fill="#000" opacity="0.22"/>';
        cutSvg += '<line x1="204" y1="64" x2="282" y2="52" stroke="' + DK + '" stroke-width="3.2" opacity="0.72"/>';
        cutSvg += '<line x1="204" y1="70" x2="282" y2="70" stroke="' + DK + '" stroke-width="3.2" opacity="0.65"/>';
        cutSvg += '<line x1="204" y1="76" x2="282" y2="88" stroke="' + DK + '" stroke-width="3.2" opacity="0.72"/>';
        cutSvg += '</g>';
        cutSvg += '<line x1="280" y1="44" x2="280" y2="96" stroke="' + OL + '" stroke-width="1" opacity="0.7"/>';
      }
      if (i == 12) {
        /* COUNTERBORE: straight round shank + flat-faced cylinder cutter head + small pilot pin in front */
        shankSvg += cyl(20, 59, 154, 22, "steelL", 3) + grind(22, 172, 59, 81, 7) + shade(20, 59, 154, 22) + hl(28, 168, 63.5) + chamf(25, 59, 81) + eng(38, 72.5, shankEng, 6.8, 110);
        /* wide flat cylinder head with straight cutting flutes */
        cutSvg += cyl(174, 48, 100, 44, "steel", 0) + grind(174, 274, 48, 92, 11) + ao(174, 48, 8, 44, 1) + shade(174, 48, 100, 44);
        cutSvg += '<rect x="178" y="54" width="94" height="7" rx="1.5" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="0.9"/>';
        cutSvg += '<rect x="178" y="79" width="94" height="7" rx="1.5" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="0.9"/>';
        cutSvg += hl(178, 270, 51) + '<line x1="274" y1="48" x2="274" y2="92" stroke="' + OL + '" stroke-width="1.6"/>';
        /* small straight pilot pin projecting from the flat face */
        cutSvg += cyl(274, 64, 37, 12, "steelL", 0) + shade(274, 64, 37, 12) + hl(276, 309, 66.5);
        cutSvg += '<polygon points="311,64 314,66.5 314,73.5 311,76" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.1"/>';
      }
      if (i == 13) {
        /* STEP: straight shank + 6-step cone with 2 straight cutting flutes */
        shankSvg += cyl(20, 60, 84, 20, "steelL", 3) + grind(22, 102, 60, 80, 6) + shade(20, 60, 84, 20) + hl(28, 100, 64) + chamf(25, 60, 80) + eng(32, 72.5, shankEng, 6.2, 62);
        var stHs = [52, 44, 36, 28, 20, 12], stW = 35;
        for (var si13 = 0; si13 < 6; si13++) {
          var sx13 = 104 + si13 * stW;
          var hh13 = stHs[si13];
          var sy13 = 70 - hh13 / 2;
          cutSvg += cyl(sx13, sy13, stW, hh13, "steel", 0) + shade(sx13, sy13, stW, hh13) + hl(sx13 + 3, sx13 + stW - 3, sy13 + 3.2, 0.72);
          if (si13 < 5) {
            var nh13 = stHs[si13 + 1];
            cutSvg += '<polygon points="' + (sx13 + stW) + "," + sy13 + " " + (sx13 + stW + 3) + "," + (70 - nh13 / 2) + " " + (sx13 + stW + 3) + "," + (70 + nh13 / 2) + " " + (sx13 + stW) + "," + (70 + hh13 / 2) + '" fill="' + DK + '" opacity="0.28"/>';
          }
        }
        /* straight longitudinal chip flute groove across the 6 steps */
        cutSvg += '<polygon points="104,66 314,68 314,72 104,74" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="0.9"/>';
        cutSvg += '<polygon points="314,64 330,70 314,76" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        cutSvg += '<polygon points="314,64 330,70 314,70" fill="#fff" opacity="0.25"/>';
      }
      if (i == 14) {
        /* HOLE SAW: arbor at back + hollow cup with chip slots & saw teeth + centre pilot drill */
        shankSvg += cyl(20, 62, 62, 16, "steelL", 3) + shade(20, 62, 62, 16) + hl(25, 79, 65.5) + chamf(24, 62, 78);
        /* hex arbor collar / flange nut */
        shankSvg += '<rect x="82" y="54" width="22" height="32" rx="2" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2"/>' + shade(82, 54, 22, 32);
        shankSvg += '<line x1="82" y1="62" x2="104" y2="62" stroke="' + OL + '" stroke-width="0.9"/><line x1="82" y1="78" x2="104" y2="78" stroke="' + OL + '" stroke-width="0.9"/>';
        /* hollow cup body */
        cutSvg += cyl(104, 42, 158, 56, "steel", 0) + grind(104, 262, 42, 98, 13) + ao(104, 42, 10, 56, 1) + shade(104, 42, 158, 56) + hl(108, 258, 49.5);
        cutSvg += eng(118, 72.5, [material, diaText].filter(Boolean).join(" "), 7, 108);
        /* angled chip-evacuation slots in cup wall */
        cutSvg += '<polygon points="154,52 170,52 184,66 168,66" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/>';
        cutSvg += '<polygon points="154,88 170,88 184,74 168,74" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/>';
        /* saw teeth on front rim */
        var hsD = "M262,42";
        var hsYs = [42, 51, 60, 69, 78, 87];
        for (var j14 = 0; j14 < hsYs.length; j14++) {
          var hy = hsYs[j14];
          var htx = j14 % 2 === 0 ? 275 : 272;
          hsD += " L" + htx + "," + hy + " L" + htx + "," + (hy + 2.8) + " L264," + (hy + 7.2) + " L264," + (hy + 9.2);
        }
        hsD += " L262,98 Z";
        cutSvg += '<path d="' + hsD + '" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/>';
        /* centre pilot drill projecting past teeth */
        cutSvg += cyl(262, 65.5, 62, 9, "carb", 0) + shade(262, 65.5, 62, 9) + hl(265, 320, 67.5);
        for (var pf = 270; pf < 318; pf += 12) {
          cutSvg += '<line x1="' + pf + '" y1="74.5" x2="' + (pf + 7) + '" y2="65.5" stroke="#E2E8F0" stroke-width="0.9" opacity="0.55"/>';
        }
        cutSvg += '<polygon points="324,65.5 338,70 324,74.5" fill="url(#' + gid("carb") + ')" stroke="' + OL + '" stroke-width="1.1" stroke-linejoin="round"/>';
      }
      if (i == 15) {
        /* CORE: straight shank + smooth toothless cup + diamond grit dots at front rim */
        shankSvg += cyl(20, 60, 68, 20, "steelL", 3) + grind(22, 86, 60, 80, 6) + shade(20, 60, 68, 20) + hl(26, 84, 64) + chamf(24, 60, 80) + eng(30, 72.5, diaText, 6.2, 50);
        shankSvg += '<polygon points="88,60 104,44 104,96 88,80" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
        /* smooth toothless hollow barrel cup */
        cutSvg += cyl(104, 44, 174, 52, "steel", 0) + grind(104, 278, 44, 96, 12) + ao(104, 44, 10, 52, 1) + shade(104, 44, 174, 52) + hl(108, 274, 51.5);
        cutSvg += eng(122, 72.5, [material, diaText].filter(Boolean).join(" "), 7, 132);
        /* smooth diamond-grit coating band (no teeth) */
        cutSvg += '<rect x="278" y="43.5" width="32" height="53" fill="url(#' + gid("steelL") + ')" stroke="' + OL + '" stroke-width="1.3"/>' + shade(278, 43.5, 32, 53);
        cutSvg += '<line x1="278" y1="43.5" x2="278" y2="96.5" stroke="' + OL + '" stroke-width="1"/>';
        for (var dx15 = 283; dx15 <= 305; dx15 += 7) {
          for (var dy15 = 49; dy15 <= 91; dy15 += 7) {
            var ox15 = ((Math.round((dy15 - 49) / 7) % 2) * 3.2);
            cutSvg += '<circle cx="' + (dx15 + ox15).toFixed(1) + '" cy="' + dy15 + '" r="1.35" fill="' + DK + '" opacity="0.72"/>';
            cutSvg += '<circle cx="' + (dx15 + ox15 - 0.5).toFixed(1) + '" cy="' + (dy15 - 0.5).toFixed(1) + '" r="0.55" fill="#fff" opacity="0.9"/>';
          }
        }
      }
      if (i == 16) {
        /* STRAIGHT-FLUTED: like METAL but straight flutes, no twist */
        var engX16 = shankEng.length > 8 ? 28 : 36;
        shankSvg += cyl(20, 53, 76, 34, "steelL", 4) + grind(22, 94, 53, 87, 9) + shade(20, 53, 76, 34) + hl(28, 92, 60) + chamf(25, 53, 87) + ring(86, 55, 85) + eng(engX16, 74, shankEng, 7.5, 56);
        shankSvg += '<polygon points="96,53 100,55 100,85 96,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.1"/>' + ao(96, 53, 4, 34, 0);
        cutSvg += cyl(100, 53, 220, 34, "steel", 0) + grind(100, 320, 53, 87, 10) + ao(100, 53, 12, 34, 1) + shade(100, 53, 220, 34);
        /* straight horizontal flutes (zero twist) */
        cutSvg += '<rect x="104" y="58" width="216" height="8" rx="4" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="0.9"/>';
        cutSvg += '<rect x="104" y="74" width="216" height="8" rx="4" fill="url(#' + gid("groove") + ')" stroke="' + OL + '" stroke-width="0.9"/>';
        cutSvg += hl(104, 316, 55.8, 0.8) + hl(104, 316, 71.5, 0.55);
        cutSvg += '<polygon points="320,53 332,70 320,87" fill="url(#' + gid("steel") + ')" stroke="' + OL + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="320,53 332,70 322,62" fill="#000" opacity="0.2"/><polygon points="320,87 332,70 322,78" fill="#fff" opacity="0.28"/><line x1="332" y1="70" x2="322" y2="56" stroke="#1B232C" stroke-width="0.9"/><line x1="332" y1="70" x2="322" y2="84" stroke="#1B232C" stroke-width="0.9"/>';
      }

      var sx = shankEnd[i];
      var combined = shankSvg + '<g transform="translate(' + sx + ',0) scale(' + fl.toFixed(4) + ',1) translate(' + (-sx) + ',0)">' + cutSvg + "</g>";
      return '<g transform="translate(0,70) scale(1,' + ft.toFixed(4) + ') translate(0,-70)">' + combined + "</g>";
    }

    function hexPoly(r) {
      var pts = [];
      for (var k = 0; k < 6; k++) {
        var ang = (Math.PI / 3) * k;
        pts.push((r * Math.cos(ang)).toFixed(2) + "," + (r * Math.sin(ang)).toFixed(2));
      }
      return pts.join(" ");
    }

    function shankFeat(i) {
      if (shank === "STRAIGHT") {
        return '<circle r="20" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '"/><circle r="14" fill="none" stroke="' + OL + '" stroke-width="0.6" opacity="0.5"/>';
      }
      if (shank === "REDUCED") {
        return '<circle r="20" fill="none" stroke="' + OL + '" stroke-width="1" stroke-dasharray="3 2" opacity="0.7"/><circle r="14.5" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2"/>';
      }
      if (shank === "1/2 REDUCED") {
        return '<circle r="20" fill="none" stroke="' + OL + '" stroke-width="1" stroke-dasharray="3 2" opacity="0.7"/><circle r="10" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2"/>';
      }
      if (shank === "TRI-FLATS") {
        var r = 20, fd = 15.2;
        var halfAng = Math.acos(fd / r);
        var dStr = "";
        for (var k = 0; k < 3; k++) {
          var base = (k * 2 * Math.PI) / 3;
          var a0 = base - halfAng;
          var a1 = base + halfAng;
          var x0 = (r * Math.cos(a0)).toFixed(2), y0 = (r * Math.sin(a0)).toFixed(2);
          var x1 = (r * Math.cos(a1)).toFixed(2), y1 = (r * Math.sin(a1)).toFixed(2);
          dStr += (k === 0 ? "M" + x0 + "," + y0 : " A20,20 0 0 1 " + x0 + "," + y0) + " L" + x1 + "," + y1;
        }
        dStr += " A20,20 0 0 1 " + (r * Math.cos(-halfAng)).toFixed(2) + "," + (r * Math.sin(-halfAng)).toFixed(2) + " Z";
        return '<path d="' + dStr + '" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
      }
      if (shank === "HEX DIN3126.C") {
        return '<polygon points="' + hexPoly(19.5) + '" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<circle cx="0" cy="-16.5" r="3" fill="' + DK + '"/>' +
          '<circle cx="0" cy="16.5" r="3" fill="' + DK + '"/>';
      }
      if (shank === "HEX DIN3126.E") {
        return '<polygon points="' + hexPoly(19.5) + '" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<circle r="12.5" fill="none" stroke="' + DK + '" stroke-width="2.2" opacity="0.85"/>';
      }
      if (shank === "DOUBLE R HEX") {
        return '<polygon points="' + hexPoly(19.5) + '" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<circle r="13.5" fill="none" stroke="' + DK + '" stroke-width="1.8" opacity="0.85"/>' +
          '<circle r="9.5" fill="none" stroke="' + DK + '" stroke-width="1.8" opacity="0.85"/>';
      }
      if (shank === "THREADED HEX") {
        return '<polygon points="' + hexPoly(19.5) + '" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<circle r="10.5" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '" stroke-width="1"/>' +
          '<circle r="8.2" fill="none" stroke="' + DK + '" stroke-width="1" stroke-dasharray="2.5 2"/>';
      }
      if (shank === "MORSE TAPER") {
        return '<circle r="20" fill="none" stroke="' + OL + '" stroke-width="0.9" stroke-dasharray="3 2" opacity="0.65"/>' +
          '<circle r="14" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.1"/>' +
          '<rect x="-5.5" y="-12.5" width="11" height="25" rx="1.2" fill="url(#' + gid("rsteel") + ')" stroke="' + DK + '" stroke-width="1.2"/>';
      }

      var o = i == 3
        ? '<path d="M-14.28,-14 A20,20 0 1 0 14.28,-14 Z" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '"/>'
        : '<circle r="20" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '"/><circle r="14" fill="none" stroke="' + OL + '" stroke-width="0.6" opacity="0.5"/>';
      if (i == 1) {
        o += '<rect x="-5" y="-20" width="10" height="5.5" fill="' + DK + '"/><rect x="-5" y="14.5" width="10" height="5.5" fill="' + DK + '"/><rect x="-17" y="-3" width="6" height="6" rx="3" fill="' + DK + '"/><rect x="11" y="-3" width="6" height="6" rx="3" fill="' + DK + '"/>';
      }
      if (i == 8) {
        return '<polygon points="' + hexPoly(16) + '" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2" stroke-linejoin="round"/>';
      }
      return o;
    }

    function tipFeat(i) {
      var o = '<circle r="20" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '"/>';
      if (i == 0) {
        o += '<circle cx="-10" cy="0" r="6" fill="' + DK + '"/><circle cx="10" cy="0" r="6" fill="' + DK + '"/><circle r="3" fill="#1C222A"/>';
      }
      if (i == 1) {
        o += '<rect x="-20" y="-5" width="40" height="10" fill="url(#' + gid("rcarb") + ')" stroke="#161B22" stroke-width="0.6"/><circle cx="0" cy="-13" r="4" fill="' + DK + '"/><circle cx="0" cy="13" r="4" fill="' + DK + '"/>';
      }
      if (i == 2) {
        o += '<circle r="12" fill="none" stroke="' + OL + '" stroke-width="0.7" opacity="0.6"/><circle r="8" fill="url(#' + gid("rcarb") + ')" stroke="' + OL + '"/><circle r="2" fill="#1C222A"/>';
      }
      if (i == 3) {
        o = '<circle r="20" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '"/><circle r="17.5" fill="none" stroke="#1B232C" stroke-width="4" stroke-dasharray="4.6 4.4" opacity="0.55"/><circle r="19.2" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="4.6 4.4" opacity="0.8"/><circle r="15" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/><path d="M-10,11 A13.5,13.5 0 0 0 11,10" fill="none" stroke="#B4BFCB" stroke-width="1.6" opacity="0.8"/><circle r="3" fill="#05080B"/>';
      }
      if (i == 4) {
        o += '<circle cx="-10" cy="0" r="5" fill="' + DK + '"/><circle cx="10" cy="0" r="5" fill="' + DK + '"/><rect x="-20" y="-4" width="40" height="8" rx="1" fill="url(#' + gid("rcarb") + ')" stroke="#161B22" stroke-width="0.7"/><line x1="-19" y1="0" x2="19" y2="0" stroke="#E2E8F0" stroke-width="0.9" opacity="0.7"/>';
      }
      if (i == 5) {
        o += '<polygon points="-23,0 -18,-3.2 18,-3.2 23,0 18,3.2 -18,3.2" fill="url(#' + gid("rcarb") + ')" stroke="#161B22" stroke-width="0.9" stroke-linejoin="round"/><line x1="-22" y1="0" x2="22" y2="0" stroke="#E2E8F0" stroke-width="0.9" opacity="0.7"/>';
      }
      if (i == 6) {
        o += '<circle cx="-10" cy="0" r="5.5" fill="' + DK + '"/><circle cx="10" cy="0" r="5.5" fill="' + DK + '"/><path d="M-4,-19.5 A20,20 0 0 1 4,-19.5 L2.5,-14 A14,14 0 0 0 -2.5,-14 Z" fill="' + DK + '"/><path d="M-4,19.5 A20,20 0 0 0 4,19.5 L2.5,14 A14,14 0 0 1 -2.5,14 Z" fill="' + DK + '"/><circle r="3.6" fill="#1C222A" stroke="#fff" stroke-width="0.6"/>';
      }
      if (i == 7) {
        o += '<path d="M-19,0 A19,19 0 1 1 0,19 L0,7 A7,7 0 1 0 -7,0 Z" fill="' + DK + '" opacity="0.72"/><circle r="7" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1"/><circle r="3" fill="#1C222A" stroke="#fff" stroke-width="0.6"/>';
      }
      if (i == 8) {
        o += '<rect x="-22" y="-3.2" width="44" height="6.4" rx="1" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1"/><circle cx="-18" cy="0" r="1.8" fill="' + DK + '"/><circle cx="18" cy="0" r="1.8" fill="' + DK + '"/><circle r="3" fill="#1C222A" stroke="#fff" stroke-width="0.6"/>';
      }
      if (i == 9) {
        o = '<circle r="21" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.3"/><circle r="17" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/><rect x="-17" y="-2.2" width="34" height="4.4" fill="url(#' + gid("rsteel") + ')" opacity="0.85"/><circle r="3.6" fill="#1C222A" stroke="#fff" stroke-width="0.7"/>';
      }
      if (i == 10) {
        o = '<rect x="-19" y="-19" width="38" height="38" rx="1.5" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.3"/><rect x="-13.5" y="-13.5" width="27" height="27" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/><circle r="9.5" fill="url(#' + gid("rsteel") + ')" stroke="' + DK + '" stroke-width="1"/><circle r="2.8" fill="#1C222A"/>';
      }
      if (i == 11) {
        o = '<circle r="22" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '" stroke-width="1.3"/>';
        for (var k11 = 0; k11 < 5; k11++) {
          var a11 = (k11 * 2 * Math.PI) / 5;
          o += '<line x1="' + (5 * Math.cos(a11)).toFixed(1) + '" y1="' + (5 * Math.sin(a11)).toFixed(1) + '" x2="' + (21.5 * Math.cos(a11)).toFixed(1) + '" y2="' + (21.5 * Math.sin(a11)).toFixed(1) + '" stroke="' + DK + '" stroke-width="2.6"/>';
        }
        o += '<circle r="5" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1"/>';
      }
      if (i == 12) {
        o = '<circle r="21" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '" stroke-width="1.3"/>';
        for (var k12 = 0; k12 < 4; k12++) {
          var a12 = (k12 * Math.PI) / 2;
          o += '<line x1="' + (7.5 * Math.cos(a12)).toFixed(1) + '" y1="' + (7.5 * Math.sin(a12)).toFixed(1) + '" x2="' + (20.5 * Math.cos(a12)).toFixed(1) + '" y2="' + (20.5 * Math.sin(a12)).toFixed(1) + '" stroke="' + DK + '" stroke-width="3.2"/>';
        }
        o += '<circle r="6.8" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2"/><circle r="3.5" fill="none" stroke="' + OL + '" stroke-width="0.6" opacity="0.5"/>';
      }
      if (i == 13) {
        o = '<circle r="22" fill="url(#' + gid("rsteel") + ')" stroke="' + OL + '" stroke-width="1.2"/>' +
          '<circle r="18.5" fill="none" stroke="' + OL + '" stroke-width="0.7" opacity="0.7"/>' +
          '<circle r="15" fill="none" stroke="' + OL + '" stroke-width="0.7" opacity="0.7"/>' +
          '<circle r="11.5" fill="none" stroke="' + OL + '" stroke-width="0.7" opacity="0.7"/>' +
          '<circle r="8" fill="none" stroke="' + OL + '" stroke-width="0.7" opacity="0.7"/>' +
          '<rect x="-22" y="-3" width="17" height="6" fill="' + DK + '"/><rect x="5" y="-3" width="17" height="6" fill="' + DK + '"/>' +
          '<circle r="4.5" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1"/><circle r="1.8" fill="#1C222A"/>';
      }
      if (i == 14) {
        o = '<circle r="21" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.2"/>' +
          '<circle r="19" fill="none" stroke="#1B232C" stroke-width="3.6" stroke-dasharray="4 3.6" opacity="0.6"/>' +
          '<circle r="16.5" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/>' +
          '<circle cx="-9" cy="0" r="2.2" fill="#94A3B8"/><circle cx="9" cy="0" r="2.2" fill="#94A3B8"/>' +
          '<circle r="4.5" fill="url(#' + gid("rcarb") + ')" stroke="#161B22" stroke-width="0.9"/><circle r="1.6" fill="#E2E8F0"/>';
      }
      if (i == 15) {
        o = '<circle r="21" fill="url(#' + gid("rsteelL") + ')" stroke="' + OL + '" stroke-width="1.3"/>';
        for (var k15 = 0; k15 < 12; k15++) {
          var a15 = (k15 * 2 * Math.PI) / 12;
          o += '<circle cx="' + (18.8 * Math.cos(a15)).toFixed(1) + '" cy="' + (18.8 * Math.sin(a15)).toFixed(1) + '" r="1.3" fill="' + DK + '"/>';
        }
        o += '<circle r="16.2" fill="url(#' + gid("cavity") + ')" stroke="' + OL + '" stroke-width="1"/>';
      }
      if (i == 16) {
        o += '<circle cx="-10" cy="0" r="6" fill="' + DK + '"/><circle cx="10" cy="0" r="6" fill="' + DK + '"/><circle r="3" fill="#1C222A"/>';
      }
      return o;
    }

    function brk(x1, x2, label, y) {
      return '<path d="M' + x1 + "," + y + " v5 H" + x2 + ' v-5" fill="none" stroke="#94A3B8"/><text x="' + ((x1 + x2) / 2) + '" y="' + (y + 17) + '" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(label) + "</text>";
    }

    function brackets(i, y, endX) {
      return brk(20, shankEnd[i] - 2, "Shank", y) + brk(shankEnd[i] + 2, endX, "Cutting part → tip", y);
    }

    const lenVal = hasLen ? length : "?";
    const lenLabel = (type === "ANNULAR CUTTER") ? ("Length: " + lenVal + " (depth of cut)") : ("Length: " + lenVal);
    const diaVal = hasDia ? diameter : "?";
    const diaLabel = "Dia: " + diaVal;
    const SHANK_LABELS = {
      "SDS+": "SDS+ shank",
      "WELDON": "Weldon shank",
      "STRAIGHT": "Straight shank",
      "REDUCED": "Reduced shank",
      "1/2 REDUCED": "1/2 reduced shank",
      "TRI-FLATS": "Tri-flats shank",
      "HEX DIN3126.C": "Hex DIN3126.C shank",
      "HEX DIN3126.E": "Hex DIN3126.E shank",
      "DOUBLE R HEX": "Double R hex shank",
      "THREADED HEX": "Threaded hex shank",
      "MORSE TAPER": "Morse taper shank"
    };
    const shankName = SHANK_LABELS[shank] || (type === "SPADE" ? "Hex shank" : "Plain shank");
    const totalHeight = 320 + topShift;
    const leftIso = qsDrill3D(typeIdx, true, [22, 282], 1.0);
    const rightIso = qsDrill3D(typeIdx, false, [212, 282], 1.0);
    const tipX = Number(newTipEnd.toFixed(1));
    const lenMidX = Number(((20 + newTipEnd) / 2).toFixed(1));

    const svgContent =
      '<svg viewBox="0 0 380 ' + totalHeight + '" shape-rendering="geometricPrecision" role="img" aria-label="Drill bit drawing">' +
        BASE +
        '<rect x="0" y="0" width="380" height="' + totalHeight + '" fill="#FFFFFF" />' +
        topSvg +
        '<g transform="translate(0, ' + topShift + ')">' +
          '<ellipse cx="186" cy="' + shadowCy[typeIdx] + '" rx="152" ry="3" fill="#000" opacity="0.14"/>' +
          '<g class="drill-shape-animate" transform="translate(0, -16)">' +
            side(typeIdx) +
          "</g>" +
          brackets(typeIdx, 84, tipX) +
          '<line x1="20" y1="110" x2="' + tipX + '" y2="110" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="20" y1="106" x2="20" y2="114" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="' + tipX + '" y1="106" x2="' + tipX + '" y2="114" stroke="#10302A" stroke-width="1.2"/>' +
          '<text x="' + lenMidX + '" y="125" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(lenLabel) + "</text>" +
          th(95, 138, "Bottom view", "middle") +
          th(285, 138, "Top view", "middle") +
          '<g transform="translate(95,166)">' + shankFeat(typeIdx) + "</g>" +
          '<g transform="translate(285,166)">' + tipFeat(typeIdx) + "</g>" +
          t(95, 200, "Shank end · " + shankName, "middle") +
          t(285, 200, "Tip end", "middle") +
          '<line x1="316" y1="146" x2="316" y2="186" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="312" y1="146" x2="320" y2="146" stroke="#10302A" stroke-width="1.2"/>' +
          '<line x1="312" y1="186" x2="320" y2="186" stroke="#10302A" stroke-width="1.2"/>' +
          '<text x="324" y="170" style="font-size:11px;font-weight:700;fill:#10302A">' + esc(diaLabel) + "</text>" +
          th(95, 222, "Isometric top view", "middle") +
          th(285, 222, "Isometric bottom view", "middle") +
          leftIso.svg +
          rightIso.svg +
          t(10, 313, "Tip (near)") +
          t(200, 313, "Shank (near)") +
          t((leftIso.bbox[2] + 4).toFixed(1), (leftIso.bbox[1] + 12).toFixed(1), "Shank (far)") +
          t((rightIso.bbox[2] + 4).toFixed(1), (rightIso.bbox[1] + 12).toFixed(1), "Tip (far)") +
        "</g>" +
      "</svg>";

    return svgContent;
  },

  /* Draw the Drill bit screen */
  renderScreen: function (container, goBack) {
    const mod = this;

    function makeOptionsHtml(items, placeholderText) {
      const opts = ['<option value="">' + placeholderText + '</option>'];
      items.forEach(function (item) {
        opts.push('<option value="' + item + '">' + item + '</option>');
      });
      return opts.join("");
    }

    container.innerHTML =
      '<div class="item-header card-stagger" style="--card-index: 0;">' +
        '<button type="button" class="back-btn" id="drillbit-back-btn" aria-label="Back to Rules">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M15 18l-6-6 6-6"></path>' +
          '</svg>' +
        '</button>' +
        '<h1 class="item-screen-title">' + mod.name + '</h1>' +
      '</div>' +

      '<section class="card name-card card-stagger" style="--card-index: 1;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">SAP Short Text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="drillbit-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="drillbit-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="drillbit-name-box" class="name-textarea" rows="2" aria-label="SAP Short Text" autocapitalize="characters" spellcheck="false" placeholder="PICK FIELDS BELOW TO BUILD NAME..."></textarea>' +

        '<div class="name-meta-row">' +
          '<span id="drillbit-char-counter" class="char-counter">0 / 40</span>' +
          '<p id="drillbit-missing-note" class="missing-note"></p>' +
        '</div>' +
        '<div id="drillbit-full-preview" class="missing-note" style="margin-top: 6px; color: var(--text-muted); display: none;"></div>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 2;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Long text</h2>' +
          '<div class="name-actions">' +
            '<button type="button" class="btn-secondary" id="drillbit-long-rebuild-btn">Rebuild</button>' +
            '<button type="button" class="btn-primary" id="drillbit-long-copy-btn">Copy</button>' +
          '</div>' +
        '</div>' +

        '<textarea id="drillbit-long-box" class="name-textarea long-textarea" rows="3" aria-label="Long text" placeholder="Pick fields below to build long text..."></textarea>' +
      '</section>' +

      '<section class="card name-card card-stagger" style="--card-index: 3;">' +
        '<div class="name-card-top">' +
          '<h2 class="name-card-title">Drawing &amp; 3D View</h2>' +
        '</div>' +
        '<div style="display: flex; gap: 1rem; flex-wrap: wrap;">' +
          '<div style="flex: 1; min-width: 260px;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">2D Drawing</div>' +
            '<div id="drillbit-drawing-frame" class="drawing-frame"></div>' +
          '</div>' +
          '<div style="flex: 1; min-width: 260px; display: flex; flex-direction: column;">' +
            '<div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.35rem;">3D Interactive View (Rotate &amp; Zoom)</div>' +
            '<div style="position: relative; flex: 1; min-height: 240px; background: #0b1311; border-radius: 8px; overflow: hidden; border: 1px solid var(--card-border);">' +
              '<div id="drillbit-3d-canvas-container" style="width: 100%; height: 100%; min-height: 240px;"></div>' +
              '<div id="drillbit-3d-error" style="position: absolute; inset: 0; padding: 1rem; color: #f87171; font-size: 0.85rem; background: rgba(15,23,42,0.95); display: none; z-index: 10; overflow: auto;"></div>' +
            '</div>' +
            '<p id="drillbit-3d-scale-note" style="display: none; font-size: 0.72rem; color: var(--text-muted); margin: 0.35rem 0 0; line-height: 1.3; text-align: center;">Not to scale</p>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="card add-export-card card-stagger" style="--card-index: 4;">' +
        '<button type="button" class="btn-primary add-export-btn" id="drillbit-add-export-btn">Add to export list</button>' +
        '<p id="drillbit-export-feedback" class="add-export-feedback is-hidden" role="status" aria-live="polite"></p>' +
      '</section>' +

      '<section class="card card-stagger" style="--card-index: 5;">' +
        '<div class="fields-grid">' +
          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-material">Material</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="drillbit-material" class="field-control">' +
              makeOptionsHtml(mod.lists.material, "Select material") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-type">Type</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="drillbit-type" class="field-control">' +
              makeOptionsHtml(mod.lists.type, "Select type") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-diameter">Diameter in mm</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="drillbit-diameter" class="field-control">' +
              makeOptionsHtml(mod.lists.diameter, "Select diameter") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-length">Length in mm</label>' +
              '<span class="field-tag is-required">Required</span>' +
            '</div>' +
            '<select id="drillbit-length" class="field-control">' +
              makeOptionsHtml(mod.lists.length, "Select length") +
            '</select>' +
          '</div>' +

          '<div class="field-group">' +
            '<div class="field-label-row">' +
              '<label class="field-label" for="drillbit-shank">Shank</label>' +
              '<span class="field-tag is-optional">Optional</span>' +
            '</div>' +
            '<select id="drillbit-shank" class="field-control">' +
              makeOptionsHtml(mod.lists.shank, "Select shank") +
            '</select>' +
          '</div>' +
        '</div>' +
      '</section>';

    const backBtn = document.getElementById("drillbit-back-btn");
    const nameBox = document.getElementById("drillbit-name-box");
    const charCounter = document.getElementById("drillbit-char-counter");
    const missingNote = document.getElementById("drillbit-missing-note");
    const fullPreview = document.getElementById("drillbit-full-preview");
    const longBox = document.getElementById("drillbit-long-box");
    const longRebuildBtn = document.getElementById("drillbit-long-rebuild-btn");
    const longCopyBtn = document.getElementById("drillbit-long-copy-btn");
    const drawingFrame = document.getElementById("drillbit-drawing-frame");
    const rebuildBtn = document.getElementById("drillbit-rebuild-btn");
    const copyBtn = document.getElementById("drillbit-copy-btn");
    const addExportBtn = document.getElementById("drillbit-add-export-btn");
    const exportFeedback = document.getElementById("drillbit-export-feedback");

    const inputs = {
      material: document.getElementById("drillbit-material"),
      type: document.getElementById("drillbit-type"),
      diameter: document.getElementById("drillbit-diameter"),
      length: document.getElementById("drillbit-length"),
      shank: document.getElementById("drillbit-shank")
    };

    function readFieldValues() {
      return {
        material: inputs.material.value,
        type: inputs.type.value,
        diameter: inputs.diameter.value,
        length: inputs.length.value,
        shank: inputs.shank.value
      };
    }

    function clearExportFeedback() {
      if (exportFeedback) {
        exportFeedback.textContent = "";
        exportFeedback.className = "add-export-feedback is-hidden";
      }
    }

    function updateDrawing(builtText) {
      const vals = readFieldValues();
      if (drawingFrame) {
        drawingFrame.innerHTML = mod.buildDrawingSvg(vals, builtText);
      }
      const scaleNote = document.getElementById("drillbit-3d-scale-note");
      if (scaleNote) {
        const d = parseFloat(vals.diameter);
        const l = parseFloat(vals.length);
        const hasValidDims = Boolean(vals.type) && !isNaN(d) && d > 0 && !isNaN(l) && l > 0;
        const clampedLen = hasValidDims ? Math.max(6 * d, Math.min(20 * d, l)) : l;
        const isNotToScale = hasValidDims && Math.abs(clampedLen - l) > 1e-6;
        scaleNote.style.display = isNotToScale ? "block" : "none";
      }
      const canvasContainer = document.getElementById("drillbit-3d-canvas-container");
      const errorEl = document.getElementById("drillbit-3d-error");
      if (canvasContainer && typeof window.renderSculta3D === "function") {
        window.renderSculta3D(mod.id, vals, canvasContainer, errorEl);
      }
    }

    function buildRawShortText(values) {
      const clean = function (v) {
        return String(v || "").trim().replace(/\s+/g, " ").toUpperCase();
      };
      const material = clean(values.material);
      const type = clean(values.type);
      const diameter = clean(values.diameter);
      const length = clean(values.length);
      const shank = clean(values.shank);
      const matPart = material || "?";
      const typePart = type || "?";
      const sizePart = (diameter || "?") + "X" + (length || "?");
      const shankPart = shank ? (" " + shank) : "";
      return [matPart, typePart, "DRILL BIT", sizePart + shankPart].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    }

    function updateStatusDisplay(builtText) {
      const rawText = buildRawShortText(readFieldValues());
      const isOver = builtText === "OVER 40 - DECIDE" || rawText.length > 40;
      const len = isOver ? rawText.length : builtText.length;
      const isNear = len >= 36 && !isOver;

      nameBox.classList.toggle("is-over", isOver);
      charCounter.classList.toggle("is-near", isNear);
      charCounter.classList.toggle("is-over", isOver);
      charCounter.textContent = isOver ? ("Too long: " + len + " / 40") : (len + " / 40");

      if (isOver) {
        nameBox.value = "OVER 40 - DECIDE";
        fullPreview.textContent = "Full text (" + len + " chars): " + rawText;
        fullPreview.style.display = "block";
      } else {
        nameBox.value = builtText;
        fullPreview.textContent = "";
        fullPreview.style.display = "none";
      }

      const missing = mod.getMissingRequired(readFieldValues());
      if (missing.length > 0) {
        missingNote.textContent = "Missing required: " + missing.join(", ");
        missingNote.classList.remove("is-hidden");
      } else {
        missingNote.textContent = "";
        missingNote.classList.add("is-hidden");
      }

      updateDrawing(builtText);
    }

    function rebuildShortFromFields() {
      const built = mod.buildShortText(readFieldValues());
      updateStatusDisplay(built);
      clearExportFeedback();
    }

    function rebuildLongFromFields() {
      if (longBox) {
        longBox.value = mod.buildLongText(readFieldValues());
      }
    }

    function rebuildAllFromFields() {
      rebuildShortFromFields();
      rebuildLongFromFields();
    }

    function copyTextarea(textarea, buttonEl) {
      const textToCopy = textarea.value;
      const showCopied = function () {
        buttonEl.textContent = "Copied";
        setTimeout(function () {
          buttonEl.textContent = "Copy";
        }, 1400);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(showCopied).catch(function () {
          textarea.select();
          document.execCommand("copy");
          showCopied();
        });
      } else {
        textarea.select();
        document.execCommand("copy");
        showCopied();
      }
    }

    Object.keys(inputs).forEach(function (key) {
      const el = inputs[key];
      el.addEventListener("input", rebuildAllFromFields);
      el.addEventListener("change", rebuildAllFromFields);
    });

    nameBox.addEventListener("input", function () {
      const start = nameBox.selectionStart;
      const end = nameBox.selectionEnd;
      const upper = nameBox.value.toUpperCase();
      if (nameBox.value !== upper) {
        nameBox.value = upper;
        if (typeof start === "number" && typeof end === "number") {
          nameBox.setSelectionRange(start, end);
        }
      }
    });

    rebuildBtn.addEventListener("click", rebuildShortFromFields);

    copyBtn.addEventListener("click", function () {
      copyTextarea(nameBox, copyBtn);
    });

    if (longRebuildBtn) {
      longRebuildBtn.addEventListener("click", rebuildLongFromFields);
    }

    if (longCopyBtn) {
      longCopyBtn.addEventListener("click", function () {
        copyTextarea(longBox, longCopyBtn);
      });
    }

    if (addExportBtn) {
      addExportBtn.addEventListener("click", function () {
        const built = mod.buildShortText(readFieldValues());
        const shortName = (built.length > 40) ? "OVER 40 - DECIDE" : built;
        const longText = longBox ? longBox.value : "";
        const missing = mod.getMissingRequired(readFieldValues());
        const reasons = [];

        if (missing.length > 0) {
          reasons.push("Missing required: " + missing.join(", "));
        }
        if (!shortName || shortName === "? ? DRILL BIT ?X?") {
          reasons.push("Short name is empty or incomplete");
        }

        if (reasons.length > 0) {
          if (exportFeedback) {
            exportFeedback.textContent = "Cannot add: " + reasons.join(". ") + ".";
            exportFeedback.className = "add-export-feedback is-error";
          }
          return;
        }

        const newCount = QSExport.add({
          moduleId: mod.id,
          moduleName: mod.name,
          shortName: shortName,
          longText: longText,
          fields: readFieldValues(),
          sapDefaults: {
            materialType: mod.exportDefaults.materialType,
            baseUnit: mod.exportDefaults.baseUnit,
            materialGroup: mod.exportDefaults.materialGroup
          }
        });

        if (exportFeedback) {
          exportFeedback.textContent = "Added. " + newCount + (newCount === 1 ? " item" : " items") + " in the list";
          exportFeedback.className = "add-export-feedback is-success";
        }
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", goBack);
    }

    rebuildAllFromFields();
  }
});
