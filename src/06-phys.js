/* ---------- physics ----------
   The driving is Drifting Tofu's (its DtCar, step for step): the stick points the nose, the nose is a heavy damped spring, the path is a sled that bends
   towards the nose, and throwing the car sideways is the only brake. Our cars are 3.3 m long where Tofu's are 4.2, so its metres shrink by MS and it plays at the same pace.
   Underneath, every car is a rigid body on four springs: that half does the jumps, the bumps and the wrecks. */
const GRAV=21,L0=.62,AY=-.02,KS=GRAV/.4,CS=3.1,TX=.84,TZ=1.1,MS=3.3/4.2,KMH=MS/3.6;
/* the gutter is the slot of a slot car. Bring a front wheel to it, or steer at it from close by, and it takes hold: the trough leads that wheel round the bend, however fast, while the tail swings
   as far out as the stick likes. Pointing out of the bend lets go, and so does the end of the gutter, and either way the car is slung off.
   GHOOK: more pull while it has you (Tofu's). GMAG: from how far off it reaches for a wheel, GDRAW: how much further when you steer right at it (metres). GSNAP: how quickly that wheel comes to the middle (a second),
   GACC: and how hard at most (m/s2). GPULL: it draws the car along (m/s2). GOUT: pointing away this long lets go. GSLING: what you get on the way out, at once and on top for a whole long bend (m/s) */
const GHOOK=.8,GMAG=.45,GDRAW=.9,GSNAP=11,GACC=120,GPULL=2.5,GOUT=.12,GSLING=[1.6,3.2];
/* the car sheets, in Tofu's units: top speed km/h, pull at low and at middle speed (km/h a second), how fast and how calmly the nose follows, grip m/s2,
   how weak small slides are, seconds a slide takes to build, what a big swing costs, what grass costs. The hatch is Tofu's own car */
const SHEET={hatch:[140,26,21,10,1,68,1,.2,.42,.32],coupe:[148,28,24,9,1.08,63,1.08,.23,.46,.4],buggy:[139,29,23,9.4,1.02,63,1.04,.22,.44,.1],pickup:[139,26,22,7.8,1.1,61,1.06,.24,.42,.16],tub:[138,26,21,9.6,1.04,72,.96,.19,.46,.28],bin:[139,26,22,8.6,1.06,63,1.04,.22,.42,.26],cop:[150,30,26,9.4,1.06,67,1.03,.21,.5,.2],boss:[150,34,30,7.6,1.15,80,1,.24,.5,.1]};
const sheet=k=>{const q=SHEET[k]||SHEET.boss;return{vmax:q[0]*KMH,early:q[1]*KMH,mid:q[2]*KMH,hand:q[3],yaw:q[4],grip:q[5]*MS,hold:q[6],mom:q[7],loss:q[8],off:q[9],dirt:DIRT[k]===undefined?.35:DIRT[k],spike:0}};
/* the race listens here: what happened, to whom */
const EV={drift(){},wall(){},bump(){},land(){},water(){},flip(){},ditch(){},hook(){},sling(){},ride(){},pad(){}};

