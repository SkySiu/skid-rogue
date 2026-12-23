/* ---------- the band: every instrument is worked out beforehand, at a few pitches each. Soft, round and joined up: mallets, warm strings, a finger on a bass string.
   Leans on nothing outside itself, a worker runs it. K: name: [pitches (0: a drum), seconds, how it is made(samples, pitch in Hz)] */
function BAND(S){
 const PI=Math.PI,T=PI*2,ex=Math.exp,sn=Math.sin,min=Math.min,max=Math.max,pw=Math.pow,th=Math.tanh,R=()=>Math.random()*2-1,hz=m=>440*pw(2,(m-69)/12),each=(a,f)=>{for(let i=0;i<a.length;i++)a[i]=f(i/S,i);return a},
  hp=(a,f)=>{const k=ex(-T*f/S);let y=0,x0=0;for(let i=0;i<a.length;i++){const x=a[i];y=k*(y+x-x0);x0=x;a[i]=y}return a},lp=(a,f)=>{let y=0;const mv=typeof f==='function';let k=mv?0:1-ex(-T*f/S);for(let i=0;i<a.length;i++){if(mv&&!(i&15))k=1-ex(-T*f(i/S)/S);y+=(a[i]-y)*k;a[i]=y}return a},
  bp=(a,f,q)=>{let x=0,y=0;const g=Math.tan(PI*min(.46,f/S)),k=1/q,a1=1/(1+g*(g+k)),a2=g*a1,a3=g*a2;for(let i=0;i<a.length;i++){const v3=a[i]-y,v1=a1*x+a2*v3,v2=y+a2*x+a3*v3;x=2*v1-x;y=2*v2-y;a[i]=v1*k}return a},
  /* struck metal: six reeds that agree on nothing */clang=(a,F,d,n)=>each(a,(t,i)=>{let v=0;for(const f of F)v+=(f*t%1)<.5?1:-1;return(v/F.length*.8+R()*n)*ex(-t*d)}),CY=[2050,3270,4190,5410,6230,7840],
  /* a skin: a falling note, a second one above it, and the hand */skin=(a,f,b,k,d,h)=>{let p=0;return each(a,t=>{p+=T*(f+b*ex(-t*k))/S;return th(1.5*(sn(p)*ex(-t*d)+.42*sn(p*1.59+.4)*ex(-t*d*1.7)+.2*sn(p*2.3)*ex(-t*d*2.6)))+R()*h*ex(-t*150)})},
  /* a plucked string. br: how bright the pluck, dm: how long it lives */pluck=(a,f,br,dm)=>{const N=max(2,Math.round(S/f-.5)),b=new Float32Array(N+1),r=f/(S/(N+.5));let y=0;for(let i=0;i<=N;i++){y+=(R()-y)*br;b[i]=y}let m=0;for(const v of b)m+=v/(N+1);for(let i=0;i<=N;i++)b[i]-=m;const o=new Float32Array(Math.ceil(a.length*r)+4);for(let i=0;i<o.length;i++){const j=i%(N+1),x=b[j];b[j]=(x*.5+b[(j+1)%(N+1)]*.5)*dm;o[i]=x}for(let i=0;i<a.length;i++){const q=i*r,j=q|0;a[i]=o[j]+(o[j+1]-o[j])*(q-j)}return a},
  /* several players on one note */choir=(a,f,D,g)=>{const P=D.map(()=>Math.random());return each(a,t=>{let x=0;for(let j=0;j<D.length;j++){P[j]+=f*(1+D[j]+.0011*sn(T*(4.3+j*.37)*t+j))/S;x+=(P[j]%1)*2-1}return x/D.length*g(t)})};
 const K={
  /* drums */
  kick:[[0],.36,a=>{let p=0;each(a,t=>{p+=T*(50+112*ex(-t*40))/S;return th(1.6*sn(p)*ex(-t*9.5))+R()*.2*ex(-t*320)});lp(a,5200)}],
  snr:[[0],.26,a=>{const n=new Float32Array(a.length);each(n,R);hp(n,1500);lp(n,8200);let p=0;each(a,(t,i)=>{p+=T*(182+80*ex(-t*60))/S;return n[i]*ex(-t*17)*.85+(sn(p)+.5*sn(p*1.83))*ex(-t*24)*.6})}],
  rim:[[0],.09,a=>{each(a,t=>(sn(T*1660*t)+.7*sn(T*930*t))*ex(-t*88)+R()*.24*ex(-t*400))}],
  brush:[[0],.2,a=>{each(a,t=>R()*min(1,t*70)*ex(-t*20));hp(a,900);lp(a,5200)}],
  clap:[[0],.24,a=>{each(a,t=>{let e=ex(-max(0,t-.026)*22)*(t>.026?1:0);for(const q of [0,.011,.02])if(t>=q)e+=ex(-(t-q)*260)*.8;return R()*e});bp(a,1250,1.1)}],
  hat:[[0],.07,a=>{clang(a,CY,44,.5);hp(a,5600);hp(a,5600)}],oh:[[0],.34,a=>{clang(a,CY,12,.5);hp(a,5600);hp(a,5600)}],ride:[[0],1.2,a=>{clang(a,[2050,3270,4190,5410],4.4,.16);each(a,(t,i)=>a[i]+.6*sn(T*3120*t)*ex(-t*9));hp(a,4200)}],crash:[[0],2.1,a=>{clang(a,CY.concat([3710,4830]),2.3,.9);hp(a,2600);each(a,(t,i)=>a[i]*min(1,t*500))}],
  tomh:[[0],.42,a=>skin(a,148,74,28,8,.2)],toml:[[0],.5,a=>skin(a,92,54,26,6.6,.2)],taiko:[[0],.85,a=>{skin(a,66,50,24,5.2,.42);lp(a,3200)}],
  shk:[[0],.09,a=>{each(a,t=>R()*min(1,t*80)*ex(-t*34));hp(a,4300)}],tamb:[[0],.2,a=>{clang(a,[5230,6910,8130,9470],24,.7);hp(a,5200);each(a,(t,i)=>a[i]*(1+.8*ex(-pw((t-.05)*60,2))))}],sleigh:[[0],.22,a=>{clang(a,[4870,5620,6710,7450],17,.5);hp(a,4600)}],
  cgah:[[0],.3,a=>skin(a,312,44,60,13,.26)],cgal:[[0],.42,a=>skin(a,206,36,50,9.5,.2)],cow:[[0],.26,a=>{each(a,t=>(sn(T*554*t)+.8*sn(T*829*t)+.3*sn(T*1650*t))*ex(-t*17));lp(a,3600)}],blk:[[0],.13,a=>{each(a,t=>(sn(T*1090*t)+.4*sn(T*2710*t)*ex(-t*40))*ex(-t*48))}],
  tmp:[[36,41,46],1.5,(a,f)=>{let p=0;each(a,t=>{p+=T*f*(1+.05*ex(-t*24))/S;return sn(p)*ex(-t*2.6)+.5*sn(p*1.5)*ex(-t*3.6)+.36*sn(p*1.99)*ex(-t*4.4)+R()*.2*ex(-t*120)})}],
  /* the low end. du, du, du */
  bass:[[31,36,41,46,51],1.1,(a,f)=>{each(a,t=>{const w=T*f*t;return th(1.25*(sn(w)*ex(-t*1.9)+.62*sn(2*w+.3)*ex(-t*3.2)+.34*sn(3*w)*ex(-t*5)+.16*sn(4*w)*ex(-t*8)))*min(1,t*210)+R()*.05*ex(-t*190)})}],
  sub:[[31,36,41,46],.9,(a,f)=>{let p=0,q=0;each(a,t=>{p+=f/S;q+=f*1.005/S;return(p%1)*2-1+(q%1)*2-1});lp(a,t=>190+1150*ex(-t*9));lp(a,t=>260+1500*ex(-t*9));each(a,(t,i)=>th(a[i]*1.5+.5*sn(T*f*t))*ex(-t*1.7)*min(1,t*240))}],
  dbl:[[31,36,41,46],1.1,(a,f)=>{pluck(a,f,.34,.9975);const b=bp(a.slice(),105,1.4);each(a,(t,i)=>a[i]*.8+b[i]*1.3+.5*sn(T*f*t)*ex(-t*3.2)*min(1,t*150));lp(a,2600)}],
  chug:[[36,41,46],.4,(a,f)=>{const b=new Float32Array(a.length);pluck(a,f,.6,.99);pluck(b,f*1.5,.6,.99);each(a,(t,i)=>th((a[i]+b[i]*.8)*2.4)*ex(-t*5));lp(a,1900);lp(a,2600)}],
  /* hammers and mallets */
  rho:[[48,55,62,69,76],2,(a,f)=>{each(a,t=>{const w=T*f*t;return(sn(w+.55*ex(-t*3.4)*sn(w)+.16*ex(-t*26)*sn(14*w))*ex(-t*1.5)+.2*sn(2*w)*ex(-t*3))*(1+.1*sn(T*4.6*t))*min(1,t*320)})}],
  mar:[[48,55,62,69,76,83],.9,(a,f)=>{each(a,t=>{const w=T*f*t;return sn(w)*ex(-t*6.4)+.34*sn(3.93*w)*ex(-t*19)+.1*sn(9.2*w)*ex(-t*40)+R()*.05*ex(-t*300)})}],
  vib:[[55,62,69,76,83],2.4,(a,f)=>{each(a,t=>{const w=T*f*t;return(sn(w)*ex(-t*1.5)+.26*sn(4*w)*ex(-t*4)+.06*sn(10*w)*ex(-t*14))*(1+.3*sn(T*5.4*t))*min(1,t*400)})}],
  cel:[[67,74,81,88],1.3,(a,f)=>{each(a,t=>{const w=T*f*t;return sn(w)*ex(-t*3.6)+.4*sn(4.01*w)*ex(-t*8)+.13*sn(8.1*w)*ex(-t*20)})}],
  stl:[[57,64,71,78],1,(a,f)=>{each(a,t=>{const w=T*f*t;return(sn(w)+.62*sn(2.01*w)*ex(-t*3.6)+.28*sn(3.02*w)*ex(-t*7)+.12*sn(4.1*w)*ex(-t*14))*ex(-t*4)*min(1,t*300)})}],
  /* strings under a finger */
  nyl:[[43,50,57,64,71],1.4,(a,f)=>{pluck(a,f,.3,.9966);const b=bp(a.slice(),190,1.6);each(a,(t,i)=>a[i]+b[i]*.8);lp(a,4200)}],
  twg:[[40,47,54,61,68],1.9,(a,f)=>{pluck(a,f,.72,.9982);const b=bp(a.slice(),1500,.9);each(a,(t,i)=>th((a[i]*.8+b[i]*.9)*1.6)*(1-.34*(.5-.5*Math.cos(T*6.2*t))*min(1,t*6)));lp(a,4600)}],
  stm:[[52,59,66],.24,(a,f)=>{pluck(a,f,.55,.965);hp(a,240);lp(a,3600)}],
  /* wind, bows and voices. They swell, they do not hit */
  org:[[48,55,62,69],2.4,(a,f)=>{each(a,t=>{const w=T*f*t*(1+.0016*sn(T*6*t));return(sn(w)+.55*sn(2*w)+.3*sn(3*w)+.14*sn(4*w))*min(1,t*60)})}],
  brs:[[46,53,60,67],1.9,(a,f)=>{choir(a,f*1,[-.004,0,.0045,.0022],t=>1);lp(a,t=>420+2300*min(1,t*9)*(.55+.45*ex(-t*2.2)));lp(a,t=>700+3000*min(1,t*9));each(a,(t,i)=>a[i]*min(1,t*28))}],
  str:[[48,55,62,69,76],3,(a,f)=>{choir(a,f,[-.006,-.003,0,.0035,.0062],t=>1);lp(a,2700);lp(a,3400);hp(a,110);each(a,(t,i)=>a[i]*min(1,t*8))}],
  pad:[[48,55,62],3.6,(a,f)=>{choir(a,f,[-.0045,0,.0052],t=>1);lp(a,900);lp(a,1000);each(a,(t,i)=>a[i]*min(1,t*2.6))}],
  cho:[[52,59,66,73],3,(a,f)=>{choir(a,f,[-.005,0,.0048,.002],t=>1);const b=bp(a.slice(),1080,4),c=bp(a.slice(),2500,5);bp(a,620,2.6);each(a,(t,i)=>(a[i]+b[i]*.5+c[i]*.12)*min(1,t*5))}]
 };
 /* nothing up high in these: half the numbers will do */const HALF=['bass','sub','dbl','chug','rho','str','pad','cho','org','brs','nyl','twg','tmp','taiko','toml','tomh','cgal'];
 return{K,HALF,names:Object.keys(K),make(n,i){const [M,d,f]=K[n],a=new Float32Array(d*S|0);f(a,M[i]?hz(M[i]):0);let p=1e-6,m=0;for(const v of a)m+=v/a.length;for(let j=0;j<a.length;j++)p=max(p,Math.abs(a[j]-=m));const k=min(S*.02|0,a.length>>1);for(let j=0;j<a.length;j++)a[j]*=.9/p;for(let j=0;j<k;j++)a[a.length-1-j]*=j/k;return a}};
}

