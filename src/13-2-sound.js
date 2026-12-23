/* a workshop (see SYN and BAND) runs in a worker; a browser that will not have one gets its sounds a few at a time right here. Orders are [name, version, sample rate] */
const forge=(F,got)=>{let w=null,ok=0,wait=[];const M={},here=Q=>{const go=()=>{const q=Q.shift();if(!q)return;const Y=M[q[2]]||(M[q[2]]=F(q[2]));got([...q,Y.make(q[0],q[1])]);setTimeout(go,18)};go()};
 try{w=new Worker(URL.createObjectURL(new Blob(['const F='+F+',M={};onmessage=e=>{for(const q of e.data){const Y=M[q[2]]||(M[q[2]]=F(q[2])),a=Y.make(q[0],q[1]);postMessage([...q,a],[a.buffer])}}'],{type:'text/javascript'})));w.onmessage=e=>{ok=1;wait=[];got(e.data)};w.onerror=()=>{if(ok)return;w=null;here(wait.splice(0))}}catch(e){w=null}
 return Q=>{if(!Q.length)return;if(w){if(!ok)wait.push(...Q);w.postMessage(Q)}else here(Q.slice())}};

/* ---------- the sound desk, after the one in Walled City Brawl ----------
   Music, rain and birds go through "out". Everything that happens on the road goes through "sx" and shares one echo, the hills around it, so that it all happens in the same place. */