class Body{/* shared by cars and loose things: position, velocity, spin, orientation, inverse mass and inertia (box w,h,l) */
 constructor(m,w,h,l){this.x=this.y=this.z=this.vx=this.vy=this.vz=this.ox=this.oy=this.oz=0;this.q=[0,0,0,1];this.R=new Float32Array(9);this.setMass(m,w,h,l);this.rot()}
 setMass(m,w,h,l){this.m=m;this.im=1/m;this.i0=12/(m*(h*h+l*l));this.i1=12/(m*(w*w+l*l));this.i2=12/(m*(w*w+h*h))}
 /* R columns: left, up, forward */
 rot(){const [X,Y,Z,W]=this.q,R=this.R;R[0]=1-2*(Y*Y+Z*Z);R[1]=2*(X*Y-Z*W);R[2]=2*(X*Z+Y*W);R[3]=2*(X*Y+Z*W);R[4]=1-2*(X*X+Z*Z);R[5]=2*(Y*Z-X*W);R[6]=2*(X*Z-Y*W);R[7]=2*(Y*Z+X*W);R[8]=1-2*(X*X+Y*Y)}
 /* spin gained from a turning push t (world) */
 twist(tx,ty,tz){const R=this.R,a=(R[0]*tx+R[3]*ty+R[6]*tz)*this.i0,b=(R[1]*tx+R[4]*ty+R[7]*tz)*this.i1,c=(R[2]*tx+R[5]*ty+R[8]*tz)*this.i2;this.ox+=R[0]*a+R[1]*b+R[2]*c;this.oy+=R[3]*a+R[4]*b+R[5]*c;this.oz+=R[6]*a+R[7]*b+R[8]*c}
 /* a knock j at arm r */
 push(rx,ry,rz,jx,jy,jz){this.vx+=jx*this.im;this.vy+=jy*this.im;this.vz+=jz*this.im;this.twist(ry*jz-rz*jy,rz*jx-rx*jz,rx*jy-ry*jx)}
 /* how easily the body gives way at arm r along n */
 give(rx,ry,rz,nx,ny,nz){const tx=ry*nz-rz*ny,ty=rz*nx-rx*nz,tz=rx*ny-ry*nx,R=this.R,a=(R[0]*tx+R[3]*ty+R[6]*tz)*this.i0,b=(R[1]*tx+R[4]*ty+R[7]*tz)*this.i1,c=(R[2]*tx+R[5]*ty+R[8]*tz)*this.i2,ux=R[0]*a+R[1]*b+R[2]*c,uy=R[3]*a+R[4]*b+R[5]*c,uz=R[6]*a+R[7]*b+R[8]*c;return this.im+nx*(uy*rz-uz*ry)+ny*(uz*rx-ux*rz)+nz*(ux*ry-uy*rx)}
 /* one touch against something that does not move: bounce e, rub mu. Says how hard */
 touch(rx,ry,rz,nx,ny,nz,e,mu){const vx=this.vx+this.oy*rz-this.oz*ry,vy=this.vy+this.oz*rx-this.ox*rz,vz=this.vz+this.ox*ry-this.oy*rx,vn=vx*nx+vy*ny+vz*nz;if(vn>=0)return 0;const j=-(1+(vn<-1.4?e:0))*vn/this.give(rx,ry,rz,nx,ny,nz);this.push(rx,ry,rz,nx*j,ny*j,nz*j);
  const tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz,l=Math.hypot(tx,ty,tz);if(l>1e-3){const f=Math.min(mu*j,l/this.give(rx,ry,rz,tx/l,ty/l,tz/l));this.push(rx,ry,rz,-tx/l*f,-ty/l*f,-tz/l*f)}return -vn}
}
const CORN=[];for(const a of [1,-1])for(const b of [-.36,.86])for(const c of [1.62,-1.62])CORN.push([a*.92,b,c]);
let carN=0;
class Car extends Body{
 constructor(k,drv,A,B,o){super(1,1.9,1.15,3.3);this.id=++carN;this.k=k;this.drv=drv;this.A=rgb(A);this.B=rgb(B);/* the controls: stick, finger down, brake and throttle (only the computer has pedals; you are always flat out) */this.in={x:0,z:0,h:0,br:0,th:1};this.w=[0,1,2,3].map(()=>({c:0,s:0,r:rnd(0,6),f:0,on:0,gt:0,gy:0,dn:0,in:false,off:0,em:0,/* the track it leaves, see SKID */sk:null,sy:0,sq:-1,sm:0,sl:0,sdx:0,sdz:0,swd:0,sc:null,cb:-1,cS:null,col:null}));this.L=newLook();this.off={};this.mem={};
  /* every number there will ever be, from the start: added later they would make it slow to read */this.st=Object.assign({eng:1,mass:1,hp:100,arm:1,ram:1,charge:1,air:1,kt:1,tow:1,vmax:0,early:0,mid:0,hand:0,yaw:0,grip:0,hold:0,mom:0,loss:0,off:0,dirt:0,spike:0,fuel:1,coin:1,scrap:1,fans:1,mag:0,luck:0,wetok:0,w:1,tough:1,top:1},sheet(k),o);this.i=0;this.s=0;this.d=0;this.hd=0;this.sp=0;this.beta=0;this.dr=0;this.ch=0;this.tier=0;this.bst=0;this.bt=0;this.bp=0;this.nit=0;this.loose=0;this.airT=0;this.nc=4;this.gy=this.gx=this.gz=0;this.flipT=0;this.hp=this.st.hp;this.tum=0;this.slipK=0;this.inv=0;this.wet=0;this.vd=0;this.turn=0;this.out=0;this.wallT=0;
  this.aim=0;this.lat=0;this.sk=0;this.og=0;/* the gutter: gut how firmly it holds (0 to 1), held, gsd which side it is on, gof metres from the leading wheel to the middle of it, gT for how long */this.gut=0;this.held=0;this.gsd=1;this.gof=0;this.gT=0;this.gout=0;this.glk=0;this.rough=0;this.tw=0;this.fall=0;/* mt: what it stands on (SURF), kS: how well it holds there, kR: how much that slows it, kW: what the weather leaves of it. rd: on a loop, lift: on the hook of the helicopter, okS: the last metre of road it had under all four. mud, snw: what sticks to it */this.mt=0;this.kS=1;this.kR=0;this.kW=1;this.kC=1;this.kL=1;this.shk=0;/* where and when it last got on */this.ps=0;this.pt=0;/* gh: a ghost for so long, bee: bees about its ears until then */this.gh=0;this.bee=0;this.cool=0;this.coolT=0;this.tg0=undefined;this.tg1=0;this.rd=null;this.lift=null;this.okS=0;this.padT=0;this.mud=0;this.snw=0;/* what the race changes about the car this moment: top speed, pull, nose, calm, grip, slide time, a pull to one side */this.kT=this.kA=this.kH=this.kD=this.kG=this.kM=1;this.pull=0;this.setMass(this.st.mass,1.9,1.15,3.3)}
 place(S,s,d,h){const p=onRoad(S,s,d);this.x=p.x;this.z=p.z;this.y=p.y+CH+(h||0);this.i=p.i;this.s=s;this.d=d;this.hd=p.h;qAx(this.q,0,1,0,p.h);this.rot();this.vx=this.vy=this.vz=this.ox=this.oy=this.oz=0;this.dr=0;this.ch=0;this.tier=0;this.airT=0;this.tum=0;this.flipT=0;this.loose=0;this.out=0;this.lat=0;this.gut=0;this.held=0;this.vd=this.aim=p.h;this.gy=p.y;this.rd=null;this.lift=null;this.okS=s;this.mt=S.sf?S.sf[p.i]:0;this.kS=SURF[Math.max(0,this.mt)].g;if(this.ai)this.ai.th=undefined;return this}
 /* Tofu's step. gf: share of the wheels on the ground. Changes the nose, the path and the speed, nothing else */
 glide(h,gf,S){const st=this.st,I=this.in,hd=this.hd,free=1-Math.min(.94,this.loose);let sp=Math.hypot(this.vx,this.vz),tr=sp>.24?Math.atan2(this.vx,this.vz):hd;if(Math.abs(I.x)+Math.abs(I.z)>.2)this.aim=Math.atan2(I.x,I.z);
  /* the nose chases the stick */
  const wn=st.hand*this.kH,au=clamp(.3+sp/(15*KMH),.3,1)*free*(gf?1:.42);const am=this.aim+this.pull;this.oy+=(wn*wn*au*angd(hd,am)-2*st.yaw*this.kD*wn*this.oy*(gf?free:.55))*h;
  if(!gf){/* in the air the path is thrown, with a little lean from the stick */this.lat*=Math.exp(-3*h);if(sp>4&&Math.abs(I.x)+Math.abs(I.z)>.2){const e=Math.sin(angd(tr,this.aim))*4.4*h;this.vx+=Math.cos(tr)*e;this.vz-=Math.sin(tr)*e}return}
  /* the path bends towards the nose: weak for small slides, steep for big ones, building over `mom` seconds */
  const on=gf*free;let sl=angd(tr,hd+this.oy*h);const gr=st.grip*this.kG*(1-.3*this.og)*(this.wet>0?.62:1)*(1+GHOOK*this.gut);this.lat+=(Math.sign(sl)*gr*Math.pow(Math.min(Math.abs(sl),HP)/HP,st.hold)*on-this.lat)*(1-Math.exp(-h/(st.mom*this.kM)));
  let tn=this.lat/Math.max(sp,3*MS)*h;if(tn*sl>0&&Math.abs(tn)>Math.abs(sl))tn=sl;tr+=tn;sl-=tn;
  /* in the slot: the path runs along the road, and just so far across it as brings the wheel to the middle */
  if(this.held&&S){const rd=roadH(S,this.s),s=this.gsd,u=sp*Math.sin(angd(rd,tr))*s,m=(GACC+sp*sp*Math.abs(S.k[this.i]))*h,n=u+clamp(clamp(this.gof*GSNAP,-7,7)-u,-m,m),r=angd(tr,rd+s*Math.asin(clamp(n/Math.max(sp,1),-.8,.8)));tr+=r;sl-=r}
  /* speed: the engine pulls along the nose and fades towards the top; a moderate slide is nearly free, a thrown one brakes hard */
  const top=st.vmax*this.kT*(1+.3*this.bst+.12*this.gut),br=Math.min(1,I.br||0),a0=Math.abs(sl),q=a0>HP?1:Math.pow(Math.sin(a0),5);let ac=(sp<top*.5?st.early:sp<top?st.mid*(top-sp)/(top*.5):0)*st.eng*this.kA*(1+1.3*this.bst)*(1-br)*I.th*Math.cos(sl)*on;
  if(sp>top)ac-=(sp-top)*.6;/* soft ground eats speed, a lifted foot a little */ac-=(this.kR*sp+(1-I.th)*1.8)*gf;/* our gravity is stronger than Tofu's, so hills would push too hard */ac+=.56*GRAV*(this.gx*Math.sin(tr)+this.gz*Math.cos(tr))*gf;ac+=GPULL*this.gut*clamp((top*1.05-sp)/(top*.35),0,1)-st.loss*(1-.55*this.gut)*(sp+15*MS)*q*on-st.off*this.og*sp-br*14*MS-this.rough*3*MS;sp=Math.max(0,sp+ac*h);const nx=Math.sin(tr)*sp,nz=Math.cos(tr)*sp;
  /* the tyres push below the middle, so the body leans and squats on its springs */
  let jx=(nx-this.vx)*this.m,jz=(nz-this.vz)*this.m;const j=Math.hypot(jx,jz),m=17*this.m*h;if(j>m){jx*=m/j;jz*=m/j}this.vx=nx;this.vz=nz;/* in a gutter the lip does the pushing, down at the wheel: the car stays tipped into it */const tw=.62*(1-.95*this.gut);this.twist(-tw*jz,0,tw*jx)}
 /* a slide saves up nitro, letting go of the stick burns it: that is the only way there is. ch: how much is saved (0 to 1), tier: how good that is, nit: the tier that is burning now */
 turbo(h,gf){const q=Math.abs(this.beta)*57.3,v=this.sp/KMH;if(gf>=.5&&this.bt<=0&&q>=12&&q<=70&&v>40){const f=q<25?(q-12)/13:q>45?(70-q)/25:1;this.fill(.42*f*Math.min(v/100,1.4)*this.st.charge*this.kC*h)}
  if(this.in.h)this.hl=1;else if(this.hl){this.hl=0;this.kick()}}
 fill(n){if(this.dead)return;this.ch=Math.min(1,this.ch+n);const t=this.ch>=.92?3:this.ch>=.56?2:this.ch>=.25?1:0;if(t>this.tier){this.tier=t;if(EV.tier)EV.tier(this,t)}}
 kick(){if(this.ch<.25||this.bt>0||this.dead)return false;const t=this.tier||1,sh=1.3*t;this.bt=(.45+1.15*this.ch)*this.st.kt;this.b0=this.bt;this.bp=[0,.6,.82,1][t];this.nit=t;/* a shove along the nose, then the burn */this.vx+=this.R[2]*sh;this.vz+=this.R[8]*sh;EV.drift(this,t,this.ch);this.ch=0;this.tier=0;return true}
 /* does the gutter have you? Looked at once a step, after the wheels have felt for the ground */
 slot(S,h,uy){const i=this.i,sp=this.sp;let g=S.gut[i],k=i;/* it reaches a few metres ahead of where it begins */while(!g&&k<i+4&&k<S.n-1)g=S.gut[++k];this.glk=Math.max(0,this.glk-h);if(g||this.held){const s=this.held?this.gsd:g,rd=roadH(S,this.s),ph=angd(rd,this.hd)*s,pa=angd(rd,this.vd)*s,into=Math.sin(angd(rd,this.aim)*s),f=clamp(this.s/DS-i,-1,1),W=S.W[i]+(S.W[clamp(i+Math.sign(f),0,S.n-1)]-S.W[i])*Math.abs(f),
   /* metres from the start of the gutter to the wheel that is furthest in */x=this.d*s+TX*Math.cos(ph)+TZ*(Math.sqrt(Math.sin(ph)**2+.01)-.1)-W+GIN;const k0=k;while(k<i+9&&S.gut[k]===s&&(S.gd[k]>.4||k<k0+4))k++;const left=(k-i)*DS;this.gof=GWD/2-x;
   if(!this.held){if(sp>7&&!this.glk&&left>4+sp*.14&&into>-.22&&Math.cos(pa)>.35&&Math.cos(ph)>.1&&sp*Math.sin(pa)>-2.5&&uy>.6&&this.airT<.1&&!this.tum&&this.loose<.55&&x>-GMAG-GDRAW*clamp(into,0,1)&&x<GWD+.5){this.held=1;this.gsd=s;this.gT=this.gout=0;EV.hook(this,sp*Math.abs(Math.sin(pa)))}}
   else{this.gT+=h;this.gout=into<-.3?this.gout+h:Math.max(0,this.gout-h*2);const why=g!==s||left<sp*.09+2?1:this.gout>GOUT?2:sp<4||this.tum||this.loose>.62||uy<.5||this.airT>.25||Math.cos(ph)<.05||Math.cos(pa)<.2?3:0;
    if(why){this.held=0;this.glk=why===1?.3:.6;const t=this.gT;if(why<3&&t>.2){const q=Math.min(1,t/1.4),v=(GSLING[0]+GSLING[1]*q)*(why===1?1:.7);this.vx+=Math.sin(rd)*v;this.vz+=Math.cos(rd)*v;/* it leaves the way the road goes, whatever the nose was doing */this.lat=0;EV.sling(this,t,q,why)}}}}
  this.gut+=clamp(this.held-this.gut,-h/.11,h/.08)}
 step(S,h){if(this.rd)return rideStep(this,S,h);if(this.lift)return liftStep(this,S,h);const R=this.R,st=this.st,I=this.in;this.i=nearIdx(S,this.x,this.z,this.i);
  /* flying, or off the course: some other stretch of road may be the nearest by now */if(this.airT>.12||this.out>0){const j=lapOf(S,this.i,anyIdx(S,this.x,this.z));if(j>=0&&j<S.n&&Math.abs(j-this.i)>8&&!(S.circ&&Math.abs(j-this.i)>S.circ.n1*.2)&&(S.x[j]-this.x)**2+(S.z[j]-this.z)**2+9<(S.x[this.i]-this.x)**2+(S.z[this.i]-this.z)**2)this.i=nearIdx(S,this.x,this.z,j)}
  const lx=R[0],ly=R[3],lz=R[6],ux=R[1],uy=R[4],uz=R[7],fx=R[2],fy=R[5],fz=R[8],hov=this.y-this.gy;
  /* wheels feel for the ground. A long fall hangs in the air a little */
  this.vy-=GRAV*(this.vy<0?st.air:1)*(this.airT>.22&&hov>1.9?.7:1)*h;let nc=0,off=0,gt=0,hang=0;const up=Math.max(.35,uy),was=this.nc,vy0=this.vy,down=hov<1.6&&uy>.5&&this.airT<.12;
  for(let i=0;i<4;i++){const w=this.w[i],a=i%2?-TX:TX,b=i<2?TZ:-TZ,rx=lx*a+ux*AY+fx*b,ry=ly*a+uy*AY+fy*b,rz=lz*a+uz*AY+fz*b,g=ground(S,this.x+rx,this.z+rz,this.i);/* the trough is open for a wheel that the gutter has, or that hardly rolls. At speed any other skips across it */if(this.hook){w.dn=clamp((w.dn||0)+(g.gx>0&&(this.held||this.sp<5)?h/.06:-h/.1),0,1);if(g.gx>0)g.h=g.gr+(g.h-g.gr)*w.dn;const in_=g.gt&&w.dn>.6;if(in_&&!w.in&&this.held)EV.ditch(this,i);w.in=in_}let c=L0-(this.y+ry-g.h)/up;w.f=g.f;w.gy=g.h;w.on=0;w.gt=0;
   /* counted by where the wheel is, as in Tofu: one that is still dropping in is in */if(g.gt&&down&&(!this.hook||w.dn>.3)){gt++;w.gt=1;if(c<=0){hang++;this.push(rx,ry,rz,0,-this.m*16*h,0)}}
   if(c>0&&uy>.1){w.on=1;nc++;if(g.f>1)off++;c=Math.min(c,.42);const tx=g.dk?g.dk.tx:S.tx[g.i],tz=g.dk?g.dk.tz:S.tz[g.i],k=1/Math.sqrt(1+g.g*g.g),nx=-g.g*tx*k,nz=-g.g*tz*k,vx=this.vx+this.oy*rz-this.oz*ry,vy=this.vy+this.oz*rx-this.ox*rz,vz=this.vz+this.ox*ry-this.oy*rx,vn=vx*nx+vy*k+vz*nz,F=this.m*Math.max(0,KS*c-CS*vn)*h;this.push(rx,ry,rz,nx*F,k*F,nz*F)}
   w.c+=((c>0?Math.min(c,.36):-.12)-.1-w.c)*Math.min(1,h*34)}
  this.nc=nc;const G0=ground(S,this.x,this.z,this.i);this.gy=G0.h;{const tx=G0.dk?G0.dk.tx:S.tx[G0.i],tz=G0.dk?G0.dk.tz:S.tz[G0.i];this.gx=G0.g*tx;this.gz=G0.g*tz}this.s=G0.s;this.d=G0.d;this.surf=G0.f;this.deck2=G0.dk;if(nc)this.mt=G0.f>1?-1:G0.dk&&G0.dk.h!==undefined?WOD:S.sf[this.i];if(nc>2&&!off&&!S.gap[this.i])this.okS=this.s;
  const gf=uy>.4&&!this.tum?Math.min(4,nc+(nc&&this.hook?hang:0))/4:0;this.og=nc?off/nc:0;/* only the driver who knows the trick can use a gutter; for the rest it is a hole */this.rough=this.hook?0:Math.min(1,gt/2);
  this.hd=Math.atan2(fx,fz);if(this.hook)this.slot(S,h,uy);if(!nc){this.airT+=h;this.fall=Math.min(this.fall,this.vy)}else{if(was===0&&this.airT>.12)EV.land(this,this.airT,-Math.min(this.fall,vy0));this.airT=0;this.fall=0}
  this.loose=Math.max(0,this.loose-h*2.3);this.tum=Math.max(0,this.tum-h);this.inv=Math.max(0,this.inv-h);this.wet=Math.max(0,this.wet-h);
  if(this.bt>0&&(this.bt-=h)<=0){this.nit=0;if(EV.burnt)EV.burnt(this)}const bw=this.bt>0?this.bp:0;this.bst+=(bw-this.bst)*Math.min(1,h*(bw>this.bst?16:3.2));
  if(!this.tum&&uy>.3)this.glide(h,gf,S);
  const sp=this.sp=Math.hypot(this.vx,this.vz),vd=sp>.24?Math.atan2(this.vx,this.vz):this.hd;this.turn+=(angd(this.vd,vd)/h-this.turn)*Math.min(1,h*14);this.vd=vd;this.beta=angd(vd,this.hd);this.slipK=nc?sp*Math.abs(Math.sin(this.beta)):0;this.sk=nc>1?clamp((Math.abs(this.beta)*57.3-7)/28,0,1)*clamp((sp/KMH-15)/30,0,1):0;this.dr=this.sk>.17?1:0;if(!this.dead)this.turbo(h,gf);
  /* in the air: ease back onto the wheels with the nose dipping along the flight, unless it was a crash that sent us up */
  if(nc<2){const k=this.tum>0?0:nc?9:15;if(k){this.ox+=(-uz*k-this.ox*3.2)*h;this.oz+=(ux*k-this.oz*3.2)*h;if(!nc&&hov>1.2){const e=clamp(this.vy/(sp+8)*.8,-.5,.3)-fy;this.ox-=lx*e*k*1.4*h;this.oz-=lz*e*k*1.4*h}}}else{const k=Math.exp(-(2.2+7*this.gut)*h);this.ox*=k;this.oz*=k}
  /* bodywork against the ground */
  if(this.y-this.gy<1.9&&(uy<.72||nc<2))for(const c of CORN){const rx=lx*c[0]+ux*c[1]+fx*c[2],ry=ly*c[0]+uy*c[1]+fy*c[2],rz=lz*c[0]+uz*c[1]+fz*c[2],g=ground(S,this.x+rx,this.z+rz,this.i),pen=g.h-(this.y+ry);if(pen>0&&pen<1.4){const b=this.touch(rx,ry,rz,0,1,0,.32,.42);this.y+=pen*.35;if(b>5&&EV.scrape)EV.scrape(this,b)}}
  /* wheels up: a little hop turns the car over again */
  if(uy<.42&&this.y-this.gy<1.7&&sp<7&&Math.abs(this.vy)<3){this.flipT+=h;if(this.flipT>.35){this.flipT=-.8;this.vy=7.6;const s=ly>0?-1:1,a=Math.acos(clamp(uy,-1,1))/.52;this.ox=fx*s*a;this.oy=0;this.oz=fz*s*a;this.tum=.34;EV.flip(this)}}else if(this.flipT>0)this.flipT=0;else if(this.flipT<0)this.flipT=Math.min(0,this.flipT+h);
  /* the rail along the edge of the course: a dead bounce and a good rub (Tofu's walls). It can be flown over, and has gaps where a jump leaves the road */
  const lim=Math.min(S.lL[this.i],S.lR[this.i]);this.wallT=Math.max(0,this.wallT-h);if(Math.abs(this.d)>lim-2.6&&hov<1.7&&!this.deck2){let mp=0,mx=0,mz=0,hit=0;for(let i=0;i<4;i++){const a=i%2?-.95:.95,b=i<2?1.6:-1.6,rx=lx*a+fx*b,rz=lz*a+fz*b,j=nearIdx(S,this.x+rx,this.z+rz,this.i),dx=this.x+rx-S.x[j],dz=this.z+rz-S.z[j],d=dx*S.tz[j]-dz*S.tx[j],l=d>0?S.lL[j]:S.lR[j],pen=Math.abs(d)-l;if(pen>0&&pen<1.3&&!(S.gate[j]&(d>0?1:2))){const s=d>0?-1:1,nx=S.tz[j]*s,nz=-S.tx[j]*s;hit=Math.max(hit,this.touch(rx,0,rz,nx,0,nz,.2,.3));if(pen>mp){mp=pen;mx=nx;mz=nz}}}
   if(mp>0){this.x+=mx*mp*.7;this.z+=mz*mp*.7;this.scr=.1;this.scx=mx;this.scz=mz;if(hit>2){if(hit>5)this.loose=Math.max(this.loose,Math.min(.5,hit*.03));if(this.wallT<=0){this.wallT=.16;EV.wall(this,hit,mx,mz)}}}}
  this.scr=Math.max(0,(this.scr||0)-h);if(Math.abs(this.d)>(this.d>0?S.lL:S.lR)[this.i]+1.4&&!this.deck2){if(nc)this.out+=h;else if(!this.out)this.out=.001}else this.out=0;
  /* move */
  const px=this.x,pz=this.z;this.x+=this.vx*h;this.y+=this.vy*h;this.z+=this.vz*h;const om=Math.hypot(this.ox,this.oy,this.oz);if(om>13){const k=13/om;this.ox*=k;this.oy*=k;this.oz*=k}qSpin(this.q,this.ox,this.oy,this.oz,h);this.rot();
  /* a rock face is a wall, not a hill */if(nc<3||this.out){const g=ground(S,this.x,this.z,this.i).h;if(g>this.y+.55){this.x=px;this.z=pz;const v=this.sp;this.vx*=-.24;this.vz*=-.24;this.gy=ground(S,px,pz,this.i).h;this.loose=Math.max(this.loose,.6);if(v>5&&this.wallT<=0){this.wallT=.2;const l=v||1;EV.wall(this,v,this.vx/l*4,this.vz/l*4)}}}
  if(this.y<this.gy+.12){this.y=this.gy+.12;if(this.vy<0)this.vy*=-.2}
  const ev=angd(this.hd,this.aim);for(let i=0;i<4;i++){const w=this.w[i];w.r=(w.r+(nc||this.bt>0?(this.sk>.3&&i>1?sp*1.35+6:this.vx*fx+this.vz*fz):sp)*h*2.1)%TAU;if(i<2)w.s+=(clamp(.5*ev-this.beta,-.62,.62)-w.s)*Math.min(1,h*16)}
 }
}
/* car against car: three balls each. The deepest pair does the talking */
function crash(a,b){if(a.rd||b.rd||a.lift||b.lift||a.gh>0||b.gh>0)return;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;if(dx*dx+dy*dy+dz*dz>(a.rad||2.75)**2*4)return;const ka=a.sz||1,kb=b.sz||1;let best=0,bn=null;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const p=i*1.02*ka,q=j*1.02*kb,X=dx+b.R[2]*q-a.R[2]*p,Y=dy+b.R[5]*q-a.R[5]*p+(kb-ka)*.4,Z=dz+b.R[8]*q-a.R[8]*p,l=Math.hypot(X,Y,Z),pen=(ka+kb)*1.0-l;if(pen>best){best=pen;bn=[X/(l||1),Y/(l||1),Z/(l||1),p,q]}}
 if(!bn)return;let [nx,ny,nz,p,q]=bn;ny*=.55;{const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l}const mt=a.im+b.im,sa=best*.62*a.im/mt,sb=best*.62*b.im/mt;a.x-=nx*sa;a.z-=nz*sa;b.x+=nx*sb;b.z+=nz*sb;if(Math.abs(ny)>.3){a.y-=ny*sa*.5;b.y+=ny*sb*.5}
 const rax=a.R[2]*p+nx*ka,ray=a.R[5]*p,raz=a.R[8]*p+nz*ka,rbx=b.R[2]*q-nx*kb,rby=b.R[5]*q,rbz=b.R[8]*q-nz*kb,vx=b.vx+b.oy*rbz-b.oz*rby-a.vx-a.oy*raz+a.oz*ray,vy=b.vy+b.oz*rbx-b.ox*rbz-a.vy-a.oz*rax+a.ox*raz,vz=b.vz+b.ox*rby-b.oy*rbx-a.vz-a.ox*ray+a.oy*rax,vn=vx*nx+vy*ny+vz*nz;if(vn>=0)return;
 const e=vn<-2?.4:.1,J=-(1+e)*vn/(a.give(rax,ray,raz,nx,ny,nz)+b.give(rbx,rby,rbz,nx,ny,nz));a.push(rax,ray*.3,raz,-nx*J,-ny*J,-nz*J);b.push(rbx,rby*.3,rbz,nx*J,ny*J,nz*J);EV.bump(a,b,-vn,nx,nz,J)}