/* ---------- the songs ----------
   Each has three themes, A B C, of eight bars, and is played in four acts the way a story is told: 起 it starts, 承 it grows, 轉 it turns, 合 it all comes together, a step higher. In a race the acts follow the road:
   the last one arrives with the finish. ch: the chord of every bar, steps of the scale (M: with a major third, a/b: half a bar each). m: the tunes, one character a sixteenth, 0-9 a-e steps of the scale, - holds, . rests.
   A line of L is [instrument, lowest heat it plays at, volume, side, acts it plays in (2+: only when act 2 comes round again), how, bars...]:
   m sings the tune, a sings under it, c plays tones of the chord (r root t third f fifth s seventh o octave T F an octave up), h strikes whole chords. D: drums, X loud x normal o soft */
const MIN=[0,2,3,5,7,8,10],MAJ=[0,2,4,5,7,9,11];
const SONGS={
/* the front page: a Sunday drive */
title:{bpm:108,sw:.18,root:53,sc:MAJ,sev:1,auto:1,g:.95,ch:{A:'0 5 1 4 0 5 3 4',B:'3 2 5 5 1 4 0 4',C:'3 4 2 5 1 4 0 0'},form:['A','B','C','A+2'],m:{
 A:['9-----7-9---b---','c---b-9-7-------','8-----a-c---a---','b---9-8-6---8---','9-----7-9---b---','e---c-b-c-------','a---c-b-a---9-7-','8-----9-8-------'],
 B:['c-------a---c---','b-------9---b---','c-b-9-7-5---7---','9---------------','8---a---c---e---','d---b---8---b---','9---7---b-------','8---------6-7-8-'],
 C:['a---c---e-------','d---b---8---b---','9---b---d-------','c---9---7-------','8---a---c---8---','b---8---6-------','7---------------','................']},
 L:[['bass',0,.9,0,'0123','c','r-....r.f-..o.f.','r-....r.f-..o.t.'],['rho',0,.5,-1,'0123','h','..x-..x-....x-..','..x-..x-..x...x-'],['nyl',0,.3,1,'123','h','....x...x..x..x.'],['whis',0,.52,0,'02','m'],['vib',0,.42,1,'1','m'],['oca',0,.5,0,'13','m'],['str',0,.26,-1,'123','h','x---------------'],['hrn',0,.34,-1,'3','a'],['mar',0,.24,1,'23','c','r.f.o.T.f.o.T.F.']],
 D:[['kick',0,.8,0,'0123','X.....x.x.......','X.....x.x....x..'],['rim',0,.5,0,'02','....x.......x...'],['snr',0,.42,0,'13','....x.......x...','....x.......x..o'],['hat',0,.34,1,'0123','x.xox.xox.xox.xo'],['shk',0,.3,-1,'123','xoxxxoxxxoxxxoxx']]},
/* Clover Downs: whistling with the windows down */
meadow:{bpm:152,root:55,sc:MAJ,ch:{A:'0 4 5 3 0 4 3 4',B:'5 3 0 4 5 3 1 4',C:'3 4 2 5 1 4 0 4'},form:['A','B','C','A+2'],m:{
 A:['7---9---b---9-b-','d---b---8-------','c---b-9-7---9---','a-------7-------','7---9---b---9-b-','d---b---8---b---','c-b-a-9-a---c---','b---------------'],
 B:['c---c-b-c---e---','c---a---7-------','b---b-9-b---e---','d-------b-------','c---c-b-c---e---','e---c---a---c---','8---a---c---a---','b-----a-9---8---'],
 C:['a---c---e-------','d---b---8---b---','9---b---d-------','c---9---7-------','8---a---c---8---','b---8---6-------','7-------9---b---','d-------b---8---']},
 L:[['bass',0,.95,0,'0123','c','r...f...o...f...','r...f...o...f...','r...f...o...f...','r...f...o.f.t...'],['nyl',0,.42,-1,'0123','h','..x...x...x...x.','..x...x...x..xx.'],['mar',1,.3,1,'0+13','c','r.f.o.f.T.f.o.f.','r.f.o.f.T.o.f.t.'],['whis',1,.5,0,'0','m'],['oca',1,.54,0,'13','m'],['vln',1,.4,0,'2','m'],['hrn',1,.36,-1,'1+23','a'],['str',1,.26,1,'23','h','x---------------'],['brs',2,.26,1,'13','h','x..x..x-........','........x..x..x-'],['cel',2,.18,-1,'3','c','o.T.F.T.o.T.F.T.']],
 D:[['kick',1,.85,0,'0123','X...x...X...x...','X...x...X...x...','X...x...X...x...','X...x...X.x.x...'],['snr',1,.5,0,'0123','....X..o....X...','....X..o....X..o','....X..o....X...','....X..o....X.xx'],['brush',0,.4,-1,'0123','x.xox.xox.xox.xo'],['hat',0,.32,1,'0123','..x...x...x...x.'],['tamb',2,.22,1,'0123','x.x.x.x.x.x.x.x.'],['clap',1,.3,0,'3','....x.......x...'],['toml',1,.42,-1,'0123','................','................','................','................','................','................','................','........x.x.x.xx']]},
/* Maple Pass: night runs down a mountain everybody knows */
maple:{bpm:156,root:57,sc:MIN,ch:{A:'5 6 4 0 5 6 0 0',B:'3 6 2 5 3 4M 0 4M',C:'2 6 0 4 5 2 3 4M'},form:['A','B','C','A+2'],m:{
 A:['c---b---9---7---','d---b---a---8---','b-------8---b---','9-----a-9---7---','c---b---c---e---','d---b---d---e-d-','b---------9-a-b-','e-------b-------'],
 B:['a---9-a-c---a---','a---8-a-d---a---','b---9-b-d---b---','c---9---7-------','a---a-9-a---c---','b---8---d---b---','9---b---e-------','d---b---8-------'],
 C:['9-------b-------','8-------a---8---','7-------9---b---','b-------8-------','c-------9---c---','b-------9-------','a---c---e---c---','d---------b-8-6-']},
 L:[['bass',0,.9,0,'013','c','r.o.r.o.r.o.r.o.','r.o.r.o.r.o.f.o.'],['bass',0,.9,0,'2','c','r-----r-f---o---'],['rho',0,.36,-1,'0123','h','..x...x...x...x.','..x...x..x..x.x.'],['str',0,.3,1,'0123','h','x---------------'],['led',1,.46,0,'0','m'],['vln',1,.42,0,'13','m'],['oca',1,.52,0,'2','m'],['led',1,.34,1,'3','a'],['hrn',1,.34,-1,'1+2','a'],['mar',1,.24,-1,'13','c','r.f.o.f.T.f.o.f.','r.f.o.T.F.T.o.f.'],['cho',2,.26,0,'23','h','x---------------'],['brs',2,.26,1,'3','h','x.....x...x-....','x.....x...x.x.x.']],
 D:[['kick',1,.9,0,'013','X...X...X...X...'],['kick',1,.8,0,'2','X.......x.x.....'],['snr',1,.48,0,'0123','....X.......X...','....X.......X..o','....X.......X...','....X..o.o..X.xx'],['clap',1,.36,0,'13','....X.......X...'],['oh',1,.26,1,'013','..x...x...x...x.'],['hat',0,.26,-1,'0123','xoxoxoxoxoxoxoxo'],['taiko',1,.5,0,'2','X.....x...x.....','X.....x...x.x.x.'],['taiko',2,.4,0,'3','X.....x.X.....x.'],['snr',1,.3,-1,'0123','................','................','................','................','................','................','................','....o...ooxxxxXX']]},
/* Copper Coast: salt, sand and a trumpet */
coast:{bpm:132,root:50,sc:MAJ,ch:{A:'0 0 3 4 0 5 3 4',B:'3 0 1 4 3 0 1/4 0',C:'5 4 3 4 5 4 3 4'},form:['A','B','C','A+2'],m:{
 A:['9---b---9-7-9---','b-----9-7-------','a---c---a-9-a---','b---8---b-------','9---b---9-7-9---','c-----b-9-------','a---c---e---c---','b---d---b-8-6---'],
 B:['c---a---c-e-c---','b---9---b-------','a---8---a-c-a---','b---d---b-------','c---a---c-e-c---','b---9---7-------','8---a---8---6---','7---------------'],
 C:['c-------9---c---','b-------8---b---','a-------c---a---','b---d---b---8---','e-------c---9---','d-------b---8---','c---a---c---e---','d-------------b-']},
 L:[['bass',0,.95,0,'0123','c','r..f..f-..f.r-..','r..f..f-..t.f-..'],['nyl',0,.42,-1,'0123','h','x..x..x...x.x...','x..x..x...x..x..'],['tpt',1,.44,0,'03','m'],['stl',1,.44,1,'1','m'],['oca',1,.5,0,'12','m'],['stl',1,.3,1,'023','c','....r.f.o...T.o.','....f.o.T...o.f.'],['tpt',1,.3,-1,'2','a'],['hrn',1,.34,-1,'3','a'],['str',1,.22,1,'23','h','x---------------'],['brs',2,.26,1,'0123','h','..x.....x..x....','..x..x......x-..'],['mar',2,.24,-1,'3','c','r.f.o.f.T.f.o.f.']],
 D:[['kick',1,.8,0,'0123','X..xX..xX..xX..x'],['rim',0,.42,-1,'0123','x..x..x...x.x...'],['shk',0,.4,1,'0123','xoxxxoxxxoxxxoxx'],['cgah',0,.4,1,'0123','..x..xx...x..xx.','..x..xx...x.xxx.'],['cgal',0,.42,-1,'0123','x......xx......x'],['snr',1,.4,0,'13','....X.......X..o','....X..o....X.oo'],['cow',2,.22,1,'123','x...x.x...x.x...'],['oh',1,.2,1,'3','..x...x...x...x.'],['tomh',1,.4,1,'0123','................','................','................','............x.xx']]},
/* Rattle Canyon: high noon at a hundred and forty kilometres an hour */
canyon:{bpm:148,g:.86,root:52,sc:MIN,ch:{A:'0 0 5 6 0 6 5 4M',B:'2 6 0 0 2 6 5 4M',C:'3 0 3 0 5 6 4M 4M'},form:['A','B','C','A+2'],m:{
 A:['7-------b-------','a-9-7---4-------','9-------7---9---','a---8---6-------','7-------b-------','d---c-a-b---a---','9---7---c-------','b-------8---6---'],
 B:['b---9---b---d---','d-------a-------','b---9-b-e---b---','9-------7-------','b---9---b---d---','d---c-b-a-------','c---b-a-9---7---','8-------------4-'],
 C:['a-------c-------','b-------7-------','a---c---e---c---','b-------9---7---','c-------e-------','d-------a---d---','b---8---b---d---','b---------------']},
 L:[['bass',0,.9,0,'0123','c','r.r.f.r.r.r.f.r.','r.r.f.r.r.r.f.t.'],['nyl',0,.4,-1,'0123','h','..xx..xx..xx..xx'],['twg',1,.56,0,'0','m'],['whis',1,.5,0,'13','m'],['tpt',1,.46,0,'2','m'],['twg',1,.34,1,'1','c','r-----f-----o---','r-----f---o-t---'],['tpt',1,.36,1,'3','a'],['hrn',1,.36,-1,'1+2','a'],['cho',1,.3,0,'23','h','x---------------'],['str',1,.24,1,'123','h','x---------------'],['brs',2,.26,-1,'13','h','x..x..x-........','x..x..x-....x.x.'],['twg',2,.34,-1,'3','c','r.f.o.f.r.f.o.f.']],
 D:[['kick',1,.8,0,'0123','X.....x.X.....x.'],['snr',1,.26,-1,'0123','x.xxX.xxx.xxX.xx'],['clap',1,.34,0,'0123','....x.......x...'],['tamb',1,.24,1,'0123','..x...x...x...x.'],['blk',0,.3,1,'0123','x..xx..xx..xx..x'],['toml',1,.4,-1,'13','x.xxx.xxx.xxx.xx'],['tmp',1,.5,0,'2','X...............','X.......x.......'],['tomh',1,.4,1,'0123','................','................','................','................','................','................','................','........x.xxx.xx']]},
/* Frostbite Peak: glass and thin air over a drum that will not wait */
frost:{bpm:164,root:59,sc:MIN,ch:{A:'0 5 2 6 0 5 3 4M',B:'5 6 0 2 5 6 4 0',C:'3 6 2 5 3 4M 0 4M'},form:['A','B','C','A+2'],m:{
 A:['b---9-b-e-------','c---b---9-------','d---b-d-b---9---','a-------8-------','b---9-b-e-------','c---e---c---b---','a---c---e---c---','b---------d---b-'],
 B:['9-------c---b---','a-------d---a---','b-------e---d---','b-------9-------','c---b-c-e---c---','d---c-d-8---a---','b---8---b---d---','e---------------'],
 C:['c-------a-------','d-------a-------','b-------9-------','9-----8-7-------','a---b---c---e---','d-------b-------','e-------b-------','8---b---d---b---']},
 L:[['sub',0,.8,0,'012','c','r-----..r---f---','r-----..r---o---'],['sub',0,.8,0,'3','c','r-..r-r-..r-f-o-','r-..r-r-..r-o-f-'],['cel',0,.3,-1,'0123','c','r.f.o.T.o.f.o.T.','f.o.T.F.T.o.T.o.'],['pad',0,.4,1,'0123','h','x---------------'],['cel',1,.44,0,'0','m'],['vln',1,.4,0,'13','m'],['oca',1,.5,0,'2','m'],['vln',1,.28,1,'1+3','a'],['hrn',1,.34,-1,'23','a'],['cho',1,.3,0,'123','h','x---------------'],['str',2,.26,1,'3','h','x..x..x...x..x..'],['rho',1,.28,-1,'12','h','..x.....x..x....']],
 D:[['kick',1,.9,0,'0123','X.........x.....','X.....x...x.....'],['snr',1,.5,0,'0123','....X..o.o..X..o','....X..o.o..X.oo'],['hat',0,.28,1,'0123','x.x.x.xox.x.x.xo'],['sleigh',0,.26,-1,'0123','x...x...x...x...'],['ride',1,.24,1,'23','x...x...x...x...'],['shk',2,.26,-1,'0123','xoxoxoxoxoxoxoxo'],['toml',1,.44,-1,'0123','................','................','................','..........x.x.xx']]},
/* Neon Harbour: rain on glass, one hand on the wheel */
harbour:{bpm:124,root:54,sc:MIN,sev:1,ch:{A:'5 6 4 0 5 6 0 0',B:'3 4 5 6 3 4M 0 0',C:'2 6 0 5 3 6 2 4M'},form:['A','B','C','A+2'],m:{
 A:['9-----7-9---b---','a-----8-6-------','b---a-8-b-------','9---------7-9-b-','c-----b-9---7---','d-----b-a---8---','b---9-7-9-------','e-------b-------'],
 B:['a---c---a-------','b---d---b-------','c---e---c---b---','a-------8---a---','a---c---e---c---','b---------d---b-','e---b---9---b---','7---------------'],
 C:['b-------9---b---','a-------8-------','9---b---e---b---','c-------9-------','a---9-a-c---a---','d---b-a-8-------','9---b---d---b---','b---8---d-------']},
 L:[['sub',0,.82,0,'0123','c','r.r.o.r.r.r.o.f.','r.r.o.r.r.r.f.o.'],['rho',0,.46,-1,'0123','h','x-----x-....x-..','..x-..x-..x-..x-'],['pad',0,.34,1,'0123','h','x---------------'],['sax',1,.44,0,'03','m'],['vib',1,.4,1,'1','m'],['led',1,.4,0,'12','m'],['mar',1,.24,1,'0+123','c','r.f.o.T.F.T.o.f.'],['led',1,.28,-1,'3','a'],['str',1,.26,1,'23','h','x---------------'],['stm',1,.32,-1,'13','h','..x..x....x..x..'],['brs',2,.24,1,'123','h','......x.x-......','x-........x.x-..']],
 D:[['kick',1,.92,0,'013','X...X...X...X...'],['kick',1,.8,0,'2','X.......X.x.....'],['snr',1,.44,0,'0123','....X.......X...'],['clap',1,.4,0,'0123','....X.......X...'],['hat',0,.28,1,'0123','x.xxx.xxx.xxx.xx'],['oh',1,.24,1,'13','..x...x...x...x.'],['cow',2,.18,-1,'13','..x..x..x..x..x.'],['tomh',1,.4,1,'0123','................','................','................','..........x.x...'],['toml',1,.42,-1,'0123','................','................','................','..............xx']]},
/* the boss: drums first */
boss:{bpm:166,root:48,sc:MIN,ch:{A:'0 0 5 4M 0 3 5 4M',B:'3 0 4M 0 3 0 5 6',C:'5 6 0 0 5 6 4M 4M'},form:['A','B','C','A+3'],m:{
 A:['7-------9-8-7---','b-----9-7-------','c-------b---9---','b-----8-6-------','7---9---b---e---','c-----a-7-------','c---b---9---c---','b---------------'],
 B:['a---c---e---c---','b-------9-------','8---b---d---b---','e-------b-------','a---c---e---c---','b---9-b-e-------','c---9---c---e---','d-------a---8---'],
 C:['9-------c-------','a-------d-------','b-------e---d---','b-------9---7---','c---e---c---9---','d---a---d-------','b---8---b---d---','d-------b-------']},
 L:[['bass',0,.95,0,'0123','c','r.r.r.o.r.r.t.f.','r.r.r.o.r.r.f.t.'],['chug',0,.36,-1,'0123','c','r.rrr.r.r.rrr.r.','r.rrr.r.r.r.r.rr'],['str',0,.3,1,'0123','h','x.x.x...x.x.x...','x.x.x...x.x.x.x.'],['brs',1,.44,0,'013','m'],['hrn',1,.5,0,'012','m'],['tpt',1,.4,1,'3','m'],['cho',1,.36,0,'0+123','h','x---------------'],['vln',1,.34,-1,'23','a'],['tpt',1,.3,1,'1','a'],['mar',2,.24,-1,'13','c','r.f.o.f.T.f.o.f.'],['brs',2,.28,-1,'2','h','x...x...x.x.x...']],
 D:[['kick',0,.95,0,'0123','X.x...x.X.x...x.'],['taiko',0,.6,0,'0123','X..x..x.X..x..x.','X..x..x.X.x.xxX.'],['snr',0,.46,0,'0123','....X.......X...','....X.......X.xx'],['hat',1,.26,1,'0123','x.x.x.x.x.x.x.x.'],['ride',1,.24,1,'13','x...x...x...x...'],['snr',2,.24,-1,'0123','oooooooooooooooo'],['tmp',0,.5,0,'0123','X.......x.......','X.......x...x.x.'],['toml',1,.5,-1,'0123','................','................','................','........x.x.xxxx']]},
/* the pit: somebody is whistling under a car */
shop:{bpm:98,g:1.25,sw:.3,root:58,sc:MAJ,sev:1,auto:1,ch:{A:'1 4 0 5 1 4 0 0',B:'3 3 2 5 1 4 0 4'},form:['A','B','A','B'],m:{
 A:['c---b-a-c-------','a---9-8-6-------','9-----b-9-------','7-----9-7-------','8---a---c---e---','d---b-a-8-------','9---------------','....b---9---7---'],
 B:['e-----c-a-------','c---b---a---9---','b-----d-b-------','9---7---9-------','a---c---e---c---','b---a---8---6---','7---------------','........8---6---']},
 L:[['dbl',0,.9,0,'0123','c','r...t...f...T...','r...f...o...f...'],['rho',0,.42,-1,'0123','h','......x-......x-','..x-........x-..'],['vib',0,.46,1,'0','m'],['tpt',0,.38,0,'1','m'],['nyl',0,.46,1,'2','m'],['whis',0,.42,0,'3','m'],['hrn',0,.26,-1,'23','a']],
 D:[['kick',0,.42,0,'0123','X.......x.......'],['ride',0,.26,1,'0123','x...x..xx...x..x'],['brush',0,.42,-1,'0123','x...X..ox...X..o'],['rim',0,.3,1,'13','......x.......x.']]},
/* on the podium, still a little out of breath */
pod:{bpm:116,g:1.1,sw:.1,root:60,sc:MAJ,auto:1,ch:{A:'0 2 3 4 0 2 3/4 0',B:'5 2 3 0 1 4 0 4'},form:['A','B','A','B'],m:{
 A:['b---9---7-9-b---','b---d---b-------','c---a-c-e---c---','b-------8-------','b---9---7-9-b---','d---b---9-------','a---c---b---8---','7---------------'],
 B:['c---c-b-9---7---','9---b---9-------','a---a-9-7---a---','9-------7-------','8---a---c---a---','b---d---b---8---','9---b---e-------','d-------b-------']},
 L:[['bass',0,.9,0,'0123','c','r..r..f.o...f...','r..r..f.o...t...'],['nyl',0,.42,-1,'0123','h','..x...x...x...x.','..x..x....x.x...'],['oca',0,.48,0,'01','m'],['mar',0,.42,1,'2','m'],['whis',0,.42,0,'3','m'],['hrn',0,.38,-1,'123','a'],['str',0,.24,1,'123','h','x---------------'],['cel',0,.2,1,'3','c','o.T.F.T.o.T.F.T.']],
 D:[['kick',0,.75,0,'0123','X.....x.X.......','X.....x.X..x....'],['clap',0,.36,0,'0123','....x.......x...'],['snr',0,.3,0,'123','....x..o....x..o'],['shk',0,.36,1,'0123','xoxxxoxxxoxxxoxx'],['tamb',0,.18,-1,'23','..x...x...x...x.']]},
/* the tow truck takes its time */
over:{bpm:76,g:1.3,sw:.12,root:50,sc:MIN,sev:1,auto:1,ch:{A:'0 5 3 4M 0 5 4M 0'},form:['A','A','A','A'],m:{A:['b-------9---7---','9-------7-------','a---9---7---5---','6---------------','b-------9---b---','c-------9-------','b---8---6-------','7---------------']},
 L:[['dbl',0,.8,0,'0123','c','r-------f-------'],['rho',0,.48,-1,'0123','h','x-------x-------'],['tpt',0,.42,0,'02','m'],['nyl',0,.5,1,'13','m'],['str',0,.26,1,'123','h','x---------------']],
 D:[['brush',0,.36,0,'0123','x...x..ox...x..o'],['kick',0,.36,0,'0123','X.........x.....']]}
};
/* how loud each instrument plays, how much of it hangs in the air, how many octaves the tune is moved for it, where its chords lie */
const MIXV={kick:.7,snr:1,rim:.62,brush:.62,clap:.78,hat:.58,oh:.42,ride:.4,crash:.6,tomh:.7,toml:.8,taiko:.8,shk:.62,tamb:.5,sleigh:.5,cgah:.62,cgal:.66,cow:.34,blk:.5,tmp:.6,bass:.46,sub:.74,dbl:.62,chug:.9,rho:.38,mar:.5,vib:.36,cel:.34,stl:.42,nyl:.6,twg:.44,stm:.62,org:.3,brs:.7,str:.56,pad:.78,cho:.5},
 /* and when one of the mallets, strings or horns has the tune */TUNE={mar:.9,vib:.36,cel:.5,stl:.68,nyl:.95,twg:.64,brs:.34},/* a story gets louder as it goes */TELL=[.86,.97,.94,1.12],
 WETS={snr:.3,rim:.5,clap:.5,blk:.5,mar:.5,vib:.6,cel:.8,stl:.6,nyl:.3,twg:.8,rho:.4,cho:.6,str:.4,brs:.4,tomh:.4,cgah:.4,cow:.4},SHIFT={cel:12,whis:12,nyl:0,brs:0},SPAN={rho:55,nyl:52,str:55,brs:53,pad:52,cho:57,org:55,stm:57};
