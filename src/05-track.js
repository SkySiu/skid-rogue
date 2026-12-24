/* ---------- stages: a road is a row of points two metres apart, made from bends the way a rally route is described ----------
   i: point number, s: metres along the road, d: metres to the side (left is positive). The road always runs down the screen and down the mountain, as in Drifting Tofu.
   Set pieces on the way: 'cut', the road ends at a cliff and goes on below; 'loop', a long way round with a jump straight across; 'ring' and 'cork', a loop and a corkscrew (05-1-ride.js). Nothing here draws. */
const DS=2,ROADY=.16;
/* the gutter: a channel of cast concrete sunk along the inside of a tight corner. Going outwards from the road: a lip, the trough, and a second lip that stands a little proud.
   It begins GIN metres inside the road's edge and is GWD wide, lips GLP, floor GUTD down. At both ends lies a grate, then the floor drops away */
const GIN=1,GLP=.28,GUTD=.46,GWD=GIN+.95,GUP=.07;
/* how high its surface lies against the road, x metres out from where it begins, with g of the full depth */
const gutY=(x,g)=>x<GLP?0:x<GLP+.1?-GUTD*g*(x-GLP)*10:x<GWD-GLP-.1?-GUTD*g:x<GWD-GLP?-GUTD*g+(GUTD*g+GUP*g)*(x-GWD+GLP+.1)*10:GUP*g;
/* rk rk2: rock faces, gr: how steeply the road falls */
const BIOME={
 maple:{n:'MAPLE PASS',kind:0,gr:.052,rk:'#a8735c',rk2:'#8a5a4b',gnd:'#b98f4c',gn2:'#ab8142',tick:'#8c6534',sho:'#8d6046',road:'#59658c',rd2:'#626f98',jnt:'#465176',mark:'#ece7f7',k1:'#ff4757',k2:'#f4efe0',skirt:'#6d3040',fog:'#dba06a',fall:['#ff8a3d','#e0484f','#ffc93c','#d9702a'],dust:'#e6dcef',grass:.72,mus:'maple',water:'#3f8fc4',wat2:'#5fb4e0',bank:'#6d4a3d',lake:1},
 meadow:{n:'CLOVER DOWNS',kind:0,gr:.026,rk:'#a7906f',rk2:'#87705a',gnd:'#5d9f68',gn2:'#52925f',tick:'#3f7a50',sho:'#b08a58',road:'#5b6a91',rd2:'#65749c',jnt:'#48557a',mark:'#ece7f7',k1:'#ff4757',k2:'#f4efe0',skirt:'#6d3040',fog:'#8fcbd0',fall:['#ffb3d1','#ff8fc0','#ffe0ee'],dust:'#e6dcef',grass:.7,mus:'meadow',water:'#3f8fd0',wat2:'#68b8ee',bank:'#7a5a40',lake:1},
 coast:{n:'COPPER COAST',kind:0,gr:.03,rk:'#d29a66',rk2:'#b27c50',gnd:'#e2be80',gn2:'#d6ae6d',tick:'#bb8f55',sho:'#efd6a2',road:'#6a6d9a',rd2:'#7578a6',jnt:'#565984',mark:'#fff6df',k1:'#ff6b57',k2:'#fff3df',skirt:'#7d4552',fog:'#a5dde6',fall:['#ff8fc0','#ffffff'],dust:'#efe3cd',grass:.66,mus:'coast',water:'#2fa9b8',wat2:'#5fd0d0',bank:'#c49a62',sea:1},
 canyon:{n:'RATTLE CANYON',kind:1,gr:.044,rk:'#b65f42',rk2:'#944a34',gnd:'#cc7c52',gn2:'#bd6d46',tick:'#99502f',sho:'#b9653f',road:'#e2a566',rd2:'#e9b176',jnt:'#c98a4e',mark:'#f4d9a8',k1:'#c1693f',k2:'#c1693f',skirt:'#7d3f2d',fog:'#efb48a',fall:['#e9b176'],dust:'#f0cfa0',grass:.7,mus:'canyon',water:'#3f9fb0',wat2:'#6cc6cc',bank:'#8a4630',lake:.5},
 frost:{n:'FROSTBITE PEAK',kind:2,gr:.056,rk:'#93a9d0',rk2:'#7389b6',gnd:'#cddcf2',gn2:'#bccfec',tick:'#9bb3da',sho:'#dfe9f8',road:'#86a3d3',rd2:'#93afdc',jnt:'#a9c1e6',mark:'#ffffff',k1:'#ff4757',k2:'#ffffff',skirt:'#5d76a8',fog:'#dbe6f7',fall:['#ffffff'],dust:'#ffffff',grass:.6,snow:1,mus:'frost',water:'#4f93cf',wat2:'#bfe0f7',bank:'#7f9ac6',lake:1},
 harbour:{n:'NEON HARBOUR',kind:0,gr:.022,rk:'#6d7399',rk2:'#565c82',gnd:'#3b466e',gn2:'#424e79',tick:'#2d3658',sho:'#4a4a78',road:'#4c5a86',rd2:'#566492',jnt:'#3b4770',mark:'#ffd23f',k1:'#ffd23f',k2:'#2b2440',skirt:'#2b2440',fog:'#1c1733',fall:[],dust:'#cfd6f0',grass:.8,slip:.86,rain:1,night:1,mus:'harbour',water:'#22507f',wat2:'#3f86b8',bank:'#2b2440',sea:1}};

/* the same place on another day: laid over a region's own settings */
const WX={clear:{},
 dusk:{wx:'DUSK',tint:'#ffd2ae',fogk:['#e08a6a',.62],long:1.75},
 rain:{wx:'RAIN',tint:'#bcc6e8',fogk:['#6f7fae',.6],rain:1,wetr:1,slk:.86},
 /* cover: a white blanket over everything that is not swept or driven on */
 snow:{wx:'SNOW',tint:'#eef1ff',fogk:['#dfe8f8',.72],snow:1,cover:1,long:1.3},
 night:{wx:'NIGHT',tint:'#8c93dc',fogk:['#1d2148',.86],night:1,long:1.2}};