/* ---------- drivers: one kind for every car, holding the same stick as you. They follow a line down the road, ask for the slide its next bend needs and swing early (Tofu's DtDriver) ---------- */
const newAI=o=>Object.assign({sk:.9,ag:.4,wob:.3,ph:rnd(0,99),off:0,stuck:0,tv:0},o),handW=a=>lerp(11,18,clamp(a.sk,0,1));
/* the thumb slides round the ring like a real one: it eases after what it wants and never snaps */
function thumb(c,want,dt){const a=c.ai,w=handW(a),I=c.in;if(a.th===undefined||c.loose>.6){a.th=c.vd;a.tv=0}for(let n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;n--;){const e=angd(a.th,want);a.tv=clamp(a.tv+clamp(w*w*e-2*w*a.tv,-120,120)*h,-10,10);a.th+=a.tv*h}I.x=Math.sin(a.th);I.z=Math.cos(a.th)}
/* where the stick must point, off the path, for the path to bend by bd (rad a metre): the slide that pulls that hard, led by the nose's and the thumb's delay */
function swing(c,bd){const st=c.st,v=c.sp,n=clamp(v*v*Math.abs(bd)/(st.grip*c.kG*(c.wet>0?.62:1)*(1+GHOOK*c.gut)),0,1);return clamp(Math.sign(bd)*HP*Math.pow(n,1/st.hold)+(2*st.yaw/st.hand+2/handW(c.ai))*v*bd*.7,-2.4,2.4)}
/* chase a point */
function steerTo(c,x,z,dt){const dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz)||1,to=Math.atan2(dx,dz);thumb(c,c.sp<5?to:c.vd+swing(c,2*Math.sin(clamp(angd(c.vd,to),-1.5,1.5))/Math.max(l,4)),dt)}
/* q: how good they are right now (see 14-0-form.js). It decides how late they brake, how clean their line is, how soon they are back on the power, when they burn their nitro, whether they use a slipstream, close a door,
   dare a short cut, and how often something simply goes wrong. Whoever has no q (you, the police, the bosses) knows it all */
