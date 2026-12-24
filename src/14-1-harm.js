/* ---------- damage: what a battered car looks like, and how it drives ----------
   Three states. Each of them can be seen from afar and felt in the thumb.
   0 sound: a knock leaves a dent, and that is all.
   1 dented (below DMG[0] of its health): the bumper hangs down on one side and throws sparks, there is a little grey smoke, one front wheel runs out of true, and the car rocks and weaves a little.
   2 falling apart (below DMG[1]): the bumper is gone and the wing hangs, soot, black smoke, flames. That wheel staggers, the car rocks from corner to corner, its nose weaves and swings past its mark, it pulls towards the side
     that was hit, and it holds on less and is slower.
   One thing is behind all of it: the buckled wheel. lph is how far it has turned. The wheel leans, the corner over it dips and the nose swings, all in the same beat, and quicker the faster you go.
   c.bad: the state. c.lame: how badly it drives, 0 to 1.1, gliding so that nothing jumps. c.bent: the side that was hit, 1 left, -1 right. c.dl: how many dents, 0 to 7. c.hng: what hangs by one end, 1 bumper, 2 wing.
   This holds for everybody. Ram a rival often enough, and it is he who wobbles. How the dents are painted: 01-2-dent.js */
/* how badly it drives at the top and at the bottom of each state */
const LAME=[[0,0],[.3,.45],[.8,1.1]],/* of the wing, below that nothing is left */LAST=.15,
 /* a state only gets better once there is a little more than it takes, or it would flicker */badOf=(k,was)=>k<DMG[1]+(was>1?.05:0)?2:k<DMG[0]+(was>0?.05:0)?1:0,
 /* up to 4 is bent metal. From 5 on there is soot, and that only comes with the last state */dentsOf=k=>k>.93?0:k<DMG[1]?5+Math.min(2,(1-k/DMG[1])*3|0):clamp(Math.ceil((1-k)*6.2),1,4),lameOf=(k,b)=>lerp(LAME[b][0],LAME[b][1],clamp(b>1?1-k/DMG[1]:(DMG[0]-k)/(DMG[0]-DMG[1]),0,1)),
 hangs=c=>(c.bad===1&&!c.off.bf?1:0)|(c.bad===2&&!c.off.sp?2:0);
/* once a step for every car. Says how badly it drives */
function harm(c,dt){const k=clamp(c.hp/c.st.hp,0,1),was=c.bad,b=badOf(k,was),d=dentsOf(k);if(d&&!c.dl)c.bent=c.hitS||(chance(.5)?1:-1);c.dl=d;if(b!==was){c.bad=b;if(b>was)worse(c,b);else better(c,b)}if(b>1&&k<LAST)shed(c,'sp');c.hng=hangs(c);
 c.lame=damp(c.lame,lameOf(k,b),2.4,dt);if(c.lame<.004)c.lame=0;const p=c.lph;c.lph+=dt*(3+.2*Math.min(c.sp,36));
 /* once a turn the wheel comes down on its bad spot, and the whole car bounces */if(c.lame&&(p/TAU|0)!==(c.lph/TAU|0)&&c.nc>1&&c.sp>6&&!c.rd&&!c.boss){c.L.sqv-=2.9*c.lame;if(b>1&&near(c.x,c.z)<34)puff(c.x+c.R[0]*c.bent*TX+c.R[2]*TZ,c.gy+.15,c.z+c.R[6]*c.bent*TX+c.R[8]*TZ,rnd(.4,.6),WL.S.B.dust,.35,2)}return c.lame}
/* the same without any fuss: a stage begins, and the car is as it is */
function fitHarm(c){const k=clamp(c.hp/c.st.hp,0,1);c.bad=badOf(k,0);c.dl=dentsOf(k);c.off=c.bad>1?{bf:1,sp:k<LAST?1:0}:{};c.lame=lameOf(k,c.bad);c.hng=hangs(c);if(c.hitS)c.bent=c.hitS}
/* it just got worse */
function worse(c,b){const dn=near(c.x,c.z),y=c.gy;c.L.sqv-=4;if(dn<44){SFX.clank(c.x,c.z);sparks(c.x+c.R[2]*1.7,y+.3,c.z+c.R[8]*1.7,c.vx*.6,c.vz*.6,b>1?9:6,y);for(let i=0;i<b*3;i++)puff(c.x+c.R[2]*1.2+rnd(-.6,.6),c.y+.5,c.z+c.R[8]*1.2+rnd(-.6,.6),rnd(.6,1.1),b>1?'#4a4363':'#cfc8e4',rnd(.5,.8),2,rnd(1.5,3))}if(b>1)shed(c,'bf');
 if(!c.me||G.mode!=='run')return;buzz(b>1?[40,30,60]:[20,30,20]);if(b>1){addShake(.26);word('FALLING APART!',c.x,c.y+2.4,c.z,'#ff6b6b',34,{force:1,fol:c})}/* once each: what this means, and what helps */const q='hm'+b;if(!save.seen[q]&&hintT<=0){save.seen[q]=1;hint(b>1?'Badly damaged: it wobbles, pulls to one side and slows down. Pick up a first aid box':'Dented: it starts to wobble. The HP bar at the top shows how much it can still take',4.6);store()}}
