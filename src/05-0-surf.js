/* ---------- what a road is made of ----------
   No stage is one road from start to finish. Every so often the ground changes, and with it how the car holds on, what it throws up, what it leaves behind and what it sounds like.
   g: grip next to dry tarmac, m: how much longer a slide takes to begin and to end, h: how eagerly the nose follows, dr: what rolling through it costs (share of the speed, every second), top: top speed,
   ch: how fast a slide saves up nitro there, b: how much it shakes the car, lo: loose ground, where a car made for dirt has the better of the others */
const TAR=0,GRV=1,MUD=2,SND=3,SNO=4,ICE=5,COB=6,WOD=7,SURF=[
 {k:'tar',n:'TARMAC',g:1,m:1,h:1,dr:0,top:1,ch:1,b:0,lo:0},
 {k:'grv',n:'GRAVEL',g:.89,m:1.25,h:1,dr:.004,top:.99,ch:1.15,b:.35,lo:1},
 {k:'mud',n:'MUD',g:.74,m:1.45,h:.93,dr:.035,top:.94,ch:1.35,b:.15,lo:1},
 {k:'snd',n:'SAND',g:.81,m:1.4,h:.95,dr:.028,top:.95,ch:1.25,b:.1,lo:1},
 {k:'sno',n:'SNOW',g:.77,m:1.55,h:1,dr:.01,top:.98,ch:1.25,b:.1,lo:1},
 {k:'ice',n:'ICE',g:.52,m:2.2,h:1.04,dr:0,top:1.03,ch:1.5,b:0,lo:0},
 {k:'cob',n:'COBBLES',g:.94,m:1.05,h:1,dr:.003,top:1,ch:1,b:.7,lo:0},
 {k:'wod',n:'PLANKS',g:.92,m:1.1,h:1,dr:0,top:1,ch:1,b:.5,lo:0}];
/* what each region is paved with, and what turns up in between. A day of snow lies over all of it, rain makes mud of gravel */
const GROUND={maple:[TAR,[[GRV,3],[COB,1.4],[WOD,1.3],[MUD,1.2]]],meadow:[TAR,[[GRV,3],[MUD,2.2],[WOD,.8]]],coast:[TAR,[[SND,3.4],[WOD,2]]],canyon:[GRV,[[SND,2.4],[TAR,2]]],frost:[SNO,[[ICE,3.2],[TAR,1]]],harbour:[TAR,[[COB,3],[WOD,1.6]]]};
/* four colours each: ground, second tone, joints and ruts, marks */
const GCOL=[0,['#c0a075','#ccad85','#9c7b55','#e6cfab'],['#7f5a42','#8c664b','#5b3c2c','#b8967a'],['#ecd197','#f4deae','#cba668','#fdf0d2'],['#bccfee','#cddcf4','#8fabd9','#ffffff'],['#86cdeb','#a3def4','#4fa7d3','#ffffff'],['#938ead','#a19cba','#5d5878','#bdb8d2'],['#c48d5a','#d39f6c','#74492e','#e8bd8d']];
/* the 32 colours of a stage's roads */
function roadCol(S){const B=S.B,o=S.o.biome,K=GCOL.map(q=>q?q.slice():0);K[TAR]=o==='canyon'?['#77698a','#807295','#5b4f70','#ffe2a8']:o==='frost'?['#6a7ba6','#7486b0','#53648f','#ffffff']:[B.road,B.rd2,B.jnt,B.mark];if(o==='canyon'){K[GRV]=[B.road,B.rd2,B.jnt,B.mark];K[SND]=['#efc58c','#f6d3a0','#cf9b62','#fbe4c0']}if(o==='maple')K[GRV]=['#bb8c64','#c69870','#94664a','#e2c19c'];if(o==='harbour'){K[COB]=['#5f648e','#6b709b','#3c4166','#8a90bb'];K[WOD]=['#7b6a80','#87758c','#473c55','#a392a8']}
 if(S.B.night){for(const k of [GRV,MUD,SND,SNO,ICE])K[k]=K[k].map(c=>mixC(c,'#4b558c',o==='harbour'?.2:0))}return K.flat()}