/* how loud the road is next to the music. Both this and the last volume are Walled City Brawl's: at twice that, everything ran into the limiter and nobody could hear a thing. A little less still, because engines never pause */const SXV=.2;
const AU={ctx:null,bank:{},raw:[],asked:{},ts:1,SR:32000,
 init(){if(this.ctx){if(this.ctx.state!=='running'&&!document.hidden){const p=this.ctx.resume();if(p&&p.catch)p.catch(()=>{})}return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c;try{c=this.ctx=new C()}catch(e){return}this.wire(c);MU.wire(c,this.mb);
  /* unpacked a few at a time, whatever is asked for goes first */setInterval(()=>{for(let i=0;i<6&&this.raw.length;i++)this.shelf(this.raw.shift())},45);setInterval(()=>MU.tick(),60);setInterval(()=>RS.tick(),80);setInterval(()=>this.tend(),50)},
 wire(c){const G1=v=>{const g=c.createGain();g.gain.value=v;return g},m=save.mute;/* the very last thing: whatever is still too loud is rounded off, never cut */const end=c.createWaveShaper(),K=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i-1024)/1024*2,a=Math.abs(x);K[i]=Math.sign(x)*(a<.72?a:.72+.27*Math.tanh((a-.72)/.27))}end.curve=K;const pre=G1(.5);pre.connect(end);end.connect(c.destination);this.pre=pre;/* a second of breath, for whoever whistles */{const b=this.air=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  this.out=G1(m?0:.6);const cp=c.createDynamicsCompressor();this.out.connect(cp);cp.connect(pre);/* the band sits behind a tap that the big noises turn down */this.mb=G1(1);this.mb.connect(this.out);
  this.sx=G1(m?0:SXV);const l=c.createDynamicsCompressor();l.threshold.value=-13;l.knee.value=8;l.ratio.value=6;l.attack.value=.004;l.release.value=.12;this.sx.connect(l);l.connect(pre);
  const rv=this.rv=c.createConvolver();rv.normalize=false;this.r0=G1(.12);rv.connect(this.r0);this.r0.connect(this.sx);this.room(G.S?G.S.o.biome:'meadow');
  /* how far from you: 0 in your lap, 1 on the road, 2 the whole valley answers */this.bus=[0,.14,.42].map(w=>{const g=G1(1);g.connect(this.sx);if(w){const s=G1(w);g.connect(s);s.connect(rv)}return g})},
 /* what the country answers. [first echoes: seconds, how loud], how long it lingers, how dark, how much of it */
 room(b){if(!this.ctx||this.rm===b)return;this.rm=b;const c=this.ctx,sr=c.sampleRate,[E,d,k,v]={meadow:[[[.019,.3],[.047,.2],[.21,.1]],.4,.3,.6],maple:[[[.013,.4],[.029,.3],[.051,.24],[.16,.14],[.27,.1]],.7,.34,.9],coast:[[[.017,.3],[.24,.14]],.35,.4,.5],canyon:[[[.022,.4],[.062,.3],[.19,.42],[.35,.3],[.52,.2],[.74,.12]],1.5,.36,1.3],frost:[[[.016,.3],[.041,.2],[.33,.16]],.5,.22,.7],harbour:[[[.011,.5],[.019,.42],[.031,.4],[.052,.3],[.084,.24],[.13,.16]],.95,.6,1.1]}[b]||[[],.4,.4,.6],n=sr*Math.max(.8,d)|0,ir=c.createBuffer(2,n,sr);
  for(let ch=0;ch<2;ch++){const a=ir.getChannelData(ch);let y=0,z=0;for(let i=0;i<n;i++){const t=i/sr,q=k*Math.exp(-t*2.4)+.05;y+=(Math.random()*2-1-y)*q;z+=(y-z)*.8;a[i]=t<.014?0:z*Math.exp(-t*5.2/d)*.34*v}for(const [t,g] of E){const i=(t*(ch?1.08:1))*sr|0;for(let j=0;j<9;j++)if(i+j<n)a[i+j]+=g*v*(ch?-1:1)*[.1,.3,.6,.85,1,.85,.6,.3,.1][j]*.5}}this.rv.buffer=ir},
 set(){if(!this.ctx)return;const t=this.ctx.currentTime;this.out.gain.setTargetAtTime(save.mute?0:.6,t,.03);this.sx.gain.setTargetAtTime(save.mute?0:SXV,t,.03)},
 shelf([n,i,sr,a]){const b=this.ctx.createBuffer(1,a.length,sr);b.getChannelData(0).set(a);(this.bank[n]||(this.bank[n]=[])).push(b)},
 find(n){if(!this.bank[n]){for(let i=0;i<this.raw.length;i++)if(this.raw[i][0]===n){this.shelf(this.raw[i]);this.raw.splice(i,1);break}if(!this.bank[n]&&!this.asked[n+0])this.ask([n])}return this.bank[n]},
 /* what every race needs is made first; engines, places and voices when somebody wants them */
 make(){this.Y=SYN(this.SR);this.want=forge(SYN,q=>this.raw.push(q));const first=['ui','cnt','go','curtain','card','scrub','squeal','air','tier','nit1','nit2','nit3','jet','bov','shift','pops','cr0','cr1','land0','coin','dropin','ditch','clunk','swipe'];this.ask([...first,...this.Y.names.filter(n=>!/^(e_|a_|v_)/.test(n))]);this.ask(this.Y.names.filter(n=>/^(v_|e_na4)/.test(n)))},
 ask(L){const Q=[];for(let r=0;r<9;r++)for(const n of L){const q=this.Y.K[n];if(q&&r<q[0]&&!this.asked[n+r]){this.asked[n+r]=1;Q.push([n,r,this.Y.HALF.includes(n)?this.SR/2:this.SR])}}this.want(Q)},
 /* n: which one, v: how hard, r: how high, t: seconds from now, x z: where, i: this version and no other. Never the same version twice running, never quite the same pitch */
 vo:0,at:{},play(n,v,r,t,x,z,i){const c=this.ctx;if(!c||save.mute||c.state!=='running'||window.NOREN)return;v=v===undefined?1:v;const d=x===undefined?0:near(x,z);if(d>62)return;if(d)v*=Math.pow(1-d/62,1.4);if(v<.03)return;const L=this.find(n);if(!L)return;const now=c.currentTime,s0=now+(t||0),q=this.at[n]||(this.at[n]={t:-9,i:-1});if(Math.abs(s0-q.t)<.022||this.vo>32&&(LESS[n]||1)*v<.7)return;q.t=s0;if(i===undefined||!L[i]){i=Math.random()*L.length|0;if(i===q.i)i=(i+1)%L.length}q.i=i;
  const s=c.createBufferSource(),g=c.createGain();s.buffer=L[i];s.playbackRate.value=(r||1)*(FIXED[n]?1:rnd(.955,1.047))*this.ts;g.gain.value=v;let e=s;if(d>13){/* the air between takes the edge off */const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=9000*Math.exp(-(d-13)*.042);s.connect(f);e=f}e.connect(g);let o=g;if(d>2&&c.createStereoPanner){const p=c.createStereoPanner(),m=G.focus||G.me;p.pan.value=clamp((x-m.x)/24,-.8,.8);g.connect(p);o=p}const w=WALL[n]===undefined?1:WALL[n];o.connect(this.bus[d>24&&w?2:w]);this.vo++;s.onended=()=>{this.vo--;o.disconnect()};s.start(s0);
  if(BIG[n]&&v>.55)this.duck(BIG[n],s0);return s},
 /* the big ones: the band steps back for a moment */duck(k,t){const o=this.mb.gain;o.cancelScheduledValues(t);o.setTargetAtTime(k,t,.02);o.setTargetAtTime(1,t+.18,.25)},
 /* a sound that lasts as long as somebody keeps calling for it */
 lp:{},hold(n,v,r,pan,amb){const c=this.ctx;if(!c||save.mute||window.NOREN||!this.find(n))return;let L=this.lp[n];if(!L){if(v<.01)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=this.bank[n][0];s.loop=true;g.gain.value=0;s.connect(g);let o=g,p=null;if(pan!==undefined&&c.createStereoPanner){p=c.createStereoPanner();g.connect(p);o=p}o.connect(amb?this.out:this.bus[WALL[n]===0?0:1]);s.playbackRate.value=r||1;s.start(0,Math.random()*s.buffer.duration);L=this.lp[n]={s,g,o,p,v:0,u:0}}const p=performance.now();L.v=p-L.u<30?Math.max(L.v,v):v;L.u=p;L.s.playbackRate.setTargetAtTime((r||1)*(amb?1:this.ts),c.currentTime,.05);if(L.p)L.p.pan.setTargetAtTime(clamp(pan,-.8,.8),c.currentTime,.05);if(amb)L.a=1},
 tend(){const p=performance.now(),t=this.ctx.currentTime;for(const n in this.lp){const L=this.lp[n],on=p-L.u<150;L.g.gain.setTargetAtTime(on&&!save.mute?L.v:0,t,L.a?.5:on?.045:.09);if(p-L.u>(L.a?4000:2500)){L.s.stop();L.o.disconnect();delete this.lp[n]}}for(const m of this.mot||[])if(p-m.u>160)m.hush()},
 once(id,ms){const n=performance.now(),o=this.on||(this.on={});if(n-(o[id]||-1e9)<ms)return false;o[id]=n;return true}
};
/* 0: in your ear, 2: the whole valley answers. BIG: how far the band steps back. LESS below 1: can be left out when there is too much going on. FIXED: always the same note */
const WALL={ui:0,no:0,card:0,buy:0,bolt:0,coin:0,kit:0,can:0,cnt:0,pass:0,star:0,note:0,curtain:0,blip:0,tier:0,win:0,lose:0,spool:0,thunder:0,cheer:2,go:2,boom:2,bang:2,slam:2,cr2:2,nit3:2,nit2:2,airhorn:2,thorn:2,boss:2,clonk:2,honk:2,wstone:2,wsteel:2,pops:2,rumble:2,v_bear:2},
 BIG={boom:.36,slam:.42,cr2:.45,nit3:.55,boss:.3,thorn:.5,win:.25,lose:.25,rumble:.6,airhorn:.6},LESS={hub:.6,cowbell:.5,yell:.7,shift:.6,cr0:.8,can1:.7,tub:.7,logs:.7,drops:.6,splat:.7},FIXED={coin:1,tier:1,cnt:1,go:1,win:1,lose:1,boss:1,note:1,jingle:1,xbell:1,thorn:1,star:1,kit:1,buy:1};