/* those who sing. w: reeds, d: how far apart they are tuned, x: how much of each, lp: how open (x the note), en: how much it opens as it starts, br: breath, vb vr: how far and fast it trembles, at: how gently it starts, gl: how it slides */
const VOX={
 whis:{w:['sine'],d:[0],x:[1],lp:8,br:.1,vb:17,vr:5.4,at:.05,gl:.07,v:.25},oca:{w:['triangle','sine'],d:[0,1200],x:[.86,.14],lp:3.4,br:.12,vb:11,vr:4.9,at:.04,gl:.05,v:.29},
 led:{w:['sawtooth','sawtooth'],d:[-7,7],x:[.5,.5],lp:3.6,en:.9,vb:13,vr:5.3,at:.035,gl:.055,v:.45},vln:{w:['sawtooth','sawtooth'],d:[-5,4],x:[.55,.45],lp:5.4,pk:[2400,3],vb:21,vr:5.7,at:.065,gl:.06,v:.41},
 hrn:{w:['sawtooth','triangle'],d:[-3,3],x:[.42,.58],lp:2.6,en:.8,vb:6,vr:4.6,at:.06,gl:.06,v:.42},tpt:{w:['sawtooth'],d:[0],x:[1],lp:5,en:.7,pk:[1350,7],vb:15,vr:5.5,at:.03,gl:.045,v:.24},
 sax:{w:['sawtooth','square'],d:[0,4],x:[.6,.3],lp:4.4,en:.8,pk:[950,6],br:.05,vb:16,vr:5.2,at:.035,gl:.06,v:.28}};

