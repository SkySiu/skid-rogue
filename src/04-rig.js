/* ---------- drawing a car: body, wheels on their springs, driver, ears, scarf ---------- */
/* a set is one group of batches; the race has one, the garage and the card previews share another */
class CarSet{
 /* sil: every car in it gets one line round the whole shape */constructor(n,sil){this.n=n;this.b={};this.all=[];this.sil=sil}
 /* in a race all cars share one plain shape for their shadows (see SHADG); only what floats away from its car keeps its own (sh:2) */get(k,geo,cap,o){let q=this.b[k];if(!q){const was=SC,one=this.sil&&o.ink!==0;SC=this.sc||null;q=this.b[k]=new Batch(geo(),cap,this.sil?Object.assign({},o,{thin:one?1:0,sh:o.sh===2||k==='shad'?1:0}):o);SC=was;this.all.push(q);if(one)SIL.join(q)}return q}
 begin(){for(const q of this.all)q.n=0}
 end(){for(const q of this.all)q.end()}
}
const GEO={};/* finished models, built the first time they are needed */
const G1=(k,f)=>GEO[k]||(GEO[k]=f());
const lite=(on,f)=>{const w=LOD;LOD=on?1:0;const g=f();LOD=w;return g};
/* every vertex of these belongs to piece n */
const piece=(gs,n)=>{gs=[gs].flat(9);for(const g of gs){const s=g.attributes.sn;for(let i=0;i<s.count;i++)s.setW(i,n)}return gs};
/* body, front bumper, wing and shelf in one model. Which of them are on is told with each copy */
const bodyGeo=(k,hi)=>G1((hi?'H':'')+k+'all',()=>lite(!hi,()=>{const C=CARS[k],M=MNT[k];return merge(put([C.b(),piece(C.bf(),5),piece(C.sp(),6),M?piece(k==='bin'?[P(rb(1.86,.1,1.1,.04),'B',0,M.shelf[0]-.05,M.shelf[1]),P(rb(.5,.08,.14,.03),STL,0,M.shelf[0]-.02,M.shelf[1]-.58)]:shelf(...M.shelf),7):[]],0,-CH,0))}));
/* head and both ears in one */
const hatGeo=(k,hi)=>G1((hi?'d':'dL')+k+'he',()=>lite(!hi,()=>merge([DRV[k].h(),piece(DRV[k].e(),8),piece(DRV[k].e(),9)])));
/* what every car's shadow looks like: a body, wheels, a head with ears */
const SHADG=()=>merge([P(bend(bx(2.1,.94,3.46,3,1,3),(x,y,z)=>[x*(Math.abs(z)>1.6?.86:1),y,z*(Math.abs(x)>1?.93:1)]),INK,0,.73-CH,0),P(bx(1.6,.4,1.2),INK,0,1.38-CH,-.1),...[[.86,1.08],[-.86,1.08],[.86,-1.08],[-.86,-1.08]].map(q=>P(bx(.42,.7,.8),INK,q[0],.4-CH,q[1])),P(sp(.52,8,6),INK,0,1.88-CH,-.24),two(s=>P(sp(.18,6,5),INK,s*.38,2.34-CH,-.26)),P(bx(1.72,.16,.46),INK,0,1.6-CH,-1.56)]);
const headGeo=(k,p,hi)=>G1((hi?'d':'dL')+k+p,()=>lite(!hi,()=>merge(DRV[k][p]())));
const SHADESG=merge([two(s=>[P(rb(.36,.22,.1,.06),BLK,s*.21,0,0),P(bend(bx(.05,.14,.02),(x,y,z)=>[x+y*.5,y,z]),'#8fd8ff',s*.21+.05,.01,.055,0,0,0,0),P(rb(.05,.05,.36,.02),BLK,s*.42,.04,-.16)]),P(rb(.14,.06,.07,.02),BLK,0,.05,0)]),/* a strip of cloth that follows the shape of a head: a tube without lids, squared off */BANDG=merge([P(bend(new THREE.CylinderGeometry(1,1,.15,30,1,true),(x,y,z)=>{const e=1/Math.pow(Math.pow(Math.abs(x)/.5,4.4)+Math.pow(Math.abs(z)/.442,4.4),1/4.4)*(y>0?.955:1.02);return[x*e,y,z*e]}),'#ff4757',0,0,0,0,0,0,0),P(rb(.17,.17,.1,.05),'#d8323f',0,0,-.45)]),BANDT=merge([P(rb(.13,.05,.5,.02),'#ff4757',0,-.03,-.24)]);
const _b=M34(),_c=M34(),_l=M34(),_h=M34(),_t=M34(),_u=M34();
/* something flat lying on tilted ground: a is which way it is turned, g the tilt */
const lie=(o,x,y,z,a,g,s)=>{const c=Math.cos(a),n=Math.sin(a);return mE(o,x,y,z,-Math.atan(g[0]*n+g[1]*c),a,Math.atan(g[0]*c-g[1]*n),s)};
/* segment from a to b, model lies along -z */
function mSeg(o,ax,ay,az,bx,by,bz,sx,sy,sz){let x=ax-bx,y=ay-by,z=az-bz;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let rx=z,rz=-x;const h=Math.hypot(rx,rz)||1;rx/=h;rz/=h;const ux=y*rz,uy=z*rx-x*rz,uz=-y*rx;
 o[0]=rx*sx;o[1]=ux*sy;o[2]=x*sz;o[3]=ax;o[4]=0;o[5]=uy*sy;o[6]=y*sz;o[7]=ay;o[8]=rz*sx;o[9]=uz*sy;o[10]=z*sz;o[11]=az;return o}