const VOL=(x,z)=>{if(x===undefined)return 1;const d=near(x,z);return d>62?0:Math.pow(1-d/62,1.4)};

/* ---------- what is heard on the road ---------- */
const SFX=(()=>{const P=(...a)=>AU.play(...a),one=(id,ms,f)=>{if(AU.once(id,ms))f()},st=n=>Math.pow(2,n/12),
 /* what a thing is made of: when it breaks, and when it only gets knocked */
 BRK={crate:'crate',drum:'drum',boom:'drum',cone:'tub',hay:'whay',bale:'whay',tyre:'bounce',chev:'crate',chev2:'crate',snowman:'wsnow',ball:'pop',pump:'squish',flam:'duckie',gnome:'pot',bin:'can1',log:'logs',rockb:'wstone',snowb:'wsnow',door:'can1',hood:'cr0',wheel:'bounce'},
 KNK=Object.assign({},BRK,{crate:'logs',chev:'logs',chev2:'logs',ball:'bounce',gnome:'tub',pump:'plop'}),
 EDGE={fence:'wwood',logs:'wwood',rope:'wwood',haywall:'whay',tyres:'wtyre',armco:'wsteel',redrail:'wsteel',jersey:'wstone',redrock:'wstone'};
 return{
  /* panels and cards */ui(){P('ui')},no(){P('no')},card(i){P('card',1,1,i*.09)},buy(){P('buy')},bolt(){P('bolt')},kit(){P('kit')},can(){P('can')},cut(){P('curtain')},star(i){P('star',1,st((i||0)*2))},note(){P('note')},tick(){P('blip')},
  /* coins picked up in a row climb a scale */coin(){const n=performance.now();this.cn=n-(this.ct||0)<750?this.cn+1:0;this.ct=n;P('coin',.9,st([0,2,4,7,9,12,14,16,19][Math.min(8,this.cn)]))},
  /* three, two, one */count(){P('cnt')},go(){P('go');P('cheer',.28,1,.12)},pass(p){P('pass',1,1+(10-p)*.012)},near(){P('swipe')},tow(){one('tow',900,()=>P('whoosh',.8,.82))},
  win(){P('win');P('cheer',.9,1,.15);P('airhorn',.3,1.12,.5)},lose(){P('lose')},cheer(v){one('cheer',1500,()=>P('cheer',v))},boss(){P('boss')},
  /* car into car, car into the edge of the course */
  crash(v,x,z){one('cr',45,()=>{if(v<5.5)P('cr0',.4+v*.11,1,0,x,z);else if(v<12.5)P('cr1',.45+v*.05,1,0,x,z);else{P('cr2',Math.min(1.1,.6+v*.03),1,0,x,z);if(chance(.6))P('hub',.7,1,.34,x,z)}})},
  wall(v,x,z,k){one('wl',90,()=>{const q=Math.min(1.1,.3+v*.055);P(EDGE[k]||'wstone',q,1,0,x,z);if(v>5)P(v>11?'cr1':'cr0',q*.75,1,.004,x,z)})},
  clank(x,z){P('cr0',.8,1.1,0,x,z);P('hub',.6,1,.12,x,z)},gong(){P('clonk')},
  smash(k,x,z){P(BRK[k]||'cr0',1,1,0,x,z)},thud(k,b,x,z){one('th'+k,60,()=>P(KNK[k]||'cr0',Math.min(.9,b*.07),1.06,0,x,z))},
  boom(x,z){one('bm',60,()=>{P('boom',1,1,0,x,z);P('cr1',.7,.9,.03,x,z)})},bang(x,z){P('bang',1,1,0,x,z)},hurt(){one('hurt',120,()=>P('hurt'))},
  /* off the ground and back */
  land(k,x,z){k>.42?P('land1',.5+.6*k,1.08-.16*k,0,x,z):P('land0',.5+k,1.1,0,x,z)},slam(){one('slam',120,()=>P('slam'))},boing(x,z){one('bo',70,()=>P('boing',1,1,0,x,z))},
  /* drifts and nitro */
  tier(t){P('tier',.8+.12*t,1,0,undefined,0,t-1)},nitro(t){P('nit'+t);P('bov',.35+.15*t,1.1-.08*t)},burnt(){P('pops',.8)},shift(b){P('shift',.8);if(b)P('bov',.42,1.15,.02)},lift(){P('pops',.5,1.08)},
  /* the ditch */
  ditch(){P('dropin')},sling(q){P('sling',.6+.4*q,1.08-.12*q)},clunk(v,x,z){one('clk',70,()=>P('clunk',Math.min(1.15,.35+v*.1),1,0,x,z))},
  /* parts and the people who use them */
  punch(){P('punch')},horn(){P('airhorn')},honk(x,z){one('hk',260,()=>P('honk',1,1,0,x,z))},saw(){AU.hold('saw',.9,1)},plop(){P('plop')},splat(x,z){one('sp',60,()=>P('splat',1,1,0,x,z))},ping(){P('ping')},whizz(){P('whizz')},cluck(){P('cluck')},zap(){P('zap')},pop(){P('pop')},bub(){P('bubble')},slip(x,z){one('slp',200,()=>P('slipout',1,1,0,x,z))},
  splash(v,x,z){one('spl',110,()=>P(v>.7?'splash':'drops',v>.7?1:.9,1,0,x,z))},
  /* the world */
  bell(){one('bl',160,()=>P('xbell'))},trainHorn(){P('thorn')},trainRun(d){AU.hold('train',Math.max(0,1-d/85),1)},wind(d){AU.hold('gale',Math.max(0,1-d/60),1)},rumble(){P('rumble')},steam(){P('steam')},thunder(){P('thunder')},lob(){P('lob')},jingle(){P('jingle')},siren(){AU.sir=performance.now()+1700},creak(){P('creak')},
  yell(x,z){one('yl',900,()=>P('yell',.6,1,0,x,z))},/* the others are seen talking, not all heard */voice(d,x,z){if(x!==undefined&&chance(.6))return;one('vo',600,()=>P('v_'+d,x===undefined?1:.6,1,0,x,z))}}})();