/* ---------- the conductor ---------- */
/* how loud the band is next to the road */const MUV=.5;
const MU={bk:{},raw:[],step:0,next:0,id:'',want:'',act:0,heat:0,cool:0,rep:0,lead:{},pc:{},SR:32000,
 make(){const B=BAND(this.SR),Q=[];this.N={};for(const n of B.names)this.N[n]=B.K[n][0];const ask=forge(BAND,q=>this.raw.push(q));for(let r=0;r<6;r++)for(const n of B.names)if(r<this.N[n].length)Q.push([n,r,B.HALF.includes(n)?this.SR/2:this.SR]);this.left=Q.length;ask(Q)},
 wire(c,out){const G1=v=>{const g=c.createGain();g.gain.value=v;return g};this.c=c;const f=this.f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=16000;f.Q.value=.3;this.g=G1(1);f.connect(this.g);this.v=G1(save.music?MUV:0);this.g.connect(this.v);this.v.connect(out);
  this.side=[-1,0,1].map(s=>{const g=G1(1);if(s&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=s*.46;g.connect(p);p.connect(f)}else g.connect(f);return g});
  /* the room they play in: warm, not large */const n=c.sampleRate*1.5|0,ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/c.sampleRate;y+=(Math.random()*2-1-y)*(.5*Math.exp(-t*2.6)+.08);a[i]=y*Math.min(1,t*90)*Math.exp(-t*4.4)*.2}}const r=c.createConvolver();r.normalize=false;r.buffer=ir;this.e=G1(.55);this.e.connect(r);r.connect(f);
  /* and one echo in time with the song */this.d=c.createDelay(1.5);const fb=G1(.3),l=c.createBiquadFilter(),de=G1(.34);l.type='lowpass';l.frequency.value=2300;this.e.connect(de);de.connect(this.d);this.d.connect(l);l.connect(fb);fb.connect(this.d);l.connect(f)},
 shelf([n,i,sr,a]){const b=this.c.createBuffer(1,a.length,sr);b.getChannelData(0).set(a);(this.bk[n]||(this.bk[n]=[])).push([this.N[n][i],b]);this.left--},
 smp(n,m,t,v,s,d){const L=this.bk[n];if(!L)return;let b=L[0];if(m)for(const q of L)if(Math.abs(q[0]-m)<Math.abs(b[0]-m))b=q;const o=this.c.createBufferSource(),g=this.c.createGain();o.buffer=b[1];if(m)o.playbackRate.value=Math.pow(2,(m-b[0])/12);g.gain.setValueAtTime(v,t);if(d){g.gain.setValueAtTime(v,t+d);g.gain.setTargetAtTime(0,t+d,.045)}o.connect(g);g.connect(this.side[s+1]);if(WETS[n]){const w=this.c.createGain();w.gain.value=WETS[n];g.connect(w);w.connect(this.e)}o.start(t);if(d)o.stop(t+d+.26);o.onended=()=>g.disconnect()},
 /* one breath, many notes: each slides out of the one before, and only starts to tremble once it is held */
 sing(n,m,t,v,s,d,id){const c=this.c,V=VOX[n],f=440*Math.pow(2,(m-69)/12),L=this.lead[id],near=L&&t-L.e<.04&&Math.abs(L.m-m)<10,g=c.createGain(),lp=c.createBiquadFilter(),w=c.createOscillator(),wg=c.createGain(),f0=near?440*Math.pow(2,(L.m-69)/12):f*.975,rel=.075,end=t+d+rel+.08;lp.type='lowpass';lp.Q.value=.7;const top=Math.min(11000,f*V.lp);lp.frequency.setValueAtTime(V.en&&!near?top*(1-V.en*.62):top,t);lp.frequency.linearRampToValueAtTime(top,t+.07);lp.frequency.linearRampToValueAtTime(top*.78,t+Math.max(.1,d));
  w.frequency.value=V.vr;wg.gain.setValueAtTime(0,t);wg.gain.linearRampToValueAtTime(0,t+.14);wg.gain.linearRampToValueAtTime(V.vb,t+Math.min(.55,d+.1));w.connect(wg);w.start(t);w.stop(end);V.w.forEach((k,i)=>{const o=c.createOscillator(),x=c.createGain();o.type=k;o.detune.value=V.d[i];x.gain.value=V.x[i];o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f,t+V.gl);wg.connect(o.detune);o.connect(x);x.connect(lp);o.start(t);o.stop(end)});
  if(V.br&&AU.air){const o=c.createBufferSource(),b=c.createBiquadFilter(),x=c.createGain();o.buffer=AU.air;o.loop=true;b.type='bandpass';b.frequency.value=Math.min(9000,f*2);b.Q.value=2.4;x.gain.setValueAtTime(near?V.br*.5:V.br*1.8,t);x.gain.linearRampToValueAtTime(V.br*.5,t+.09);o.connect(b);b.connect(x);x.connect(g);o.start(t);o.stop(end)}
  let e=lp;if(V.pk){const p=c.createBiquadFilter();p.type='peaking';p.frequency.value=V.pk[0];p.gain.value=V.pk[1];p.Q.value=.9;lp.connect(p);e=p}e.connect(g);const a=v*V.v;g.gain.setValueAtTime(near?a*.72:0,t);g.gain.linearRampToValueAtTime(a,t+(near?.03:V.at));g.gain.linearRampToValueAtTime(a*.84,t+Math.max(V.at+.02,d*.8));g.gain.setTargetAtTime(0,t+d,rel*.42);g.connect(this.side[s+1]);const q=c.createGain();q.gain.value=.6;g.connect(q);q.connect(this.e);w.onended=()=>{g.disconnect();q.disconnect()};this.lead[id]={m,e:t+d}},
 /* the chord of a bar, or of half a bar. deg: which step of the scale, M: raised third */
 chord(S,k,bar,half){const q=S.ch[k].split(' ')[bar].split('/'),c=q[Math.min(half,q.length-1)];return{d:parseInt(c),M:c.includes('M')}},
 pitch(S,C,step,up){const n=((step%7)+7)%7;return S.root+up+12*Math.floor(step/7)+S.sc[n]+(C.M&&n===(C.d+2)%7?1:0)},
 /* chords lie as close together as they can: every tone is folded into the same octave, so the hands hardly move */
 voice(S,C,up,lo){const o=[];for(const i of S.sev?[2,4,6,0]:[0,2,4]){let m=this.pitch(S,C,C.d+i,up);while(m<lo)m+=12;while(m>=lo+12)m-=12;o.push(m)}return o.sort((a,b)=>a-b)},
 tone(S,C,up,l,lo){const i={r:0,t:2,f:4,s:6,o:7,n:8,T:9,F:11}[l];if(i===undefined)return 0;let r=this.pitch(S,C,C.d,up),k=0;while(r+k<lo)k+=12;while(r+k>=lo+12)k-=12;return this.pitch(S,C,C.d+i,up)+k},
 /* the line under the tune: the nearest tone of the chord at least a third below it */
 under(S,C,m,up){for(let q=m-3;q>m-13;q--)for(const i of [0,2,4])if((q-this.pitch(S,C,C.d+i,up))%12===0)return q;return m-12},
 bars(k){if(!this.pc[k]){this.pc[k]=k.split('').map((q,i,A)=>{let l=1;while(i+l<A.length&&A[i+l]==='-')l++;return[q,l]})}return this.pc[k]},
 plays(L,act,rep){const q=L[4],i=q.indexOf(String(act));if(i<0)return false;return q[i+1]!=='+'||rep>0},
 /* everything that starts on one sixteenth */
 at(S,st,t,h){const F=S.form[this.act].split('+'),k=F[0],up=+(F[1]||0),bar=(st>>4)&7,i=st&15,s16=15/S.bpm,C=this.chord(S,k,bar,i>>3),tl=S.auto?1:TELL[this.act];
  for(const L of S.D){if(h<L[1]||!this.plays(L,this.act,this.rep))continue;const n=L.length-5,q=L[5+bar%n][i];if(q==='.')continue;const m=L[0]==='tmp'?this.tone(S,C,up,'r',36):0;this.smp(L[0],m,t,tl*L[2]*MIXV[L[0]]*(q==='X'?1.1:q==='x'?.78:.4)*(.93+Math.random()*.14),L[3])}
  for(let j=0;j<S.L.length;j++){const L=S.L[j];if(h<L[1]||!this.plays(L,this.act,this.rep))continue;const how=L[5],n=L[0],P=how==='m'||how==='a'?S.m[k]:L,p=how==='m'||how==='a'?P[bar]:L[6+bar%(L.length-6)],[q,l]=this.bars(p)[i];if(q==='.'||q==='-')continue;const d=l*s16,vol=tl*L[2]*(i%4?.9:1)*(.95+Math.random()*.1);
   if(how==='h'){const V=this.voice(S,C,up,SPAN[n]||55),long=l>1;V.forEach((m,x)=>this.smp(n,m,t+(n==='nyl'||n==='stm'?x*.011:0),vol*MIXV[n]*(q==='X'?1.1:q==='o'?.5:.8)*(S.sev?.62:.74),L[3],long?d*.97:n==='brs'?.13:n==='str'?.14:n==='rho'?.24:0))}
   else if(how==='c'){const m=this.tone(S,C,up,q,n==='bass'||n==='sub'||n==='dbl'||n==='chug'?36:n==='cel'?72:n==='twg'?52:60);if(m)this.smp(n,m,t,vol*MIXV[n],L[3],n==='bass'||n==='sub'?Math.max(.1,(l>1?d:s16*1.8)*.94):n==='chug'?s16*.9:0)}
   else{let m=this.pitch(S,C,parseInt(q,16),up)+(SHIFT[n]||0);if(how==='a')m=this.under(S,C,m,up);if(VOX[n])this.sing(n,m,t,vol*(how==='a'?.85:1),L[3],d*.985,n+j);else this.smp(n,m,t,vol*TUNE[n],L[3],n==='brs'?d*.95:0)}}},
 play(id,now){if(this.want===id)return;this.want=id;if(now)this.cut=1},
 /* the lights go out: from the top, on the beat */
 go(){if(!this.c||!this.id)return;this.step=0;this.act=0;this.rep=0;this.next=this.c.currentTime+.04;this.heat=1;this.cool=0;this.smp('crash',0,this.next,.32,0)},
 /* a full nitro gets a cymbal, right on the next eighth */
 hit(){const S=SONGS[this.id];if(!S||!this.next)return;const s16=15/S.bpm;this.smp('crash',0,this.next+(this.step&1?s16:0),.22,1)},
 /* how far the story has come, and how hot it is: somebody next to you, nitro burning, the last stretch */
 scene(){const c=G.me,S=G.S;if(G.mode!=='run'||!S||!c)return[0,1];if(G.phase==='grid')return[0,0];if(G.phase!=='race')return[3,1];let p=clamp((c.s-S.start*DS)/((S.end-S.start)*DS),0,1);if(G.boss)p=Math.max(p,(1-clamp(G.boss.hp/G.boss.st.hp,0,1))*.9);const act=p<.24?0:p<.49?1:p<.74?2:3;let h=1;for(const o of G.cars)if(o!==c&&!o.dead&&Math.hypot(o.x-c.x,o.z-c.z)<10){h++;break}if((c.nit||0)>1||act===3||G.boss)h++;return[act,Math.min(3,h)]},
 tick(){const c=this.c;if(!c||c.state!=='running')return;for(let i=0;i<6&&this.raw.length;i++)this.shelf(this.raw.shift());const now=c.currentTime;this.v.gain.setTargetAtTime(save.music?MUV:0,now,.08);if(this.left>0||!save.music||document.hidden)return;
  const mf=G.paused?500:G.mode==='run'&&G.me&&G.me.dead&&!G.over?420:G.slow>0&&G.phase==='race'?900:G.hold?6500:16000;this.f.frequency.setTargetAtTime(mf,now,mf<5000?.06:.25);
  if(this.want!==this.id&&SONGS[this.want]){this.id=this.want;const S=SONGS[this.id],w=this.cut?.12:.5;this.cut=0;this.step=0;this.act=0;this.rep=0;this.heat=0;this.lead={};this.g.gain.cancelScheduledValues(now);this.g.gain.setTargetAtTime(0,now,w*.2);this.next=now+w;this.g.gain.setTargetAtTime(S.g||1,this.next-.02,.008);this.d.delayTime.setValueAtTime(Math.min(1.4,45/S.bpm),this.next-.02)}
  const S=SONGS[this.id];if(!S)return;const s16=15/S.bpm;let [a,h]=S.auto?[this.act,3]:this.scene();/* it heats up at once and cools slowly */if(h>=this.heat){this.heat=h;this.cool=now+4}else if(now>this.cool){this.heat=h;this.cool=now+4}if(h===0)this.heat=0;if(this.next<now)this.next=now+.05;
  while(this.next<now+.2){const st=this.step;if(!(st&15)){const bar=(st>>4)&7;/* a new act begins at the end of a phrase */if(st&&(bar===0||bar===4)){if(S.auto){if(bar===0){this.act=(this.act+1)%4;this.smp('crash',0,this.next,.2,1)}}else if(a!==this.act){this.act=a;this.rep=0;this.step=0;this.smp('crash',0,this.next,.32,1);this.smp('taiko',0,this.next,.3,0)}else if(bar===0)this.rep++}}
   this.at(S,this.step,this.next+(this.step&1?s16*(S.sw||0):0),this.heat);this.step++;this.next+=s16}}};
setTimeout(()=>{AU.make();MU.make()},200);