/* everything about a car that only the eye cares about. The race fills in what it knows, the rest keeps itself alive */
const newLook=()=>({sq:0,sqv:0,tp:0,tpv:0,tr:0,trv:0,hy:0,hp:0,hr:0,hpv:0,hrv:0,hty:0,ear:[0,0],earv:[0,0],blink:rnd(1,4),face:'o',ft:0,fl:0,wob:0,sc:null,tail:null,bounce:0,yaw0:0,spd:0,grow:1,shk:0,cs:0,csv:0,yw:0});
/* springs: head and ears lean against acceleration (ax sideways, az forward), the body squashes */
function lookTick(L,ax,az,dt){dt=Math.min(dt,.033);
 L.sqv+=(-L.sq*320-L.sqv*17)*dt;L.sq=clamp(L.sq+L.sqv*dt,-.45,.4);
 L.hpv+=(clamp(-az*.018,-.42,.42)-L.hp)*150*dt-L.hpv*13*dt;L.hp+=L.hpv*dt;L.hrv+=(clamp(ax*.018,-.5,.5)-L.hr)*150*dt-L.hrv*13*dt;L.hr+=L.hrv*dt;L.hy=damp(L.hy,L.hty,9,dt);
 for(let i=0;i<2;i++){const t=clamp(-az*.03-L.spd*.016-L.hpv*.05,-1.25,.9);L.earv[i]+=((t-L.ear[i])*(120+i*14)-L.earv[i]*7.5)*dt;L.ear[i]=clamp(L.ear[i]+L.earv[i]*dt,-1.5,1.3)}
 L.blink-=dt;if(L.blink<-.11)L.blink=rnd(1.4,4.5);if(L.ft>0&&(L.ft-=dt)<=0)L.face='o'}
/* soft suspension. The body rolls onto its outside wheels as the tail steps out, swings past its mark and settles; flick the slide round and it rocks right over to the other side.
   roll: where it wants to lean (left side up is positive), pit: nose up (negative) under power, down when the slide brakes. Tofu's spring, a little looser */