/* ---------- engines: six short loops, each right for one speed of turning. The two nearest are heard, bent to fit; a lid opens with the throttle ---------- */
const MOTOR={hatch:'na4',coupe:'rot',buggy:'fl4',pickup:'v8',tub:'kei',bin:'dsl',cop:'i6',reap:'dsl',cone:'kei',riot:'v8'},REV=[1000,2200,3500,4900,6400,8000],GEARS=[.3,.47,.64,.82,1.03];
class Motor{constructor(){this.k='';this.u=0;this.s=[]}
 load(k){if(this.k===k&&this.s.length)return true;const L=REV.map((_,i)=>AU.find('e_'+k+i));if(L.some(q=>!q))return false;const c=AU.ctx;if(!this.f){this.f=c.createBiquadFilter();this.f.type='lowpass';this.f.Q.value=.6;this.g=c.createGain();this.g.gain.value=0;this.f.connect(this.g);if(c.createStereoPanner){this.p=c.createStereoPanner();this.g.connect(this.p);this.p.connect(AU.bus[1])}else this.g.connect(AU.bus[1])}for(const [s,g] of this.s){s.stop();g.disconnect()}this.k=k;this.s=L.map(b=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=b[0];s.loop=true;g.gain.value=0;s.connect(g);g.connect(this.f);s.start(0,Math.random()*b[0].duration);return[s,g]});return true}
 /* rpm, open: how far the throttle is down, v: how loud, bend: doppler */
 run(k,rpm,open,v,pan,bend){if(!this.load(k))return;const t=AU.ctx.currentTime;this.u=performance.now();let i=0;while(i<4&&rpm>REV[i+1])i++;const a=clamp((rpm-REV[i])/(REV[i+1]-REV[i]),0,1)*HP;this.s.forEach(([s,g],j)=>{s.playbackRate.setTargetAtTime(rpm/REV[j]*(bend||1)*AU.ts,t,.025);g.gain.setTargetAtTime(j===i?Math.cos(a):j===i+1?Math.sin(a):0,t,.03)});this.f.frequency.setTargetAtTime(lerp(700,2400+rpm*.9,open),t,.05);this.g.gain.setTargetAtTime(v,t,.05);if(this.p)this.p.pan.setTargetAtTime(clamp(pan||0,-.8,.8),t,.06)}
 hush(){if(this.g)this.g.gain.setTargetAtTime(0,AU.ctx.currentTime,.07)}}