const mixC=(a,b,k)=>{const p=q=>[1,3,5].map(i=>parseInt(q.substr(i,2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};

/* a closed circuit that crosses itself: a figure of eight, or a chain of three loops with two crossings. It is laid out flat, then unrolled: the row of points simply runs round again for every lap,
   so everything that thinks in "further along the road" keeps working. n1: points in a lap, xs: every crossing on the way [point, which crossing] */
function ringOf(o,R){for(let at=0;at<900;at++){const tre=o.hard&&at<500,M=1400,A=R.r(80,108),B=R.r(40,60),a3=R.r(-.1,.24),b4=R.r(-.34,.34),ph=R.r(-.5,.5),rot=R.r(-.55,.55),q=R.r(122,140),e=R.r(31,37),sx=R.sg(),X=[],Z=[];let L=0;
  for(let k=0;k<M;k++){const t=k/M*TAU;let x,z;if(tre){x=e*(Math.cos(3*t+ph*.3)+.2*Math.sin(t+ph));z=q*(Math.sin(t)+a3*.3*Math.sin(3*t+ph))}else{z=A*(Math.sin(t)+a3*Math.sin(3*t+ph));x=B*(Math.sin(2*t)+b4*Math.sin(4*t+ph)+.22*Math.sin(t+ph*2))}X.push((x*Math.cos(rot)-z*Math.sin(rot))*sx);Z.push(x*Math.sin(rot)+z*Math.cos(rot))}
  for(let k=0;k<M;k++)L+=Math.hypot(X[(k+1)%M]-X[k],Z[(k+1)%M]-Z[k]);const n=Math.round(L/DS),f=n*DS/L;if(L<(tre?560:380)||L>(tre?840:600))continue;let x=[],z=[],k=0,acc=0;for(let i=0;i<n;i++){const want=i*DS/f;for(;;){const j=(k+1)%M,l=Math.hypot(X[j]-X[k],Z[j]-Z[k]);if(acc+l>=want||k>=M-1){const t=clamp((want-acc)/l,0,1);x.push((X[k]+(X[j]-X[k])*t)*f);z.push((Z[k]+(Z[j]-Z[k])*t)*f);break}acc+=l;k++}}
  const at0=(a,i)=>a[(i%n+n)%n],gap=(i,j)=>{const d=Math.abs(i-j);return Math.min(d,n-d)},hd=()=>x.map((_,i)=>Math.atan2(at0(x,i+1)-at0(x,i-1),at0(z,i+1)-at0(z,i-1))),cv=h=>h.map((_,i)=>angd(at0(h,i-1),at0(h,i+1))/(2*DS));let h=hd(),c=cv(h);if(c.some(v=>Math.abs(v)>.092))continue;
  /* where the road meets itself, and whether it keeps its distance everywhere else */
  const cr=[];for(let i=0;i<n;i++)for(let j=i+14;j<n;j++){if(gap(i,j)<14)continue;const ax=x[i],az=z[i],bx=at0(x,i+1)-ax,bz=at0(z,i+1)-az,ux=x[j],uz=z[j],vx=at0(x,j+1)-ux,vz=at0(z,j+1)-uz,D=bx*vz-bz*vx;if(Math.abs(D)<1e-6)continue;const s=((ux-ax)*vz-(uz-az)*vx)/D,t=((ux-ax)*bz-(uz-az)*bx)/D;if(s>=0&&s<1&&t>=0&&t<1)cr.push([i,j])}
  if(cr.length!==(tre?2:1)||cr.some(([i,j])=>Math.abs(Math.sin(h[i]-h[j]))<.74))continue;let ok=true;for(let i=0;i<n&&ok;i+=2)for(let j=i+14;j<n;j+=2){if(gap(i,j)<14||cr.some(([a,b])=>gap(i,a)<17&&gap(j,b)<17||gap(i,b)<17&&gap(j,a)<17))continue;if((x[i]-x[j])**2+(z[i]-z[j])**2<420){ok=false;break}}if(!ok)continue;
  /* the grid needs a straight that comes down the screen */let best=-1,bs=1e9;for(let i=0;i<n;i++){if(cr.some(q=>q.some(v=>gap(i,v)<13||gap(i-10,v)<14)))continue;let m=0;for(let j=-19;j<9;j++)m=Math.max(m,Math.abs(at0(c,i+j)));m+=Math.abs(at0(h,i))<1.1||Math.abs(at0(h,i))>TAU/2-1.1?0:.02;if(m<bs){bs=m;best=i}}if(best<0||bs>.017)continue;
  const back=Math.cos(h[best])<0;if(back){x.reverse();z.reverse();best=n-1-best;for(const q of cr)for(const t of [0,1])q[t]=n-1-q[t]}h=hd();c=cv(h);
  const laps=o.laps||(n*DS<470?3:tre?2:3),N=41+laps*n+64,S={n:N,x:new Float32Array(N),z:new Float32Array(N),h:new Float32Array(N),k:new Float32Array(N),P:[]},xs=[];for(let i=0;i<N;i++){const p=((i-41+best)%n+n)%n;S.x[i]=x[p];S.z[i]=z[p];S.h[i]=h[p];S.k[i]=c[p];cr.forEach((q,w)=>{for(const t of [0,1])if(q[t]===p)xs.push({i,w,t})})}
  S.circ={n1:n,laps,xs};return S}return null}
/* on a circuit the same place comes round again: the copy of point j nearest to point i */
const lapOf=(S,i,j)=>S.circ&&j>=0?j+Math.round((i-j)/S.circ.n1)*S.circ.n1:j;

/* rally notes, given as [length, tightness]: the smaller the radius, the harder the corner. o.sets: [{at: how far along 0..1, k: 'cut' or 'loop', H: metres down, g: points of gap}] */
function genTrack(o){const R=RNG(o.seed||1);let best=null;const tw=o.twist===undefined?.5:o.twist,sets=(o.sets||[]).slice().sort((a,b)=>a.at-b.at);if(o.ring)best=ringOf(o,R);
 for(let at=0;at<120&&!best;at++){const K=[],P=[];let hd=0,L=0,q=0;const pts=(n,k)=>{for(let i=0;i<n;i++)K.push(k);L+=n*DS;hd+=k*n*DS},seg=(len,k)=>pts(Math.max(1,Math.round(len/DS)),k),lim=o.gentle?.8:1.3;
  const turn=(r,a,sg)=>{if(Math.abs(hd+sg*a)>lim&&Math.abs(hd+sg*a)>Math.abs(hd))sg=-sg;seg(r*a,sg/r);return sg},/* round to exactly down the screen */level=()=>{if(Math.abs(hd)<.02)return;const n=Math.max(3,Math.round(R.r(20,26)*Math.abs(hd)/DS));pts(n,-hd/(n*DS));hd=0};let sg=R.sg(),was='';
  seg(112,0);
  while(L<o.len){if(q<sets.length&&L>=o.len*sets[q].at){const s=sets[q++];level();was='';
    if(s.k==='cut'){seg(R.r(56,66),0);P.push({k:'cut',i:K.length,H:s.H,g:s.g,on:s.on});pts(s.g,0);seg(70,0)}
    else if(s.k==='ring'){/* round until it runs across the picture, a straight to gather speed, the loop, and back round again */const g=R.sg(),r=R.r(19,23),a=R.r(1.28,1.4);seg(R.r(8,14),0);seg(r*a,g/r);seg(54,0);const q=K.length-1;P.push({k:'ride',t:'ring',i:q,j:q+1,sg:g,R:RINGP.R,sh:RINGP.sh});seg(44,0);seg(r*a,-g/r);hd=0;seg(R.r(14,24),0)}
    else if(s.k==='hop'){/* a run-up, a spring pad, and enough road to come down on, with a lazy bend in it */seg(R.r(16,24),0);P.push({k:'hop',i:K.length});seg(30,0);const g=R.sg(),r=R.r(58,80);seg(26,g/r);seg(R.r(18,26),0)}
    else if(s.k==='cork'){seg(R.r(44,54),0);const q=K.length-1;pts(CORKP.n,0);P.push({k:'ride',t:'cork',i:q,j:q+CORKP.n+1,sg:R.sg(),R:CORKP.R});seg(50,0)}
    else{/* out, right round and back to the same line further down */seg(R.r(24,32),0);const a=K.length,g=R.sg(),n1=10,n2=15,m=R.r(9,14)|0,k1=g*1.24/(n1*DS),k2=-g*2.48/(n2*DS);pts(n1,k1);pts(m,0);pts(n2,k2);pts(m,0);pts(n1,k1);P.push({k:'loop',a,b:K.length,n1,sg:g,H:s.H});hd=0;seg(46,0)}continue}
   const w=[['st',1],['bend',1.5],['ess',.8+tw],['turn',.5+tw*1.3],['hair',o.gentle?0:.25+tw*1.5],['kink',.6]].filter(q=>q[0]!==was);let t=R()*w.reduce((a,q)=>a+q[1],0),k='st';for(const q of w)if((t-=q[1])<=0){k=q[0];break}was=k;
   if(k==='st')seg(R.r(46,84),0);
   else if(k==='bend'){sg=turn(R.r(22,36),R.r(.6,1.2),R.sg());seg(R.r(8,24),0)}
   else if(k==='kink'){turn(R.r(19,28),R.r(.35,.55),R.sg());seg(R.r(12,28),0)}
   else if(k==='turn'){sg=turn(R.r(12.5,17),R.r(1.1,1.6),R.sg());seg(R.r(14,32),0)}
   else if(k==='ess'){sg=turn(R.r(16,22),R.r(.6,.9),R.sg());const n=2+(R()*2|0);for(let i=0;i<n;i++){sg=-sg;const a=R.r(.9,1.3);seg(R.r(4,10),0);const r=R.r(14.5,20);seg(r*a,sg/r)}seg(R.r(12,24),0)}
   else{/* hairpin: run across the slope, then right round */if(Math.abs(hd)<.75){const s=R.sg(),r=R.r(19,25);seg(R.r(14,24),0);seg(r*1.1,s/r)}const s=hd>0?-1:1,r=R.r(10.5,12.5),a=R.r(2.25,2.5);seg(R.r(18,32),0);seg(r*a,s/r);seg(R.r(18,32),0)}
   if(Math.abs(hd)>1.62)break}
  if(Math.abs(hd)>1.62)continue;if(Math.abs(hd)>.9)level();seg(150,0);
  /* corners open and close smoothly */let C=K;for(let p=0;p<2;p++)C=C.map((_,i)=>{let a=0,n=0;for(let j=-3;j<=3;j++){const v=C[i+j];if(v!==undefined){a+=v;n++}}return a/n});
  const n=C.length,x=new Float32Array(n),z=new Float32Array(n),h=new Float32Array(n),k=Float32Array.from(C);let X=0,Z=0,H=0;for(let i=0;i<n;i++){x[i]=X;z[i]=Z;h[i]=H;H+=C[i]*DS;X+=Math.sin(H)*DS;Z+=Math.cos(H)*DS}
  /* a loop comes down beside where it went up: from there on everything lies that much further over */const ox=new Float32Array(n),oz=new Float32Array(n);for(const p of P)if(p.t==='ring'){const a=-p.sg*p.sh,u=Math.cos(h[p.i])*a,v=-Math.sin(h[p.i])*a;for(let i=p.j;i<n;i++){x[i]+=u;z[i]+=v;ox[i]+=u;oz[i]+=v}}
  /* two pieces of road may never come close */let bad=false;for(let i=24;i<n&&!bad;i+=2)for(let j=0;j<i-22;){const q=(x[i]-x[j])**2+(z[i]-z[j])**2;if(q<676){bad=true;break}/* far apart: neither can close the gap for a while */j+=Math.max(1,(Math.sqrt(q)-26)/DS|0)}
  /* a cliff must have the whole road before it above, and all of it after below */for(const p of P)if(p.k==='cut'&&!bad){const zc=z[p.i];for(let i=0;i<n;i+=2)if(i<p.i-30?z[i]>zc-24:i>p.i+p.g+40?z[i]<zc+24:false){bad=true;break}}
  if(!bad)best={n,x,z,h,k,P,ox,oz}}
 if(!best)return genTrack(Object.assign({},o,{seed:(o.seed||1)*7+13,twist:tw*.7}));
 const S=best,n=S.n;S.o=o;S.R=R;{const b=BIOME[o.biome],w=WX[o.wx]||WX.clear;S.B=Object.assign({},b,w);if(w.fogk)S.B.fog=mixC(b.fog,w.fogk[0],w.fogk[1]);if(w.slk)S.B.slip=(b.slip||1)*w.slk;if(w.cover){const f=(k,c,q)=>S.B[k]=mixC(b[k],c,q);f('gnd','#e6eefb',.92);f('gn2','#d6e2f5',.92);f('tick','#a3b8da',.6);f('sho','#f0f5fd',.92);f('rk','#c4d2ec',.3);f('rk2','#a3b5da',.3);f('water','#8fbde4',.6);f('wat2','#d9effc',.7);f('bank','#93a9d2',.7);S.B.fall=['#ffffff'];S.B.dust='#ffffff';/* it is too cold to rain */S.B.rain=0;S.B.slip=1}}S.seed=o.seed;S.len=(n-1)*DS;S.start=41;S.end=S.circ?41+S.circ.laps*S.circ.n1:n-62;/* the stretch that exists only once */S.r0=S.circ?41:0;S.r1=S.circ?41+S.circ.n1:n-1;S.K=.95;/* one by one and by name: filled in a loop, the engine keeps such a thing as a slow list, and this one is read thousands of times a picture */const row=()=>new Float32Array(n);S.tx=row();S.tz=row();S.W=row();S.lL=row();S.lR=row();S.hy=row();S.hb=row();S.line=row();S.lh=row();S.lk=row();S.vs=row();S.gd=row();S.used=new Uint8Array(n);/* cut: the road breaks off after this point, gap: no road here, gate: no rail on the left 1 / right 2, gut: a gutter on this side, gd: how deep it is here (0 to 1) */S.cut=new Uint8Array(n);S.gap=new Uint8Array(n);S.gate=new Uint8Array(n);S.gut=new Int8Array(n);/* brk: the strip of road stops here and goes on somewhere beside it */S.brk=new Uint8Array(n);S.F=[];S.cuts=[];S.drops=[];S.ramps=[];S.rides=[];/* machines in the road (11-2-pads.js), and which of them lies at a point */S.pads=[];S.springs=[];S.mach=[];S.pl=new Uint8Array(n);if(!S.ox){S.ox=row();S.oz=row()}
 for(let i=0;i<n;i++){S.tx[i]=Math.sin(S.h[i]);S.tz[i]=Math.cos(S.h[i])}
 const w0=o.width||5.1;for(let i=0;i<n;i++)S.W[i]=S.circ?w0+.35:w0+(noise(i*.045,o.seed%97)-.5)*1.2+(i<50?.5*(1-i/50):0);
 /* before a loop the road draws in like a funnel */const rds=S.P.filter(p=>p.k==='ride');for(const p of rds)for(let q=0;q<14;q++)for(const i of [p.i-q,p.j+q])S.W[i]=Math.min(S.W[i],lerp(RWD+.2,S.W[i],sst(2,13,q)));
 /* gutters run round the inside of the tight corners. In a loop the first and last bend stay free for the jump */
 const loops=S.P.filter(p=>p.k==='loop');for(let i=S.start+8;i<S.end-2;i++){if(Math.abs(S.k[i])<.02)continue;const sg=Math.sign(S.k[i]);let j=i,a=0,m=0;while(j<n&&S.k[j]*sg>.02){a+=Math.abs(S.k[j])*DS;m=Math.max(m,Math.abs(S.k[j]));j++}if(m>.043&&a>.8&&!loops.some(p=>i<p.a+p.n1&&j>p.a-2||i<p.b+4&&j>p.b-p.n1)){/* it starts well before the bend, where one steers for the inside */const p=Math.max(S.start+5,i-7),q=Math.min(S.end-1,j+3);if(!S.circ||!S.circ.xs.some(u=>u.i>p-16&&u.i<q+16)){for(let t=p;t<=q;t++){S.gut[t]=sg;S.gd[t]=clamp((Math.min(t-p,q-t)-1)*.5,0,1)}}}i=j+3}
 pave(S);
 /* how far cars may stray: a verge, then the rail. Right behind a gutter there is only the rail */
 for(let i=0;i<n;i++){const E=S.W[i]+S.K,v=S.circ?2.9+.9*Math.sin((i-41)/S.circ.n1*TAU*3):2+noise(i*.03,7.5+o.seed%31)*2.3+(o.verge||0),r=1/Math.max(.001,Math.abs(S.k[i]));S.lL[i]=S.k[i]>.012?Math.min(E+v,Math.max(E+1.1,r-3.2)):E+v;S.lR[i]=S.k[i]<-.012?Math.min(E+v,Math.max(E+1.1,r-3.2)):E+v;if(S.gut[i]>0)S.lL[i]=E+.4;if(S.gut[i]<0)S.lR[i]=E+.4;for(const p of rds)if(i>p.i-11&&i<p.j+8)S.lL[i]=S.lR[i]=E+.4}
 for(const A of [S.lL,S.lR]){const c=A.slice();for(let i=0;i<n;i++){let m=99;for(let j=-4;j<=4;j++)m=Math.min(m,c[clamp(i+j,0,n-1)]);A[i]=m}const e=A.slice();for(let i=0;i<n;i++){let a=0;for(let j=-3;j<=3;j++)a+=e[clamp(i+j,0,n-1)];A[i]=Math.max(S.W[i]+S.K+.4,a/7)}}
 /* at a crossing the rails stand open for whoever comes the other way */if(S.circ)for(let i=0;i<n;i++)for(const q of S.circ.xs){if(Math.abs(q.i-i)>14)continue;const o2=S.circ.xs.find(u=>u.w===q.w&&u.t!==q.t);for(const sd of [1,-1]){const L=(sd>0?S.lL:S.lR)[i],X=S.x[i]+S.tz[i]*L*sd,Z=S.z[i]-S.tx[i]*L*sd,j=nearIdx(S,X,Z,o2.i);if(Math.abs((X-S.x[j])*S.tz[j]-(Z-S.z[j])*S.tx[j])<S.W[j]+S.K+1.6)S.gate[i]|=sd>0?1:2}}
 heights(S,o);racingLine(S);mapOf(S);return S}

/* how high every point lies. The finish is at zero; everything before it is further up the mountain */
function heights(S,o){const n=S.n,B=S.B,dh=new Float32Array(n),g0=S.circ?0:o.grade===undefined?B.gr:o.grade;for(let i=S.start+6;i<S.end-6;i++)dh[i]=g0*DS*(.45+1.1*noise(i*.021,S.seed%53+3));
 for(const p of S.P){if(p.k==='hop'){for(let i=p.i-3;i<=p.i+SPRN;i++)if(S.used[i]!==undefined)S.used[i]=1;S.springs.push({i:p.i,d:(h2(p.i,S.seed)<.5?-1:1)*clamp(S.W[p.i]-2.9,.6,2.1)})}
  else if(p.k==='cut'){for(let i=p.i-16;i<=p.i+p.g+22;i++)dh[i]=0;dh[p.i]=p.H;S.cut[p.i]=1;for(let i=p.i+1;i<p.i+p.g;i++)S.gap[i]=1;for(let i=p.i;i<=p.i+p.g+4;i++)S.gate[i]=3;for(let i=p.i-34;i<=p.i+p.g+30;i++)if(S.used[i]!==undefined)S.used[i]=1}
  else if(p.k==='ride'){for(let i=p.i-24;i<=p.j+16;i++)if(S.used[i]!==undefined){dh[i]=0;S.used[i]=1}if(p.t==='cork')for(let i=p.i+1;i<p.j;i++)S.gap[i]=1;else S.brk[p.i]=1;for(let i=p.i;i<=p.j;i++)S.gate[i]=3}
  else{const a=p.a+p.n1+1,b=p.b-p.n1-1,m=b-a;for(let i=p.a-8;i<p.b+10;i++)dh[i]*=i<a||i>b?0:.4;for(let i=a;i<b;i++)dh[i]+=p.H/(m-6)*Math.min(1,(i-a+.5)/6,(b-i-.5)/6);for(let i=p.a-14;i<p.a+p.n1+4;i++)S.used[i]=1;for(let i=p.b-p.n1-4;i<p.b+22;i++)S.used[i]=1}}
 for(let i=n-2;i>=0;i--)S.hb[i]=S.hb[i+1]+dh[i];S.hy.set(S.hb);
 for(const p of S.P){if(p.k==='hop')continue;if(p.k==='cut'){/* the lip kicks up */const kh=1.05;for(let k=0;k<5;k++)S.hy[p.i-k]+=kh*Math.pow(1-k/5,1.5);S.drops.push({i:p.i,g:p.g,H:p.H,on:p.on,x:S.x[p.i],z:S.z[p.i],tx:S.tx[p.i],tz:S.tz[p.i],y:S.hb[p.i],y1:S.hb[p.i+1]});S.F.push({t:'cliff',i:p.i-24})}
  else if(p.k==='ride'){S.rides.push(rideOf(S,p));S.F.push({t:p.t,i:p.i-22});/* nobody has to come slowly */S.pads.push({i:p.i-10,n:5,d:0,w:4.6,must:1})}
  else{/* the short way: a strip straight on from the bend to the edge */const a=p.a-3,x=S.x[a],z=S.z[a],tx=S.tx[p.a-6],tz=S.tz[p.a-6],far=(S.x[p.b]-x)*tx+(S.z[p.b]-z)*tz,l=far*.5+1.5,q={id:S.cuts.length,a:p.a,b:p.b,x,z,tx,tz,l,w:5.4,y:S.hb[a],H:p.H,kh:1.7,kl:9,far};S.cuts.push(q);S.F.push({t:'short',i:p.a-17,sg:p.sg});const so=-p.sg,bit=so>0?1:2;for(let i=p.a-4;i<=p.b+3;i++){const L=(so>0?S.lL:S.lR)[i],X=S.x[i]+S.tz[i]*L*so-x,Z=S.z[i]-S.tx[i]*L*so-z,u=X*tx+Z*tz,v=Math.abs(X*tz-Z*tx);if(v<q.w/2+2&&u>-3&&u<far+6)S.gate[i]|=bit}}}}

/* the fast way through: pull the line tight inside the road, then work out how quickly each point can be taken with a slide that is not too wild */
function racingLine(S){const n=S.n,o=S.line,px=i=>S.x[i]-S.ox[i]+S.tz[i]*o[i],pz=i=>S.z[i]-S.oz[i]-S.tx[i]*o[i];for(let it=0;it<160;it++){const g=it<90?6:it<130?4:2;for(let i=g;i<n-g;i++){const mx=(px(i-g)+px(i+g))/2-px(i),mz=(pz(i-g)+pz(i+g))/2-pz(i),m=S.W[i]-1.4,G=S.gut[i];o[i]=clamp(o[i]+(mx*S.tz[i]-mz*S.tx[i])*.55,G<0?2.9-S.W[i]:-m,G>0?S.W[i]-2.9:m)}}for(const r of S.rides)for(let q=0;q<22;q++)for(const i of [r.i-q,r.j+q])o[i]*=sst(4,21,q);
 const X=new Float32Array(n),Z=new Float32Array(n);for(let i=0;i<n;i++){X[i]=px(i);Z[i]=pz(i)}for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);S.lh[i]=Math.atan2(X[b]-X[a],Z[b]-Z[a])}
 for(let i=0;i<n;i++){const a=Math.max(0,i-3),b=Math.min(n-1,i+3);S.lk[i]=angd(S.lh[a],S.lh[b])/Math.max(1,Math.hypot(X[b]-X[a],Z[b]-Z[a]))}{const c=S.lk.slice();for(let i=1;i<n-1;i++)S.lk[i]=(c[i-1]+2*c[i]+c[i+1])/4}
 const pull=.56*68*3.3/4.2;for(let i=0;i<n;i++)S.vs[i]=Math.min(52,Math.sqrt(pull*SURF[S.sf[i]].g/Math.max(.004,Math.abs(S.lk[i]))));
 /* on ice everything has to be thought of earlier */for(let i=n-2;i>=0;i--)S.vs[i]=Math.min(S.vs[i],Math.sqrt(S.vs[i+1]*S.vs[i+1]+2*9*(.4+.6*SURF[S.sf[i]].g)*DS))}

/* a map of the land around the road, two metres per dot: how far the road is, which point is nearest, where water lies, how high the ground is */
function mapOf(S){const M=84,n=S.n;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<n;i++){a=Math.min(a,S.x[i]);c=Math.max(c,S.x[i]);b=Math.min(b,S.z[i]);d=Math.max(d,S.z[i])}a-=M;b-=M;c+=M;d+=M;const g=2,w=Math.ceil((c-a)/g),h=Math.ceil((d-b)/g),D=new Float32Array(w*h).fill(72),I=new Int16Array(w*h).fill(-1),D2=new Float32Array(w*h).fill(1296);
 const r=34;for(let i=S.r0;i<=S.r1;i++){const u=(S.x[i]-a)/g,v=(S.z[i]-b)/g,u0=Math.max(0,Math.ceil(u-r)),u1=Math.min(w-1,Math.floor(u+r)),v0=Math.max(0,Math.ceil(v-r)),v1=Math.min(h-1,Math.floor(v+r));for(let y=v0;y<=v1;y++){const dy=(y-v)*(y-v);if(r*r<dy)continue;for(let x=u0,k=y*w+u0;x<=u1;x++,k++){const q=(x-u)*(x-u)+dy;if(q<D2[k]){D2[k]=q;I[k]=i}}}}
 for(let k=0;k<D2.length;k++)if(I[k]>=0)D[k]=Math.sqrt(D2[k])*g;S.map={x:a,z:b,w,h,g,D,I,land:new Float32Array(w*h).fill(40),/* how high the water stands whose shore is the nearest one, and what kind it is: 1 deep, 2 a brook, 3 the sea */wl:new Float32Array(w*h).fill(-99),wk:new Uint8Array(w*h),H:new Float32Array(w*h)};relief(S)}
