/* ---------- your car ----------
   There is one, and it stays. It has a name, a number, a pair of eyes and a memory: how far you have come together, what it went through, which parts it was allowed to keep.
   save.car: k body, n name, no number, A B paint, km, xp trust, trips, crowns, wins (bosses), keep {part:1}, rest {part:1} kept but left at home, scars [{i where, k what kind}], log [{d day, t what happened}], air best jump in seconds */
const TRUST=[0,90,230,430,700,1050,1480,2000,2650,3500],TNAME=['STRANGERS','ACQUAINTED','PALS','GOOD PALS','BEST PALS','FAMILY','INSEPARABLE','ONE HEART','OLD SOULS','LEGENDS'];
const trust=()=>{const x=save.car?save.car.xp:0;let l=0;while(l<9&&x>=TRUST[l+1])l++;return l},slots=()=>1+trust(),nameIt=()=>save.car?save.car.n:'IT';
const NAMES=['TOFU','WAFFLE','EGG TART','NUGGET','PICKLES','MOCHI','SIU MAI','RUSTY','PEANUT','DUMPLING','GINGER','BEANS','NOODLE','MILK TEA','PEPPER','TOAST','DIM SUM','OLIVE','TURNIP','CHA SIU','BUBBLES','MARBLE','SPROUT','BOLT','CLEMMIE','TINKER','BRAVE','OLD BOY'];
function adopt(k,n,no,A,B){save.car={k,n,no,A,B,km:0,xp:0,trips:0,crowns:0,wins:0,keep:{},rest:{},scars:[],log:[],air:0,far:0,born:Date.now()};story(BODY[k].o+'. Took it home.');store()}
/* the diary. New pages go in front */
const today=()=>{const d=new Date();return d.getDate()+' '+['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()]+' '+d.getFullYear()};
function story(t){const c=save.car;if(!c)return;c.log.unshift({d:today(),t});if(c.log.length>80)c.log.length=80;store()}
const placeOf=()=>G.S&&BIOME[G.S.o.biome]?BIOME[G.S.o.biome].n.toLowerCase().replace(/(^| )\w/g,m=>m.toUpperCase()):'the road';
/* time spent together. Says how much, and what the two of you are called now if that changed */
function bond(x){const c=save.car;if(!c)return 0;const a=trust();c.xp+=Math.round(x);const b=trust();if(b>a){story('We are '+TNAME[b].toLowerCase()+' now.');G.up=TNAME[b]}store();return Math.round(x)}
/* a repair that can be seen for ever */
function scar(why){const c=save.car;story(why);if(G.scN)return;/* one a trip, or it would soon be nothing but plaster */G.scN=1;const used=c.scars.map(s=>s.i),free=[0,1,2,3,4,5,6,7].filter(i=>!used.includes(i)),i=free.length?free[0]:c.scars.shift().i;c.scars.push({i,k:(c.scars.length+c.xp)%4});store()}

/* ---- its face. The headlamps are eyes with lids: it blinks, squints when it hurts, frowns on nitro, beams when you win, and looks where you point it ---- */
const EYEW=()=>merge([P(cy(1.3,1.3,.5,18),INK,0,0,0,HP),P(cy(1.08,1.08,.62,18),'*#fffbe8',0,0,.04,HP,0,0,0)]),PUPG=()=>merge([P(cy(.56,.56,.1,14),'*#15131f',0,0,0,HP,0,0,0),P(cy(.19,.19,.12,8),'*#ffffff',.2,.22,.02,HP,0,0,0)]),LIDG=()=>merge([P(new THREE.SphereGeometry(1.46,16,7,0,TAU,0,HP).scale(1,1,.62),'A.84',0,0,0),P(cy(1.47,1.47,.12,18).scale(1,1,.62),'A.62',0,0,0,0,0,0,0)]);
/* what was mended: a plaster, a riveted plate, tape, a door from some other car */
const SCARG=[()=>[P(rb(.56,.05,.17,.02),'#f0c69c',0,0,0,0,.78),P(rb(.56,.05,.17,.02),'#f0c69c',0,.012,0,0,-.78),P(rb(.17,.03,.17,.02),'#ffe3c4',0,.035,0,0,.78,0,0)],()=>[P(rb(.46,.05,.36,.03),STL,0,0,0),...[[.17,.12],[-.17,.12],[.17,-.12],[-.17,-.12]].map(q=>P(cy(.032,.032,.05,7),STD,q[0],.03,q[1],0,0,0,0))],()=>[-.09,.09].map(z=>P(rb(.56,.045,.12,.02),'#cdd5e6',0,0,z,0,z*2.4)),()=>[P(rb(.44,.05,.4,.05),'#ffb02e',0,0,0),P(rb(.44,.02,.05,.01),INK,0,.03,.08,0,0,0,0)]];
const STARG=()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU,r=i%2?.045:.1;i?s.lineTo(Math.sin(a)*r,Math.cos(a)*r):s.moveTo(0,r)}return merge([P(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}).rotateX(-HP),GLD,0,0,0)])};
const SIDE={hatch:.94,coupe:.92,buggy:.6,pickup:.99,tub:.94,bin:.97},DECKY={hatch:1.21,coupe:1.13,buggy:1.25,pickup:1.31,tub:1.3,bin:1.44};
/* [x,y,z,turn over] on this body */
const spotOf=(k,i)=>{const H=HOODY[k]+.02,W=SIDE[k],D=DECKY[k],n=k==='buggy'?.6:1;return[[.58*n,H,.62,0],[-W,.86,-.16,HP],[-.56*n,H-.02,1.3,0],[W,.8,.36,-HP],[.42*n,D,-1.36,0],[W,.96,-1.12,-HP],[-W,.95,1.1,HP],[-.44*n,D,-1.3,0]][i]};
/* ---- number and plates: white in front, yellow behind, as at home ---- */
const TAGT={},tagTex=(n,no)=>{const k=n+no;if(TAGT[k])return TAGT[k];const c=document.createElement('canvas');c.width=256;c.height=320;const x=c.getContext('2d'),go=()=>{x.clearRect(0,0,256,320);x.textAlign='center';x.textBaseline='middle';x.fillStyle=BLK;x.beginPath();x.arc(80,80,76,0,TAU);x.fill();x.fillStyle='#fbf8ff';x.beginPath();x.arc(80,80,67,0,TAU);x.fill();x.fillStyle='#1d1a2c';x.font=(String(no).length>1?84:100)+'px "Lilita One","Arial Black",sans-serif';x.fillText(no,80,86);
  [[164,'#fbf8ff'],[242,'#ffd23f']].forEach(([y,q])=>{x.fillStyle=BLK;x.fillRect(0,y,256,74);x.fillStyle=q;x.fillRect(7,y+7,242,60);x.fillStyle='#1d1a2c';let s=56;do x.font=(s-=2)+'px "Lilita One","Arial Black",sans-serif';while(x.measureText(n).width>224);x.fillText(n,128,y+41)});if(t)t.needsUpdate=true};let t=null;go();t=new THREE.CanvasTexture(c);t.anisotropy=4;if(document.fonts)document.fonts.load('40px "Lilita One"').then(go).catch(()=>{});return TAGT[k]=t};