const RDAMP=.3,PDAMP=.42;
function leanTick(L,roll,pit,dt,w){const RHZ=1.75*TAU/Math.sqrt(w||1),PHZ=2.4*TAU/Math.sqrt(w||1);for(let n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;n--;){L.trv+=(RHZ*RHZ*(roll-L.tr)-2*RDAMP*RHZ*L.trv)*h;L.tr=clamp(L.tr+L.trv*h,-.5,.5);L.tpv+=(PHZ*PHZ*(pit-L.tp)-2*PDAMP*PHZ*L.tpv)*h;L.tp=clamp(L.tp+L.tpv*h,-.3,.2)}}
/* a ribbon or a tail: points that follow their anchor and trail behind the wind */
function chain(a,n,len,x,y,z,wx,wy,wz,stiff,dt){if(!a){a=[];for(let i=0;i<=n;i++)a.push([x,y,z-i*len,0,0,0])}const p0=a[0];if(Math.hypot(p0[0]-x,p0[1]-y,p0[2]-z)>5)for(const p of a){p[0]=x;p[1]=y;p[2]=z}p0[0]=x;p0[1]=y;p0[2]=z;const d=Math.exp(-9*dt);
 for(let i=1;i<=n;i++){const p=a[i],q=a[i-1];for(let k=0;k<3;k++){p[k+3]=(p[k+3]+[wx,wy,wz][k]*stiff*dt)*d;p[k]+=p[k+3]*dt}let ex=p[0]-q[0],ey=p[1]-q[1],ez=p[2]-q[2];const l=Math.hypot(ex,ey,ez)||1,k=len/l;const ox=p[0],oy=p[1],oz=p[2];p[0]=q[0]+ex*k;p[1]=q[1]+ey*k;p[2]=q[2]+ez*k;if(dt>0){p[3]+=(p[0]-ox)/dt*.12;p[4]+=(p[1]-oy)/dt*.12;p[5]+=(p[2]-oz)/dt*.12}}return a}