/* a cliff line: how far before the lip it runs, ac metres to the side */
const wander=(ac,hw,seed)=>{const A=Math.min(7,Math.max(0,Math.abs(ac)-hw)*.45);return -2.4*(1-Math.min(1,A/4))+(noise(ac*.085+40,seed)-.5)*2*A};
/* the ground is as high as the road nearest to it. Where two stretches at different heights meet, that makes a cliff */
function relief(S){const m=S.map,{w,h,g,D,I,H}=m,n=S.n;for(let v=0,k=0;v<h;v++)for(let u=0;u<w;u++,k++){const i=I[k];if(i<0){H[k]=NaN;continue}const a=clamp((m.x+u*g-S.x[i])*S.tx[i]+(m.z+v*g-S.z[i])*S.tz[i],-1,1),j=a>0?i+1:i-1;H[k]=j<0||j>=n||S.cut[Math.min(i,j)]?S.hb[i]:S.hb[i]+(S.hb[j]-S.hb[i])*Math.abs(a)/DS}
 /* cliffs across the road: straight and tucked under the lip near the road, wandering further out */
 const edge=(x,z,tx,tz,hw,hi,lo,i0,reach,seed)=>{const U=Math.max(0,((x-reach-m.x)/g|0)),V=Math.max(0,((z-16-m.z)/g|0)),U1=Math.min(w-1,((x+reach-m.x)/g|0)),V1=Math.min(h-1,((z+16-m.z)/g|0));for(let v=V;v<=V1;v++)for(let u=U;u<=U1;u++){const k=v*w+u,X=m.x+u*g-x,Z=m.z+v*g-z,al=X*tx+Z*tz,ac=X*tz-Z*tx;if(Math.abs(al)>13||Math.abs(ac)>reach||I[k]>=0&&Math.abs(I[k]-i0)>70)continue;H[k]=al<wander(ac,hw,seed)?hi:lo}};
 for(const q of S.drops){q.hw=S.W[q.i]+4;q.sd=S.seed%71+q.i;edge(q.x,q.z,q.tx,q.tz,q.hw,q.y,q.y1,q.i,90,q.sd)}
 for(const q of S.cuts){const ex=q.x+q.tx*q.l,ez=q.z+q.tz*q.l;edge(ex,ez,q.tx,q.tz,q.w/2+3,q.y,S.hb[q.b-4],(q.a+q.b)/2,15,S.seed%67)}
 /* beyond the map's knowledge: carry the last height outwards */
 for(let v=0;v<h;v++){let l=NaN;for(let u=0;u<w;u++){const k=v*w+u;if(H[k]===H[k])l=H[k];else if(l===l)H[k]=l}l=NaN;for(let u=w-1;u>=0;u--){const k=v*w+u;if(I[k]>=0)l=H[k];else if(l===l&&!(H[k]===H[k]))H[k]=l}}
 for(let v=1;v<h;v++)for(let u=0;u<w;u++){const k=v*w+u;if(!(H[k]===H[k]))H[k]=H[k-w]}for(let v=h-2;v>=0;v--)for(let u=0;u<w;u++){const k=v*w+u;if(!(H[k]===H[k]))H[k]=H[k+w]}
 /* soften the slopes away from the road, keep the bench it lies on flat */
 const T=H.slice();for(let v=1;v<h-1;v++)for(let u=1;u<w-1;u++){const k=v*w+u,d=D[k];if(d<9)continue;const e=sst(9,15,d);H[k]=lerp(T[k],(T[k]*4+(T[k-1]+T[k+1]+T[k-w]+T[k+w])*2+T[k-w-1]+T[k-w+1]+T[k+w-1]+T[k+w+1])/16,e*.8)+(noise(u*.16,v*.16+S.seed%19)-.5)*1.5*sst(13,26,d)}}