/* lays the ground: S.sf says for every point of the road what it is made of. It only ever changes where the road is straight, so you see it coming */
function pave(S){const o=S.o,n=S.n,R=RNG((S.seed||1)+4013),[b0,L0]=GROUND[o.biome],rn=S.B.rain&&o.biome!=='harbour',base=S.B.cover?SNO:b0,ring=S.circ,W=L0.map(q=>[rn&&q[0]===GRV?MUD:q[0],q[1]]),L=S.B.cover?[[ICE,1.7],[TAR,1.5],...W.filter(q=>q[0]===WOD||q[0]===COB)]:W,sf=S.sf=new Uint8Array(n).fill(base);S.base=base;
 const a=ring?S.r0+7:S.start+(o.soon?10:16),b=ring?S.r1-9:S.end-14,flat=i=>{for(let j=-3;j<=3;j++){const q=i+j;if(q<1||q>=n-1||Math.abs(S.k[q])>.022)return false}for(const p of S.P)if(p.k==='cut'?i>p.i-5&&i<p.i+p.g+6:p.k==='loop'?i>p.a-6&&i<p.a+p.n1||i>p.b-p.n1&&i<p.b+6:p.k==='ride'&&i>p.i-20&&i<p.j+10)return false;return !ring||!ring.xs.some(q=>Math.abs(q.i-i)<13)},next=(i,m)=>{while(i<m&&!flat(i))i++;return i};
 let i=next(a+(R()*(o.soon?6:22)|0),b),was=-1;while(i<b-10){let t=R()*L.reduce((s,q)=>s+(q[0]===was?0:q[1]),0),k=-1;for(const q of L)if(q[0]!==was&&(t-=q[1])<=0){k=q[0];break}if(k<0)k=L[0][0];let e=next(i+((k===WOD?R.r(12,22):k===ICE?R.r(20,40):R.r(26,58))|0),b);if(ring)for(const q of ring.xs)if(q.i>i&&q.i<e+12)e=Math.min(e,q.i-12);
  if(e>i+8){sf.fill(k,i,e);S.F.push({t:'surf',i:i-9,sf:k});/* a sheet of ice is wider than any road */if(k===ICE&&!ring){let g=false;for(let j=i-2;j<e+2;j++)if(S.gut[j])g=true;if(!g)for(let j=i-3;j<e+3;j++)S.W[j]*=1+.42*Math.min(sst(i-3,i+5,j),1-sst(e-5,e+3,j))}was=k}i=next(e+(R.r(16,46)|0),b)}
 S.pal=roadCol(S);if(ring)for(let j=0;j<n;j++)if(j<S.r0||j>=S.r1)sf[j]=sf[S.r0+((j-S.r0)%ring.n1+ring.n1)%ring.n1]}
/* for the painter: at every point, what lies before the nearest change, what lies after it, and how far that is */
function seams(S){const n=S.n,sf=S.sf,L=[];for(let i=1;i<n;i++)if(sf[i]!==sf[i-1])L.push(i);const T=new Array(n);let j=0;for(let i=0;i<n;i++){if(!L.length){T[i]=[sf[i],sf[i],99,-1];continue}while(j<L.length-1&&Math.abs(L[j+1]-i)<Math.abs(L[j]-i))j++;const q=L[j];T[i]=[sf[q-1],sf[q],(i-q+.5)*DS,j]}return T}
/* how this car stands on this ground. Some were built for dirt, some wear chains, and a duck does not mind at all: [grip, slowness, nose, drag, top speed, shaking] */
const FEET=[1,1,1,0,1,0];
function footing(c,k){const M=SURF[k],s=c.st,lo=M.lo*Math.min(1,s.dirt||0),sp=k===SNO||k===ICE?Math.min(1,s.spike||0):0;let g=lerp(M.g,1,lo*.62),m=lerp(M.m,1,lo*.5);g=lerp(g,.97,sp);m=lerp(m,1.08,sp);if(s.wetok&&(k===ICE||k===SNO||k===MUD)){g=Math.max(g,.86);m=Math.min(m,1.25)}/* chains are no friend of dry tarmac */if(s.spike&&k!==SNO&&k!==ICE)g*=.985;FEET[0]=g;FEET[1]=m;FEET[2]=M.h;FEET[3]=M.dr*(1-lo*.9);FEET[4]=lerp(M.top,1,lo*.8);FEET[5]=M.b*(1-lo*.4);return FEET}
/* what they were built for, next to the hatch: how well each body gets along on loose ground */
const DIRT={hatch:.3,coupe:0,buggy:.85,pickup:.6,tub:.35,bin:.3,cop:.35,boss:.8};