/* the gearbox nobody has to touch: five gears, revs climbing in each, a lift in between (Drifting Tofu's). In a slide the wheels spin, in the air they scream. Says whether it just shifted up */
function revs(c,dt){const E=c.gb||(c.gb={g:0,r:1000,sh:0}),top=c.v0||c.st.vmax,v=c.sp,rr=g=>1000+7000*clamp(v/(top*GEARS[g]),0,1.12);let up=false,w;if(G.phase==='grid'){E.g=0;/* waiting for the lights: the thumb plays with the throttle */w=c.me&&G.inp&&G.inp.h?6300+900*Math.sin(G.rt*21):1500+2600*Math.pow(Math.max(0,Math.sin(G.rt*3.1+c.id*2)),3)}else{if(rr(E.g)>7700&&E.g<4&&c.nc>1){E.g++;E.sh=.13;up=true}else if(E.g>0&&v<top*GEARS[E.g-1]*.6)E.g--;w=rr(E.g);if(c.sk>.25)w=Math.max(w,5200+1900*c.sk+220*Math.sin(G.rt*27+c.id));w*=1+.07*c.bst;if(c.airT>.12)w=Math.max(w,8250);if(E.sh>0){E.sh-=dt;w*=.7}}
 E.r+=(Math.min(w,8800)-E.r)*Math.min(1,dt*(E.sh>0?24:12));return up}