const PLT={hatch:[1.845,.5,-1.69,.62],coupe:[1.975,.5,-1.835,.62],buggy:[0,0,-1.47,.98],pickup:[2.0,.66,-1.845,1.02],tub:[1.82,.52,-1.69,.66],bin:[1.8,.5,-1.52,.94]};
const tagGeo=k=>G1('tag'+k,()=>{const p=[],u=[],ix=[],q=(c,r,t,w,h,U)=>{const b=p.length/3;for(const [a,e] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(c[0]+r[0]*a*w/2+t[0]*e*h/2,c[1]-CH+r[1]*a*w/2+t[1]*e*h/2,c[2]+r[2]*a*w/2+t[2]*e*h/2);u.push(a<0?U[0]:U[2],1-(e<0?U[3]:U[1]))}ix.push(b,b+1,b+2,b,b+2,b+3)},N=BODY[k].num,L=PLT[k];
  if(N[3]===1)q([N[0],N[1],N[2]],[1,0,0],[0,1,0],N[4],N[4],[0,0,.625,.5]);else q([N[0],N[1],N[2]],[1,0,0],[0,Math.sin(N[3]),-Math.cos(N[3])],N[4],N[4],[0,0,.625,.5]);if(L[0])q([0,L[1],L[0]],[1,0,0],[0,1,0],.66,.19,[0,.5125,1,.74375]);q([0,L[3],L[2]],[-1,0,0],[0,1,0],.66,.19,[0,.75625,1,.9875]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);return g});