/* mended: what hung or was lost is bolted on again */
function better(c,b){c.off=b?{bf:0,sp:0}:{};c.L.sqv+=6;if(c.me)SFX.bolt()}

/* what the wheel does to the nose. It stays below the 12 degrees from which the game calls it a slide, or nitro, smoke and tyres would go on and off with every beat. A boss is too heavy for much of it */
const weave=c=>{if(!c.lame||c.nc<2||c.rd||c.lift||c.dip>0)return 0;const h=c.lame*Math.min(1,c.sp/9)*(c.boss?.25:1);return h*(.115*c.bent*Math.sin(c.lph)+.05*Math.sin(c.lph*.29+c.id)+.04*c.bent*h)};
/* and to the body: how much it rocks right now, and where in the beat it is. The springs answer late, so they are told early. waddle: the eye gets to see more of the swinging nose than there really is */
const rocks=c=>c.dead||c.lift||c.dip>0?0:c.lame*Math.min(1,c.sp/8)*(c.nc>1?1:.5)*(c.rd?.4:1)*(1-.6*c.gut),beat=c=>Math.sin(c.lph+.7),waddle=c=>.115*c.bent*Math.sin(c.lph-1.3);

/* smoke, flames, and what scrapes along the road. Grey wisps first, then thick and black with fire in it */
function harmFx(c,dt){const b=c.dead?c.pit&&c.pit.on&&c.hp>1?badOf(c.hp/c.st.hp,0):3:c.bad;if(!b)return;const R=c.R,e=c.bent,q=c.me?1:ECO?.3:.5;if((c.hs=(c.hs||0)-dt)<0){c.hs=(b>2?.05:b>1?.075:.2)/(c.dead?1:q);const u=rnd(-.35,.35),x=c.x+R[2]*1.15+R[0]*u,z=c.z+R[8]*1.15+R[6]*u,y=c.y+.6;if(b<2)PUFFS.add(x,y,z,c.vx*.3,rnd(1.4,2.4),c.vz*.3,rnd(.36,.62),'#d9d3ea',rnd(.45,.7),1.3);
  else{PUFFS.add(x,y,z,c.vx*.3,rnd(1.8,3.2),c.vz*.3,rnd(.6,1.1),chance(.6)?'#4a4363':'#352e4c',rnd(.55,.9),1.5);if(chance(.6))FL.add({x:x+rnd(-.3,.3),y:c.y+.38,z:z+rnd(-.3,.3),vx:c.vx*.82,vy:1,vz:c.vz*.82,m:0,pal:0,s:rnd(.42,.76),life:.32})}}
 if(c.dead||c.nc<2||c.sp<7||c.rd||c.lift)return;/* the loose end of the bumper, or the rim of the bad wheel */const x=b<2?e*.86:e*(TX+.1),z=b<2?1.95:TZ;if((b>1||c.hng&1)&&chance(dt*(b>1?13:10)*q))BITS.add(2,c.x+R[0]*x+R[2]*z,c.gy+.12,c.z+R[6]*x+R[8]*z,c.vx*.45+R[0]*e*rnd(0,4),rnd(1.5,4.5),c.vz*.45+R[6]*e*rnd(0,4),rnd(.6,1),'#ffe27a',rnd(.16,.32),{h:c.gy});
 /* it loses a screw now and then */if(b>1&&chance(dt*1.3*q))BITS.add(0,c.x,c.y+.2,c.z,c.vx*.6+rnd(-3,3),rnd(3,6),c.vz*.6+rnd(-3,3),rnd(.12,.2),pick(['#aab4c8','#7884a0']),rnd(.8,1.3),{h:c.gy})}