const mapAt=(S,x,z)=>{const m=S.map,u=Math.round((x-m.x)/m.g),v=Math.round((z-m.z)/m.g);return u<0||v<0||u>=m.w||v>=m.h?-1:v*m.w+u};
const roadDist=(S,x,z)=>{const k=mapAt(S,x,z);return k<0?72:S.map.D[k]},landAt=(S,x,z)=>{const k=mapAt(S,x,z);return k<0?40:S.map.land[k]},anyIdx=(S,x,z)=>{const k=mapAt(S,x,z);return k<0?-1:S.map.I[k]};
/* metres to the nearest shore, between the dots: below 0 one is over the water */
function shore(S,x,z){const m=S.map,u=clamp((x-m.x)/m.g,0,m.w-1.001),v=clamp((z-m.z)/m.g,0,m.h-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*m.w+i,L=m.land;return(L[k]*(1-a)+L[k+1]*a)*(1-b)+(L[k+m.w]*(1-a)+L[k+m.w+1]*a)*b}
/* how high the water stands here, or -99 where there is none. BED: how deep it is, l metres out from the shore */
const waterAt=(S,x,z)=>{const k=mapAt(S,x,z);return k<0||S.map.land[k]>2.9||shore(S,x,z)>=0?-99:S.map.wl[k]},BED=[0,2.8,.4,2.8],bedAt=(S,x,z,k)=>Math.min(BED[S.map.wk[k]],.3-shore(S,x,z)*1.3);
/* height of the bare ground, between the dots */
function terr(S,x,z){const m=S.map,u=clamp((x-m.x)/m.g,0,m.w-1.001),v=clamp((z-m.z)/m.g,0,m.h-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*m.w+i,H=m.H;return(H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+m.w]*(1-a)+H[k+m.w+1]*a)*b}

/* nearest road point, starting from a guess */
function nearIdx(S,x,z,i){const n=S.n;i=clamp(i|0,0,n-1);let b=(S.x[i]-x)**2+(S.z[i]-z)**2;for(let k=0;k<60;k++){let m=i,q;if(i+1<n&&(q=(S.x[i+1]-x)**2+(S.z[i+1]-z)**2)<b){b=q;m=i+1}if(i>0&&(q=(S.x[i-1]-x)**2+(S.z[i-1]-z)**2)<b){b=q;m=i-1}if(m===i)break;i=m}return i}
/* which way the road runs, s metres along */
const roadH=(S,s)=>{const f=clamp(s/DS,0,S.n-1.001),i=f|0;return S.h[i]+angd(S.h[i],S.h[i+1])*(f-i)};
/* what is under a point: Q.h height, Q.g slope along the road, Q.s Q.d where on the road, Q.f surface (0 road, 1 kerb, 2 grass, 3 beyond), Q.gt in a gutter (Q.gx metres across it, Q.gr how high the road beside it lies), Q.dk the ramp or strip it stands on, Q.w how high water stands there (-99: none; then Q.h is its bed) */
const Q={h:0,g:0,s:0,d:0,f:0,i:0,dk:null,gt:0,gx:0,gr:0,w:-99};
function ground(S,x,z,i){const dx=x-S.x[i],dz=z-S.z[i],a=dx*S.tx[i]+dz*S.tz[i],G=S.gut[i];let d=dx*S.tz[i]-dz*S.tx[i],W=S.W[i],j=a>=0?Math.min(i+1,S.n-1):Math.max(i-1,0),t=Math.min(1,Math.abs(a)/DS),gp=S.gap[i]||Math.abs(a)>5;/* in a bend the edge curves away: measure from both neighbours, so the wheels feel exactly the channel that is drawn */if(G){d+=((x-S.x[j])*S.tz[j]-(z-S.z[j])*S.tx[j]-d)*t;W+=(S.W[j]-W)*t}const E=W+S.K,D=Math.abs(d);Q.i=i;Q.s=i*DS+a;Q.d=d;Q.dk=null;Q.gt=0;Q.gx=-1;Q.w=-99;
 let h0=S.hy[i],h1=S.hy[j];if(a>0&&S.cut[i]){h0=h1;gp=1}else if(a<0&&S.cut[j])h1=h0;const hy=h0+(h1-h0)*t,g=(a>=0?h1-h0:h0-h1)/DS;
 if(D<E&&!gp){Q.h=hy+ROADY;Q.g=g;Q.f=D<W?0:1;if(G&&d*G>W-GIN){const e=S.gd[i]+(S.gd[j]-S.gd[i])*t;Q.h+=gutY(d*G-W+GIN,e);Q.f=0;Q.gx=d*G-W+GIN;Q.gr=hy+ROADY;if(e>.2&&Q.gx>GLP-.06)Q.gt=1}
  /* on a machine: up onto the belt, or onto the slab, wherever that is at the moment */if(S.pl[i]){const m=S.mach[S.pl[i]-1],X=x-m.x,Z=z-m.z,u=X*m.tx+Z*m.tz;if(Math.abs(X*m.tz-Z*m.tx)<m.w/2+(m.k?.4:.15)){if(m.k){if(u>-.3&&u<m.l+.3&&!(m.off>G.time))Q.h+=clamp(m.g+SPR.t,0,.22)}else if(u>-.1&&u<m.l+.1)Q.h+=BLT.h*clamp(Math.min(u+.1,m.l+.1-u)/BLT.e,0,1)}}}
 else{const T=terr(S,x,z);if(gp){Q.h=T;Q.g=0;Q.f=2}else{const k=sst(E,E+2.4,D);Q.h=hy+(T-hy)*k+(D<E+.5?ROADY*(1-(D-E)/.5):0);Q.g=g*(1-k);Q.f=D<(d>0?S.lL[i]:S.lR[i])?2:3}
  /* over water there is no ground, only a bed, a good way down */const w=waterAt(S,x,z);if(w>-90){const b=w-bedAt(S,x,z,mapAt(S,x,z));if(b<Q.h){Q.h=b;Q.g=0;Q.f=3;Q.w=w}}}
 for(const r of S.ramps){const u=(x-r.x)*r.tx+(z-r.z)*r.tz;if(u<0||u>r.l)continue;const v=(x-r.x)*r.tz-(z-r.z)*r.tx;if(Math.abs(v)>r.w/2)continue;const h=r.h*Math.pow(u/r.l,1.25);if(h>.01){Q.h+=h;Q.g+=r.h*1.25*Math.pow(Math.max(.05,u/r.l),.25)/r.l;Q.dk=r;Q.f=0}}
 for(const r of S.cuts){const u=(x-r.x)*r.tx+(z-r.z)*r.tz;if(u<0||u>r.l)continue;const v=(x-r.x)*r.tz-(z-r.z)*r.tx;if(Math.abs(v)>r.w/2+.9)continue;const k=Math.max(0,(u-r.l+r.kl)/r.kl),h=r.y+ROADY+r.kh*Math.pow(k,1.5);if(h>Q.h-.03&&(D>W-.5||u>6)){Q.h=h;Q.g=k>0?r.kh*1.5*Math.sqrt(k)/r.kl:0;Q.dk=r;Q.f=Math.abs(v)<r.w/2?0:1;Q.gt=0}}return Q}
/* height of the ground, the road or the water anywhere on the map: whatever one sees from above */
const hAt=(S,x,z)=>{const i=anyIdx(S,x,z);if(i<0)return Math.max(terr(S,x,z)-(waterAt(S,x,z)>-90?9:0),waterAt(S,x,z));const q=ground(S,x,z,i);return q.w>q.h?q.w:q.h};
/* how the ground tilts there, so flat things can lie on it */
const tilt=(S,x,z,r)=>{r=r||1.6;const f=v=>clamp(v/(2*r),-.3,.3);return[f(hAt(S,x+r,z)-hAt(S,x-r,z)),f(hAt(S,x,z+r)-hAt(S,x,z-r))]};
/* a point on the road */
const onRoad=(S,s,d)=>{const f=clamp(s/DS,0,S.n-1.001),i=f|0;let t=f-i;const x=lerp(S.x[i],S.x[i+1],t),z=lerp(S.z[i],S.z[i+1],t),h=S.h[i]+angd(S.h[i],S.h[i+1])*t;if(S.cut[i]&&t>0)t=1;return{x:x+Math.cos(h)*d,z:z-Math.sin(h)*d,h,i,y:lerp(S.hy[i],S.hy[i+1],t)+(Math.abs(d)<S.W[i]+S.K&&!S.gap[i]?ROADY:0)}};

/* ---------- what happens along the way ---------- */
/* looks for a free piece of road: from a to b, len points long, straighter than kmax. Marks it as taken */
function room(S,a,b,len,kmax,pad){const R=S.R,T=[];pad=pad||0;for(let i=a+pad;i+len+pad<b;i++){let ok=true;for(let j=i-pad;j<=i+len+pad;j++)if(S.used[j]||Math.abs(S.k[j])>kmax){ok=false;i=Math.max(i,j);break}if(ok)T.push(i)}if(!T.length)return -1;const i=R.pick(T);for(let j=i-pad;j<=i+len+pad;j++)S.used[j]=1;return i}
/* the note a co-driver would call: [point, side, how hard 1..6 or 'hair'] */
function paceNotes(S){const N=[];let i=S.start;while(i<S.end){if(Math.abs(S.k[i])<.011){i++;continue}const sg=Math.sign(S.k[i]);let a=0,j=i,m=0;while(j<S.n&&S.k[j]*sg>.007){a+=Math.abs(S.k[j])*DS;m=Math.max(m,Math.abs(S.k[j]));j++}if(a>.38)N.push({i,e:j,sg,a,r:1/m,k:a>2.05?'hair':a>1.15||m>.042?'hard':a>.7?'mid':'easy'});i=j+1}return N}