function drive(c,S,dt,cars){const a=c.ai,I=c.in,sp=c.sp,n=S.n,i=c.i,st=c.st,qk=a.q===undefined?1:a.q,er=a.err;a.ph+=dt;I.br=0;I.h=1;I.th=1;if(S.rides.length&&rideAim(c,S,dt))return;const hw=handW(a),mom=st.mom*c.kM,lag=2*st.yaw/st.hand,lead=.14+.5*mom+1/hw,gs=Math.sqrt(c.kW*st.grip/(68*MS))*(er===1?1.34:er===2?.74:1);
 /* how fast can the next stretch be taken, and where is the next bend */
 let vt=99,cn=0;for(let j=i,m=Math.min(n-1,i+Math.round((8+sp*1.3)/DS));j<m;j++){const gap=(j-i)*DS,l=S.vs[j]*a.sk*gs*(c.pace||1)*(c.hook&&S.gut[j]?1.3:1)*/* slippery ground is something one has to learn */(qk<1&&SURF[S.sf[j]].g<.85?1+.1*(1-qk):1),v=Math.sqrt(l*l+17*Math.max(0,gap-3));if(v<vt)vt=v;if(!cn&&Math.abs(S.lk[j])>.014&&gap<8+sp*.7)cn=Math.sign(S.lk[j])}
 /* a bend comes up: does it work out this time? 1 too late on the brakes, 2 far too early, 3 the nitro goes off in the middle of it. And coming out of it, the unsure ones wait before they put their foot down */
 if(cn!==(a.cn||0)){if(cn){a.err=a.slip&&chance(a.slip)?pick([1,1,2,2,3]):0;if(a.err===3&&c.ch>.25&&chance(.7)){a.lift=.12;a.err=1}}else{a.err=0;a.hes=(1-qk)*.75}a.cn=cn}if(a.hes>0){a.hes-=dt;I.th=.45}
 /* a crossing ahead, and somebody else about to use it: the careful ones lift */if(S.circ&&cars){const q=S.circ.xs.find(u=>u.i>i);if(q&&(q.i-i)*DS<34){const t=(q.i-i)*DS/Math.max(6,sp),k='x'+q.i;if(a[k]===undefined)a[k]=chance(a.sk*.8)?1:0;if(a[k])for(const o of cars){if(o===c||o.dead)continue;const u=S.circ.xs.find(v=>v.i>o.i-2);if(u&&u.w===q.w&&u.t!==q.t){const t2=(u.i-o.i)*DS/Math.max(6,o.sp);if(Math.abs(t-t2)<.34&&t2<1.5){vt=Math.min(vt,sp*.72);break}}}}}
 /* where on the road: the line, room for others, round what lies there, and a shortcut if it dares */
 const ti=Math.min(n-2,i+Math.round((5+sp*.5)/DS));let want=0,sh=null;if(cars)for(const o of cars){if(o===c||o.dead||Math.abs(o.y-c.y)>2.5)continue;let ds=o.s-c.s;if(S.circ&&o.pk){const L=S.circ.n1*DS;ds-=Math.round(ds/L)*L}if(c.me&&(o.boss||o.cop)){/* autopilot picks fights with these */if(ds>0&&ds<26){want=o.d-S.line[ti];a.ram=.3}continue}if(qk>.45&&qk<=1&&!c.me&&ds>7&&ds<23&&!cn&&Math.abs(o.d-c.d)<4.5&&!o.on){/* sit in the hole he makes in the air, and pull out late */want=(o.d-S.line[ti])*Math.min(1,(qk-.35)*2.2);continue}if(ds<-2.5&&ds>-13&&o.me&&a.q>.62&&o.sp>sp-1.5&&!cn){/* one move to close the door, no more */if((a.dfT||0)<a.ph){a.dfT=a.ph+4.5;a.dfD=clamp(o.d-c.d,-1.6,1.6)}if(a.dfT-a.ph>2.6)want+=a.dfD;continue}
   if(ds>0&&ds<(qk>.45&&!c.me?5+sp*.14:10+sp*.25)&&sp>o.sp-3){const g=S.line[ti]+want-o.d;if(Math.abs(g)<2.5)want=o.d+(c.d>o.d?1:-1)*2.7-S.line[ti]}else if(Math.abs(ds)<3.6&&Math.abs(o.d-c.d)<2.8)want+=(c.d>o.d?1:-1)*(o.me&&chance(a.ag)?-1.9:1)}
 want+=Math.sin(a.ph*.5+c.id*2)*a.wob;/* far ahead and bored: big lazy swerves for the crowd */if(a.show>0){want+=Math.sin(a.ph*2.4)*1.7;I.th=Math.min(I.th,.72)}if(S.haz&&qk>.2)for(const z of S.haz){const ds=z.s-c.s,g=S.line[ti]+want;if(ds>-2&&ds<14+sp*.7&&Math.abs(g-z.d)<z.r+1.4)want=z.d+(c.d>z.d?1:-1)*(z.r+1.6)-S.line[ti]}
 a.off=damp(a.off,want,a.sk*4.2,dt);
 if(S.cuts)for(const q of S.cuts){const go=a['q'+q.id];if(c.i>q.a-24&&c.i<q.a+2){if(go===undefined)a['q'+q.id]=chance(c.me?.9:(a.dare||0))&&c.hp>st.hp*.3?1:0;else if(go)sh=q}else if(go&&c.airT<.1&&c.deck2===q)sh=q}
 if(sh){/* straight at the lip, flat out */const u=(c.x-sh.x)*sh.tx+(c.z-sh.z)*sh.tz+6+sp*.26;steerTo(c,sh.x+sh.tx*u,sh.z+sh.tz*u,dt);if(c.ch>.25&&u>4)I.h=0;return}
 if(!c.nc){/* flying: lean towards the road below and line the nose up with it */const p=onRoad(S,Math.min(S.len-6,c.s+14),0),e=Math.atan2(p.x-c.x,p.z-c.z);thumb(c,S.h[Math.min(n-1,i+5)]+clamp(angd(S.h[Math.min(n-1,i+5)],e),-.7,.7),dt);return}
 /* in the gutter: the tail out a little, straight again before it ends. The nitro waits for the way out (Tofu's too) */
 if(c.held){let k=i;while(k<n-1&&k<i+12&&S.gut[k]===c.gsd)k++;thumb(c,S.h[Math.min(n-1,i+1)]+c.gsd*((k-i)*DS>5+sp*.3?.42:0),dt);return}
 /* look where the slide asked for now will have taken hold; steer the path back onto the line there */
 const tr=c.vd,v=Math.max(sp,.1),w=c.lat/Math.max(v,3*MS),mid=tr+w*lead*.5,x=c.x+Math.sin(mid)*v*lead,z=c.z+Math.cos(mid)*v*lead,ip=nearIdx(S,x,z,i+Math.round(v*lead/DS)),q=(x-S.x[ip])*S.tz[ip]-(z-S.z[ip])*S.tx[ip],W=S.W[ip],gg=S.gut[ip];let hi=W-1.05,lo=-hi;/* nobody but you puts a wheel in a gutter */if(gg&&!c.hook)gg>0?hi=W-2.9:lo=2.9-W;let goal=clamp(S.line[ip]+a.off,lo,hi);if(gg&&c.hook&&Math.abs(want)<1)goal=gg*(W-GIN+GWD/2-TX);
 const hd=S.lh[ip]+Math.atan2(.746/(lag+mom+2/hw)*(goal-q),Math.max(v,5*MS)),bd=S.lk[ip]*(1-(1-a.sk)*.3)+angd(tr+w*lead,hd)/(Math.max(v,5*MS)*.533);let cmd=swing(c,bd);
 /* too fast for what comes: throw it in early */const over=(sp-vt-1.2)/5;if(over>0&&cn&&(cn*cmd>0||Math.abs(cmd)<.2)){const b=cn*lerp(.5,1.25,Math.min(1,over));if(Math.abs(b)>Math.abs(cmd))cmd=b}
 if(sp>vt+.8)I.br=clamp((sp-vt)/5,0,1)*.7;
 if(sp<4)thumb(c,S.lh[Math.min(n-1,i+3)]-clamp((c.d-S.line[i])*.12,-.5,.5),dt);else thumb(c,tr+cmd+Math.sin(a.ph*2.3)*a.wob*.05,dt);
 /* let the nitro go once it is worth it and the road is straight, or when there is somebody to ram */
 if(a.lift>0){a.lift-=dt;I.h=0}else if(c.ch>(a.ram>0?.25:qk<1?lerp(.27,.6,qk):.4)&&Math.abs(c.beta)<.24&&!cn&&sp<st.vmax*1.05){/* good ones fire it the moment the road is straight, the others remember it some time later */a.wait=(a.wait||0)+dt;if(a.wait>=(1-qk)*1.5){a.lift=.12;a.wait=0}}else a.wait=0;if(a.ram>0)a.ram-=dt;
 if(sp<2.2&&c.nc>1)a.stuck+=dt;else a.stuck=Math.max(0,a.stuck-dt*2)}
