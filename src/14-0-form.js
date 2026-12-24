/* ---------- how well somebody drives today ----------
   Nobody's engine is ever touched to keep a race close: a rival's car is exactly as fast as what is bolted onto it. What changes is the driver. Every rival has a form, q, from 0 (half asleep) to 1 (faultless), and drive()
   in 06-phys.js turns it into late or early brakes, clean or ragged lines, nitro at the right moment or in the middle of a bend, slipstreams, closed doors, short cuts and plain mistakes.
   When you fall behind they get careless and show off for the crowd; when you come close they concentrate. But nobody can do more than he has in him, and nobody drives worse than he can help:
   whoever is really good leaves them all behind, whoever is really slow does not get waited for */
/* [the worst, the best] a rival can do on stage l (from 0). r: 0 the best driver of the nine, 1 the last. The best ones are nearly faultless from the first day, the last ones never will be: so the better you are,
   the more of them fall away behind you, and the fight at the front stays close */
const reach=(r,l)=>[clamp(.02+l*.04+(1-r)*.1,0,.7),clamp(.5+l*.036+(1-r)*.46,0,1)];
const settle=(a,q)=>{a.q=q;a.sk=lerp(.64,1.035,q);a.wob=lerp(.6,.05,q);a.slip=.4*Math.pow(1-q,1.5);a.dare=clamp(q*1.1-.2,0,.8)};
/* how good they have to be to keep up with somebody who is just good enough for stage l. Force them to be better than that, and you finish further forward; the distances stay small either way */
const par=l=>Math.min(.74,.24+l*.043);
/* what the last races have shown: about how good a rival must be to keep up with you. The next race starts from there */
const myForm=()=>save.form===undefined?.36:save.form;
/* the part everybody plays: so many metres ahead of you at first; towards the end the field draws together round the last place that counts, a few car lengths from first to last, and the last hundred metres decide */
function cast2(F){const L=F.slice().sort((a,b)=>a.rank-b.rank),n=L.length,K=Math.min(G.cut,n),ease=lerp(7,-2,Math.min(1,G.lvl/11));L.forEach((c,i)=>{const k=n>1?i/(n-1):.5;c.tg0=lerp(42,-30,k)+rnd(-5,5);c.tg1=(K-1-i-.5)*3.4-ease+rnd(-3,3);const a=c.ai,[lo,hi]=reach(c.rank,G.lvl);a.lo=lo;a.hi=hi;a.qi=clamp(myForm()+lerp(.1,-.08,k)+rnd(-.05,.05),lo,hi);a.show=0;settle(a,a.qi)});G.fm=myForm();G.fmT=0}
/* now and then: how much do you ask of them? */
function gauge(C,dt){if((G.fmT-=dt)>0)return;G.fmT=.5;let s=0,n=0;for(const c of C)if(!c.me&&!c.dead&&c.tg0!==undefined&&c.ai.qi!==undefined){s+=c.ai.qi;n++}if(n)G.fm=s/n}
function form(c,S,m,dt){const a=c.ai,gap=c.s-m.s,p=clamp((m.s-S.start*DS)/((S.end-S.start)*DS),0,1),tg=lerp(c.tg0*Math.min(1,p*9),c.tg1-clamp((G.fm-par(G.lvl))*46,-11,26),sst(.2,.88,p)),e=clamp(tg-gap,-70,70);
 /* while you hang on a hook or lie on your roof, nobody draws conclusions */if(!m.dead&&!m.lift&&!m.dip&&G.phase==='race')a.qi=clamp(a.qi+e*.0014*dt,a.lo,a.hi);
 /* it takes a moment to wake up, and a moment to nod off */const w=clamp(a.qi+e*.016,a.lo,a.hi);settle(a,a.q+clamp(w-a.q,-.2*dt,.28*dt));
 /* the best of them, on a very good day, have watched you closely: they drop a wheel into the gutter as well */if(!c.held&&c.rank<.5){const h=a.q>(c.hook?.68:.82)?1:0;if(h&&!c.hook&&!G.gutS&&near(c.x,c.z)<30){G.gutS=1;word(DRV[c.drv].n+' KNOWS THE GUTTER!',c.x,c.y+2.4,c.z,'#dfe4f5',24)}c.hook=h}
 /* what it looks like: sunglasses on whoever takes it easy in front of you, a headband on whoever means it */const cool=a.q<.34&&gap>9&&p>.04?1:a.q>.74&&gap>-45?2:0;if(cool!==(c.cool||0)&&(c.coolT||0)<G.time){c.coolT=G.time+(cool?3:1.6);c.cool=cool;c.L.cs=0;if(cool&&near(c.x,c.z)<36){c.L.face=cool===1?'h':'o';c.L.ft=1.4}}
 if(a.show>0)a.show-=dt;else if(c.cool===1&&!a.cn&&gap>16&&chance(dt*.22)){a.show=rnd(1.6,2.6);c.L.face='h';c.L.ft=2.4;c.lookB=1.5;c.lookS=chance(.5)?1:-1;if(near(c.x,c.z)<40&&chance(.5))SFX.voice(c.drv,c.x,c.z)}}
/* after a race: how good did they have to be? The middle of the field knows */
function learn(){const L=G.cars.filter(c=>!c.me&&c.tg0!==undefined&&!c.dead).map(c=>c.ai.qi).sort((a,b)=>a-b);if(L.length<3)return;const q=L[L.length>>1];save.form=clamp(lerp(myForm(),q,.45),.05,.95)}