/* wheel i of a car, at x y z on it, wd wide, r high. A buckled one (14-1-harm.js) leans in at the top and staggers round: the front one on the side that was hit, and half as much the one across from it */
function wheelM(o,c,i,x,y,z,wd,r){const w=c.w[i],h=c.lame||0,e=i%2?-1:1,q=h&&h*(i===(c.bent>0?0:1)?1:i===(c.bent>0?3:2)?.5:0);if(!q)return mE(o,x,y,z,w.r,w.s,0,wd,r,r);mE(_u,x+e*.07*q,y,z,0,w.s+e*q*(.08+.16*Math.cos(c.lph)),e*q*(.2+.24*Math.sin(c.lph)));mE(_h,0,0,0,w.r,0,0,wd,r,r);return mMul(o,_u,_h)}
/* c: k model, drv driver, A B paints, x y z q, L look, w wheels [{c travel, s steer, r spin}], gy gx gz ground, off {bf,sp} parts lost, own parts */
function drawCar(S,c,dt){const D=CARS[c.k],V=DRV[c.drv],L=c.L,W=D.wh,A=c.A,B=c.B,f=L.fl,g=c.gy||0,gx=c.gx||0,gz=c.gz||0,n=S.n,G=L.grow,/* your own car is made with more care */hi=S.hi||(c.me&&!ECO?1:0),K=hi&&!S.hi?'+':'';
 const q=L.sq,/* a rough road rattles through everything */sk=L.shk||0,wb=Math.sin(U.T.value*38+c.x)*L.wob*.012+(sk?Math.sin(U.T.value*67+c.sp*.3)*sk*.02:0),/* what sticks to it */dirt=c.mud||c.snw?2*(Math.round((c.mud||0)*7)+8*Math.round((c.snw||0)*7)):0;mQ(_b,c.x,c.y,c.z,c.q);if(G!==1){mE(_l,0,(G-1)*CH,0,0,0,0,G);mMul(_c,_b,_l);_b.set(_c)}/* a battered car waddles */if(L.yw){mE(_l,0,0,0,0,L.yw,0);mMul(_c,_b,_l);_b.set(_c)}
 /* part of the lean lifts the inside wheels: the whole car tips over the outside pair */if(Math.abs(L.tr)>.01){const k=L.tr*.3,px=k>0?-W.x:W.x,e=Math.cos(k),v=Math.sin(k);mE(_l,px-e*px-v*CH,-CH-v*px+e*CH,0,0,0,k);mMul(_c,_b,_l);_b.set(_c)}
 mE(_l,0,q*.3+wb+Math.abs(L.tr)*.3-(c.sag||0),0,L.tp,0,L.tr*.78,1-q*.45,1+q,1-q*.3);mMul(_c,_b,_l);
 /* a ghost: only the wheels show under the sheet, that is drawn with the parts */const cov=c.cov;
 const load=c.deck&&c.deck.length&&MNT[c.k],lost=c.off||0;/* something to carry? Then the wing makes way for a shelf. A plough takes the place of the bumper */if(!cov)S.get(K+'b'+c.k,()=>bodyGeo(c.k,hi),n,{sh:1,push:.2,part:1}).add(_c,A,B,Math.min(f,.98)+dirt,g,gx,gz,(lost.bf||c.parts&&c.parts.plow?0:1)+(load?4:lost.sp?0:2)+patOf(c)+dentOf(c));
 if(S.sil&&!cov){const M=CARS[c.k],w=(M.wh.x+.07)/.93,l=(M.nose-M.rear)/3.44;mE(_l,0,0,0,0,0,0,w,1,l);mMul(_t,_c,_l);const b=S.get('shad',SHADG,40,{ink:0,sh:1,hid:1});b.add(_t,A,B,0,g,gx,gz);if(load&&c.pile){/* and a box for the load */const h=.35+c.pile.h*.5;mE(_l,0,load.shelf[0]-CH+c.pile.h*.45-.1,load.shelf[1]+.24,0,0,0,.8,h,.24);mMul(_t,_c,_l);b.add(_t,A,B,0,g,gx,gz)}}
 const wh=S.get(K+'wheel',()=>G1(hi?'wheel':'wheelL',()=>lite(!hi,wheelG)),n*4+8,{sh:1,push:.1}),fat=1+(c.fat||0)*.16;
 for(let i=0;i<4;i++){const w=c.w[i],front=i<2,r=(front?W.r:W.rb||W.r)*(1+(c.fat||0)*.05),wd=(front?W.w:W.wb||W.w)*fat;if(w.off)continue;wheelM(_l,c,i,(i%2?-1:1)*(W.x+(fat-1)*.14),(front?W.r:W.rb||W.r)-CH-w.c+(sk?Math.max(0,Math.sin(U.T.value*71+i*2.1))*sk*.05:0),front?W.f:W.b,wd,r);mMul(_t,_b,_l);wh.add(_t,A,B,f,g,gx,gz)}
 if(cov)return;
 if(D.cop){const t=(U.T.value*5+c.x)%2<1,on=[[1,.2,.28],[.2,.45,1]],dk=[.22,.16,.3];for(let i=0;i<2;i++){mE(_l,0,1.74-CH,-.9,0,0,0);mMul(_t,_c,_l);S.get('lb'+i,()=>LBARG[i],n,{}).add(_t,A,(i?!t:t)?on[i]:dk,f)}}
 if(c.empty)return;
 /* driver */
 const s=D.seat,hs=.98+(c.big||0);mE(_l,s[0],s[1]+.3-CH+q*.25,s[2],L.hp*.5,L.hy*.25,L.hr*.5);mMul(_t,_c,_l);const sB=rgb(c.shirt||V.s);S.get('bust',()=>BUSTG,n,{sh:1}).add(_t,A,sB,f,g,gx,gz);
 mE(_l,s[0]-L.hr*.16,s[1]+.42-CH+q*.5+Math.abs(L.hy)*.02,s[2]+L.hp*.14,L.hp,L.hy,L.hr,hs*(1-q*.3),hs*(1+q*.6),hs);mMul(_h,_c,_l);
 const E=V.ear,er=i=>Math.round((clamp(L.ear[i],-1.9,1.9)+2)*100);S.get(K+'hd'+c.drv,()=>hatGeo(c.drv,hi),n,{sh:1,push:.16,part:1,pv:E}).add(_h,A,sB,f,g,gx,gz,er(0)*1000+er(1));
 if(V.eye){const e=V.eye,k=L.ft>0?L.face:L.blink<0?'g':'o',b=S.get('y'+k,()=>EYES[k],n*2,{ink:0});for(const m of [1,-1]){mE(_l,e[0]*m,e[1],e[2],0,0,0);mMul(_t,_h,_l);b.add(_t,0,0,f)}}
 /* how he drives today can be seen: 1 sunglasses, no hurry at all, 2 a headband, now he means it */if(c.cool){L.csv=(L.csv||0)+((1-L.cs)*240-(L.csv||0)*14)*Math.min(.033,dt||0);L.cs=clamp(L.cs+L.csv*Math.min(.033,dt||0),0,1.4);const e=V.eye||[.2,.52,.46],k=Math.max(.01,L.cs);if(c.cool===1){mE(_l,0,e[1]+.02+(1-k)*.5,e[2]+.07,-(1-k)*1.2,0,0,k);mMul(_t,_h,_l);S.get('shades',()=>SHADESG,n,{push:.06}).add(_t,0,0,f,g,gx,gz)}else{const y=V.eye?.665:.5;mE(_l,0,y,0,0,0,0,k);mMul(_t,_h,_l);S.get('band',()=>BANDG,n,{push:.06}).add(_t,0,0,f,g,gx,gz);for(const m of [1,-1]){mE(_l,m*.07,y,-.45,.5+Math.sin(U.T.value*13+m)*.35,m*.35+Math.sin(U.T.value*11+m*2)*.3,0,k);mMul(_t,_h,_l);S.get('bandt',()=>BANDT,n*2,{push:.05}).add(_t,0,0,f,g,gx,gz)}}}
 /* scarf in the driver's colour, tail if there is one: both blow behind */
 if(dt!==undefined){const p=mPt(_c,s[0],s[1]+.34-CH,s[2]-.26),v=[(c.vx||0),(c.vy||0),(c.vz||0)],bk=[-_c[2],-_c[6],-_c[10]],t=U.T.value*11+c.x,fl=Math.min(1,L.spd/10);L.sc=chain(L.sc,3,.3,p[0],p[1],p[2],-v[0]*3+bk[0]*30+Math.sin(t)*46*fl,-20-v[1]*2+34*fl+Math.sin(t*1.3)*26*fl,-v[2]*3+bk[2]*30+Math.cos(t)*46*fl,1,dt);
  if(V.tail){const o=load?[-.98,D.tl[1]-.1,load.shelf[1]]:D.tl,e=mPt(_c,o[0],o[1]+.1-CH,o[2]);L.tail=chain(L.tail,4,.3,e[0],e[1],e[2],bk[0]*70-v[0]*1.5+Math.sin(t*.5)*50,95,bk[2]*70-v[2]*1.5+Math.cos(t*.5)*50,1,dt)}}
 if(L.sc){const b=S.get('scarf',()=>SCARFG,n*3,{sh:1,push:.05});for(let i=0;i<(load?1:3);i++){const a=L.sc[i],e=L.sc[i+1];mSeg(_u,a[0],a[1],a[2],e[0],e[1],e[2],1.15-i*.18,1,1);b.add(_u,A,sB,f,g,gx,gz)}}
 if(V.tail&&L.tail){const b=S.get('tail',()=>TSEG,n*4,{sh:1,push:.12});for(let i=0;i<4;i++){const a=L.tail[i],e=L.tail[i+1],w=V.tail===1?.72:[.9,1.3,1.35,.95][i];mSeg(_u,a[0],a[1],a[2],e[0],e[1],e[2],w,w,1.12);b.add(_u,TAILG[V.tail][i],0,f,g,gx,gz)}}}