const TAGM=new THREE.ShaderMaterial({transparent:true,uniforms:{M:{value:null},TN:U.TN},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0002*gl_Position.w;}',fragmentShader:'uniform sampler2D M;uniform vec3 TN;varying vec2 u;void main(){vec4 t=texture2D(M,u);if(t.a<.4)discard;gl_FragColor=vec4(t.rgb*TN,t.a);}'});
const tagIn=sc=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),TAGM);m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=24;m.visible=false;sc.add(m);return m};

/* everything only your car has. Called right after drawCar, while _c still holds the body. o: the car as it is saved */
function drawOwn(S,c,o,dt){const L=c.L,f=L.fl,g=c.gy||0,gx=c.gx||0,gz=c.gz||0,T=U.T.value,A=c.A,add=(k,geo,m,x)=>{mMul(_t,_c,m);S.get('o'+k,geo,x||4,{sh:0,push:.05}).add(_t,A,0,f,g,gx,gz)};
 const tg=S.tag||(S.tag=tagIn(S.sc||scene));tg.visible=!c.dead;if(!c.dead){if(tg.k!==c.k)tg.geometry=tagGeo(tg.k=c.k);TAGM.uniforms.M.value=tagTex(o.n,o.no);tg.matrix.set(_c[0],_c[1],_c[2],_c[3],_c[4],_c[5],_c[6],_c[7],_c[8],_c[9],_c[10],_c[11],0,0,0,1);tg.matrixWorld.copy(tg.matrix)}
 o.scars.forEach(s=>{const p=spotOf(c.k,s.i);mE(_l,p[0],p[1]-CH,p[2],0,s.i*1.3,p[3],1.2);add('sc'+s.k,()=>merge(SCARG[s.k]()),_l,8)});
 for(let i=0;i<Math.min(9,o.wins);i++)for(const m of [1,-1]){mE(_l,m*(SIDE[c.k]+.01),1.03-CH,.62-i*.19,0,0,-m*HP);add('st',STARG,_l,20)}
 if(c.dead)return;const E=BODY[c.k].ey,hp=c.st?c.hp/c.st.hp:c.mood==='sad'?.2:1,go=c.bst>.3,hap=L.ft>0&&L.face==='h'||c.mood==='hap',ow=L.ft>0&&L.face==='x';
 /* lid: -1 wide open, 1.4 shut. tip: the outer end up (cross) or down (sad). Happy eyes are pushed up from below */let lid=go?-.05:hp<.35?.2:-1,tip=go?.42:hp<.35&&!go?-.4:0;L.low=damp(L.low===undefined?-1.5:L.low,hap&&!ow?-.12:-1.5,12,dt||.016);if(c.mood==='zzz')lid=1.36;L.lid=damp(L.lid===undefined?lid:L.lid,ow?1.3:lid,dt?16:0,dt||.016);L.tip=damp(L.tip||0,tip,12,dt||.016);const bl=L.blink<0&&!ow&&c.mood!=='zzz'?1.36:L.lid;
 const look=c.gaze?c.gaze[0]:clamp((c.w[0].s||0)*1.1,-.5,.5),lk=c.gaze?c.gaze[1]:c.airT>.3?-.3:0;
 for(const m of [1,-1]){const r=E[3],sy=E[4];mE(_l,m*E[0],E[1]-CH,E[2],0,0,0,r,r*sy,r);add('ew',EYEW,_l);mE(_l,m*E[0]+look*r*.62,E[1]-CH+lk*r*.5*sy,E[2]+r*.37,0,0,0,r*(hap?1.15:1),r*(hap?1.15:1)*sy,r);add('ep',PUPG,_l);mE(_l,m*E[0],E[1]-CH,E[2]-.02,bl,0,m*L.tip,r,r*sy,r);add('el',LIDG,_l,8);if(L.low>-1.3){mE(_l,m*E[0],E[1]-CH,E[2]-.02,-L.low,0,Math.PI,r,r*sy,r);add('el',LIDG,_l,8)}}}
/* hearts for a car that is happy to see you */
const love=(x,y,z,n)=>{for(let i=0;i<n;i++)FL.add({x:x+rnd(-1,1),y:y+rnd(0,.6),z:z+rnd(-.6,.6),vx:rnd(-1.4,1.4),vy:rnd(1.6,3.2),vz:rnd(-1,1),g:-1,m:6,pal:rnd(0,1)<.5?PF.pink:PF.red,s:rnd(.2,.36),life:rnd(.6,1.1),dly:i*.05})};