/* ---------- everything that goes on for as long as it goes on ---------- */
function carSound(dt){if(!AU.ctx||AU.ctx.state!=='running')return;const S=WL.S,c=G.me,run=G.mode==='run',on=run&&!G.paused&&!G.lock&&(G.phase==='race'||G.phase==='grid'||G.phase==='fin');AU.ts=G.slow>0&&on?lerp(.6,1,clamp(G.ts,0,1)):1;AU.mot=AU.mot||[new Motor(),new Motor(),new Motor()];
 if(S){AU.room(S.o.biome);const q=run?on?1:.5:.7;if(!S.B.rain)AU.hold('a_'+S.o.biome,.7*q,1,undefined,1)}
 if(!on||!c)return;const sp=c.sp,v=clamp(sp/36,0,1.2),K=S.B.kind,wet=S.B.rain,gr=c.nc>1,H=AU;
 if(!c.dead){const up=c.up,E=c.gb||(c.gb={g:0,r:1000,sh:0});if(up){const b=chance(.75);SFX.shift(b);if(!b&&chance(.6))SFX.lift()}/* the throttle breathes with the slide */const op=E.sh>0?.12:c.airT>.12?.75:clamp(.55+.45*v-.3*Math.max(0,c.sk-.75)+.4*c.bst,.2,1.1);AU.mot[0].run(MOTOR[c.k]||'na4',E.r,op,(.26+.14*op+.1*c.bst)*(c.hp/c.st.hp<.3?1+.2*Math.sin(G.rt*31):1),0);
  /* tyres: a soft roar while they slide, a song only when it is really sideways; every surface has its own */
  if(gr){const s=c.sk,g=c.gut,dirt=c.surf>1,q=1-.6*g;if(dirt){const n=S.B.snow?'snow':K===1||S.o.biome==='coast'?'gravel':'grass';AU.hold(n,(.3+.4*s)*Math.min(1,sp/9),.8+.35*v)}else if(K===1){AU.hold('gravel',(.16*Math.min(1,sp/10)+.8*s)*q,.82+.3*v)}else if(K===2){AU.hold('snow',(.2*Math.min(1,sp/10)+.8*s)*q,.84+.3*v)}else{AU.hold('scrub',s*(wet?.3:.55)*q,.82+.26*v+.03*Math.sin(G.rt*9));if(!wet&&s>.6)AU.hold('squeal',(s-.6)*.7*clamp(sp/16,0,1)*q,.88+.22*v+.02*Math.sin(G.rt*13));if(wet)AU.hold('wetroad',(.35*v+.5*s)*q,.85+.3*v)}
   if(c.w.some(w=>w.on&&w.f===1)&&K===0&&sp>4)AU.hold('kerb',.5*Math.min(1,sp/14),clamp(sp/19,.45,1.8));if(c.wet>0&&sp>6)AU.hold('wetroad',.9,1.1)}
  /* down in the ditch: a knock at every joint, faster and faster, and the lip tearing at the rubber */if(c.gut>0&&sp>3){/* the longer it lasts, the higher it sings */AU.hold('ditch',(.55+.45*c.gut)*Math.min(1,sp/10),clamp(sp/20,.4,2)*(1+.2*Math.min(1,c.gT/1.3)));if(wet)AU.hold('ditchw',.9*Math.min(1,sp/12),.8+.4*v)}
  if(c.scr>0&&sp>4)AU.hold('scrape',.9*Math.min(1,sp/14),.8+.4*v);
  AU.hold('air',.32*v*v,.7+.5*v);if(c.tw>.2)AU.hold('wake',c.tw*.5*Math.min(1,v+.2),.85+.35*v);if(!c.nc&&c.y-c.gy>1.6)AU.hold('fall',clamp((c.y-c.gy)*.13,.1,.95),.75+Math.min(.7,Math.abs(c.vy)*.035));
  /* what is saved up can be heard: a turbo coming up to speed, and it waits, whistling softly, until you let go */if(c.bst>.12)AU.hold('jet',c.bst*(.42+.1*(c.nit||0)),.82+.08*(c.nit||0)+.16*v);else if(c.ch>.03&&G.phase==='race')if(c.dr)AU.hold('spool',.06+.16*c.ch,.5+.85*c.ch+(c.tier===3?.03*Math.sin(G.rt*34):0))}
 /* the two nearest rivals are heard coming, and going */const L=[];for(const o of G.cars)if(o!==c&&!o.dead){const d=near(o.x,o.z);if(d<48)L.push([d-(AU.mot[1].c===o||AU.mot[2].c===o?5:0),o,d])}L.sort((a,b)=>a[0]-b[0]);const T=L.slice(0,1).map(q=>q[1]);for(const m of [AU.mot[1],AU.mot[2]])if(!T.includes(m.c))m.c=null;for(const o of T){const m=AU.mot[1].c===o?AU.mot[1]:AU.mot[2].c===o?AU.mot[2]:!AU.mot[1].c?AU.mot[1]:AU.mot[2];m.c=o;revs(o,dt);const d=near(o.x,o.z)||1,vr=((o.x-c.x)*(o.vx-c.vx)+(o.z-c.z)*(o.vz-c.vz))/d,k=MOTOR[o.k]||'na4';m.run(AU.bank['e_'+k+5]?k:(AU.find('e_'+k+0),AU.ask(REV.map((_,i)=>'e_'+k+i)),'na4'),o.gb.r,.7,.34*Math.pow(1-Math.min(1,d/50),1.5),(o.x-c.x)/24,340/(340+vr*2.2));if(o.bst>.3)AU.hold('jet',o.bst*.4*VOL(o.x,o.z),.95)}
 /* people: they roar, and somebody always has a cowbell */const n=CROWD.noise;if(n>.08){AU.hold('crowd',Math.min(.6,n*.7),.96+.1*n);if(chance(dt*.35*n))AU.play('cowbell',.3+.3*n,1,0,c.x+rnd(-14,14),c.z+rnd(-9,9));if(chance(dt*.12*n))AU.play('yell',.3+.3*n,1.05,0,c.x+rnd(-14,14),c.z+rnd(-9,9))}
 let cs=0,cp=0;for(const o of G.cars)if(o.cop&&!o.dead&&o.k==='cop'){const q=VOL(o.x,o.z);if(q>cs){cs=q;cp=(o.x-c.x)/24}}if(AU.sir>performance.now())cs=Math.max(cs,.8);if(cs>.05)AU.hold('siren',cs*.9,1,cp)}
document.addEventListener('visibilitychange',()=>{if(!AU.ctx)return;document.hidden?AU.ctx.suspend():AU.ctx.resume()});
