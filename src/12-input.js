/* ---------- controls: one thumb, exactly as in Drifting Tofu (its DtStick). The stick is a compass: it says where the nose should point ON SCREEN, how far you drag does not matter.
   Touching never jerks the car, because the ring appears with your finger already on its rim. Letting go keeps the direction and fires the nitro your slides have saved up. There is no button at all ---------- */
const input={x:0,y:0,h:0,kx:0,ky:0},joy={id:null,x:0,y:0,px:0,py:0,r:46,out:74,dead:12,pop:0,a:-HP},KY=.78;
const keys={};
/* a world direction as it looks on the tilted screen: [right, up] */
const onScreen=a=>{const x=Math.sin(a),y=-Math.cos(a)*KY,l=Math.hypot(x,y)||1;return[x/l,y/l]};
function joyMove(x,y){let dx=x-joy.x,dy=y-joy.y,l=Math.hypot(dx,dy);if(l>joy.out){/* the ring slides along with a thumb that wanders off */const k=(l-joy.out)/l;joy.x+=dx*k;joy.y+=dy*k;dx=x-joy.x;dy=y-joy.y;l=joy.out}joy.px=x;joy.py=y;if(l<joy.dead)return;input.x=dx/l;input.y=-dy/l}
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button,.ui'))return;if(!PLAY()||joy.id!==null)return;AU.init();joy.id=e.pointerId;const q=onScreen(G.me?G.me.aim:0);joy.x=e.clientX-q[0]*joy.r;joy.y=e.clientY+q[1]*joy.r;joy.px=e.clientX;joy.py=e.clientY;input.x=q[0];input.y=q[1];input.h=1;joy.pop=0},{passive:true});
addEventListener('pointermove',e=>{if(e.pointerId===joy.id)joyMove(e.clientX,e.clientY)},{passive:true});
const joyUp=e=>{if(e.pointerId===joy.id){joy.id=null;input.h=0}};addEventListener('pointerup',joyUp);addEventListener('pointercancel',joyUp);
/* arrows point the nose too, all let go fires the nitro. SPACE fires it without letting go */
const KM={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'f',KeyJ:'f'};
addEventListener('keydown',e=>{const k=KM[e.code];if(k){keys[k]=1;if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()}if(!e.repeat&&(e.code==='KeyP'||e.code==='Escape')&&PLAY())setPause(!G.paused);AU.init()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
/* x right, y up on the screen; nothing in either: keep pointing where you pointed. h: held */
function readInput(dt){const tx=(keys.r?1:0)-(keys.l?1:0),ty=(keys.u?1:0)-(keys.d?1:0),any=tx||ty;let x=0,y=0,h=0;
 if(joy.id!==null){x=input.x;y=input.y;h=1}
 else if(any){/* a key swings the compass over smoothly, so a tap is a nudge */const l=Math.hypot(tx,ty),a=Math.atan2(ty/l,tx/l),q=onScreen(G.me?G.me.aim:0),b=input.ka===undefined?Math.atan2(q[1],q[0]):input.ka,d=angd(b,a);input.ka=b+clamp(d*9*dt,-7*dt,7*dt)+Math.sign(d)*Math.min(Math.abs(d),1.2*dt);x=Math.cos(input.ka);y=Math.sin(input.ka);h=1}else input.ka=undefined;
 const P=navigator.getGamepads?navigator.getGamepads():[];for(const g of P){if(!g)continue;const a=g.axes[0]||0,c=-(g.axes[1]||0),l=Math.hypot(a,c);if(l>.3){x=a/l;y=c/l;h=1}if(g.buttons.some((b,i)=>i<4&&b.pressed)||g.buttons[7]&&g.buttons[7].value>.4)h=0;break}
 if(keys.f)h=0;return{x,y,h}}
