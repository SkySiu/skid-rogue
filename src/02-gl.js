/* ---------- renderer and the toon outline pipeline of Walled City Brawl, rebuilt for crowds: every model is drawn in batches ---------- */
if(!window.THREE){document.body.innerHTML='<p style="padding:40px;color:#fff;font:18px sans-serif">The 3D library could not load. Connect to the internet and reload.</p>';throw new Error('three.js missing')}
const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,stencil:true,powerPreference:'high-performance'});
renderer.autoClear=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,3,420);scene.autoUpdate=false;
/* shared by every material: change it here and the whole picture follows */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),COL=c=>new THREE.Color(c);
/* the light comes over the viewer's left shoulder. GY: how high the ground under the action is */
const U={T:{value:0},GY:{value:0},L:{value:V3(-.45,.82,.46).normalize()},SH:{value:COL('#a89ed1')},TN:{value:COL('#ffffff')},FG:{value:COL('#8fc9d8')},FR:{value:new THREE.Vector2(90,170)},W:{value:.1},D:{value:40},
 SD:{value:new THREE.Vector2()},CAR:{value:Array.from({length:8},()=>new THREE.Vector4(0,-999,0,0))}};
/* shadows fall away from the light along the ground */
{const l=U.L.value;U.SD.value.set(-l.x/l.y,-l.z/l.y)}

/* one instance is six vec4: three matrix rows, colour A + flash, colour B + spare, ground (height, slope x, slope z) + spare. People add a seventh for their arms */
const VSH=`attribute vec4 aCol,sn,iM0,iM1,iM2,iA,iB,iS;
#ifdef POSE
attribute vec4 iP;
#endif
uniform float T;
#ifdef SWAY
uniform vec4 CAR[8];
#endif
vec3 dn;
vec3 wp(vec3 p,vec3 n){
#ifdef POSE
/* sn.w: 1 left arm, 2 right arm, 3 left leg, 4 right leg. iP: arm angles, leg swing */
if(sn.w>.5){float a=sn.w<1.5?iP.x:sn.w<2.5?iP.y:sn.w<3.5?iP.z:-iP.z;vec3 o=sn.w<2.5?vec3(sn.w<1.5?.3:-.3,1.02,0.):vec3(0.,.42,0.);float c=cos(a),s=sin(a);p-=o;p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z)+o;n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}
#endif
vec4 q=vec4(p,1.);vec3 w=vec3(dot(iM0,q),dot(iM1,q),dot(iM2,q));
#ifdef SWAY
float hh=max(0.,w.y-iM1.w);w.x+=sin(T*1.9+iM0.w*.35+iM2.w*.21)*hh*SWAY;w.z+=cos(T*1.5+iM0.w*.27)*hh*SWAY*.6;
#ifdef BEND
for(int i=0;i<8;i++){vec2 d=vec2(iM0.w,iM2.w)-CAR[i].xy;float l=length(d),k=smoothstep(4.6,1.2,l)*CAR[i].z;w.xz+=d/max(l,.2)*k*hh*BEND;w.y-=k*hh*.35*BEND;}
#endif
#endif
dn=vec3(dot(iM0.xyz,n),dot(iM1.xyz,n),dot(iM2.xyz,n));return w;}
`;
const VS=VSH+`varying vec4 vC;varying vec3 vN,vW;varying float vF;void main(){vec3 w=wp(position,normal);vN=dn;vW=w;float s=aCol.a;
vC=vec4(s<.5?aCol.rgb:s<1.5?iA.rgb*aCol.rgb:s<2.5?iB.rgb*aCol.rgb:s<3.5?aCol.rgb:iB.rgb,s);vF=iA.a;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
/* flat paint in two tones: slot 3 and 4 are lamps, they ignore shade and night */
const FS=`uniform vec3 L,SH,TN,FG;uniform vec2 FR;uniform float GY;varying vec4 vC;varying vec3 vN,vW;varying float vF;void main(){float d=dot(normalize(vN),L),e=fwidth(d)+.002;vec3 c=vC.rgb;
if(vC.a<2.5)c*=mix(SH,vec3(1.),smoothstep(.26-e,.26+e,d))*TN;c*=mix(vec3(1.),vec3(.74,.77,.93),clamp((GY-vW.y-2.5)/15.,0.,1.));c=mix(c,vec3(1.),vF);c=mix(c,FG,smoothstep(FR.x,FR.y,distance(vW,cameraPosition)));gl_FragColor=vec4(c,1.);}`;
/* The outline hull grows sideways on screen and only its depth is pushed back, so it shows at silhouettes and never pokes through neighbouring parts. */
const OVS=VSH+`uniform float W,D,m,b;varying vec3 vW;void main(){vec3 w=wp(position,sn.xyz);vW=w;vec4 p=viewMatrix*vec4(w,1.);float l=length(sn.xyz);if(l>.01){vec3 n=normalize(mat3(viewMatrix)*dn);
p.xy+=n.xy/max(length(n.xy),.35)*W*m*mix(1.,l,.6)*clamp(-p.z/D,.8,1.3);}gl_Position=projectionMatrix*p;vec4 q=projectionMatrix*vec4(p.xy,p.z-b,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`;
const OFS=`uniform vec3 FG,k;uniform vec2 FR;varying vec3 vW;void main(){gl_FragColor=vec4(mix(k,FG,smoothstep(FR.x,FR.y,distance(vW,cameraPosition))),1.);}`;
/* shadows are the model itself pressed flat on the ground; the stencil keeps overlaps one even tone */
const SVS=VSH+`uniform vec2 SD;void main(){vec3 w=wp(position,normal);vec2 c=vec2(iM0.w,iM2.w);float g=iS.x+dot(iS.yz,w.xz-c),h=max(0.,w.y-g);vec2 q=w.xz+SD*h;gl_Position=projectionMatrix*viewMatrix*vec4(q.x,iS.x+dot(iS.yz,q-c)+.05,q.y,1.);}`;
const mats={};
const uni=(...k)=>{const o={};for(const n of k)o[n]=U[n];return o};
function toonMat(d,ds){const k='t'+JSON.stringify(d||0)+(ds?1:0);return mats[k]||(mats[k]=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,defines:d||{},side:ds?THREE.DoubleSide:THREE.FrontSide,extensions:{derivatives:true},uniforms:uni('T','L','SH','TN','FG','FR','CAR','GY')}))}
/* thin: this shape belongs to something that gets one thick line round the whole of it (SIL) */
function inkMat(d,m,b,c,thin){const k='o'+JSON.stringify(d||0)+m+'_'+b+(c||'')+(thin?'t':'');if(mats[k])return mats[k];const q=mats[k]=new THREE.ShaderMaterial({vertexShader:OVS,fragmentShader:OFS,defines:d||{},side:THREE.BackSide,uniforms:Object.assign(uni('T','W','D','FG','FR','CAR'),{m:{value:thin?m*SIL.ink:m},b:{value:b},k:{value:COL(c||BLK)}})});q.full=m;q.depthWrite=b>0;return q}
function shadeMat(d){const k='s'+JSON.stringify(d||0);return mats[k]||(mats[k]=new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:'uniform vec3 SH;void main(){gl_FragColor=vec4(SH,1.);}',defines:d||{},side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:uni('T','SD','SH','CAR'),
 blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilFuncMask:1,stencilWriteMask:1,stencilZPass:THREE.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}))}

/* ---------- drawing many of one model ---------- */
let SC=null;/* which scene new batches join */
let ECO=0;/* 1 on phones that struggle: scenery, crowd and scraps stop casting shadows, smoke thins out */
const WHT=[1,1,1];
class Batch{
 /* o: ink line weight (0 none), push how far the line sits behind, under: the line is painted on the ground before anything stands there, all the way round, foot: that and the usual one, for things that lie on the ground and would lose the lower half of their line in it, sh casts a shadow, pose, sway, bend, ds double sided, ord draw order */
 constructor(geo,cap,o){o=o||{};const S=this.S=o.pose?28:24;this.cap=cap;this.n=0;this.a=new Float32Array(cap*S);const g=this.g=new THREE.InstancedBufferGeometry();g.index=geo.index;for(const k of ['position','normal','aCol','sn'])g.setAttribute(k,geo.attributes[k]);
  const ib=this.ib=new THREE.InstancedInterleavedBuffer(this.a,S,1);ib.setUsage(THREE.DynamicDrawUsage);['iM0','iM1','iM2','iA','iB','iS'].concat(o.pose?['iP']:[]).forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(ib,4,i*4)));g.instanceCount=0;
  const d={};if(o.pose)d.POSE=1;if(o.sway)d.SWAY=o.sway.toFixed(4);if(o.bend)d.BEND=o.bend.toFixed(3);const add=(m,r)=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=r;q.matrixAutoUpdate=false;(SC||scene).add(q);return q},ord=o.ord||0;
  this.f=add(o.mat||toonMat(d,o.ds),10+ord);if(o.ink!==0)this.o=add(inkMat(d,o.ink||1,o.push===undefined?.12:o.push,o.inkc,o.thin),o.under?8.2:20+ord);if(o.foot)this.u=add(inkMat(d,o.ink||1,-1.3,o.inkc,o.thin),8.2);if(o.sh)this.s=add(shadeMat(d),30);this.end()}
 begin(){this.n=0}
 /* m: 3x4 matrix, A and B: [r,g,b], fl: white flash 0..1, gy gx gz: ground under it */
 add(m,A,B,fl,gy,gx,gz,x){if(this.n>=this.cap)return -1;const a=this.a,i=this.n++*this.S;a.set(m,i);A=A||WHT;B=B||WHT;a[i+12]=A[0];a[i+13]=A[1];a[i+14]=A[2];a[i+15]=fl||0;a[i+16]=B[0];a[i+17]=B[1];a[i+18]=B[2];a[i+19]=x||0;a[i+20]=gy||0;a[i+21]=gx||0;a[i+22]=gz||0;a[i+23]=CID;if(CID)SIL.grow(m);return i}
 end(){const v=this.n>0;this.g.instanceCount=this.n;this.f.visible=v;if(this.o)this.o.visible=v;if(this.u)this.u.visible=v&&!ECO;if(this.m)this.m.visible=v;if(this.s)this.s.visible=v&&!(ECO&&this.cap>60);if(v){const r=this.ib.updateRange;r.offset=0;r.count=this.n*this.S;this.ib.needsUpdate=true}}
}
const rgbC={},rgb=c=>{if(typeof c!=='string')return c;let r=rgbC[c];if(!r){const k=COL(c);r=rgbC[c]=[k.r,k.g,k.b]}return r};
const shade=(c,k)=>{const q=rgb(c);return[q[0]*k,q[1]*k,q[2]*k]},hexOf=c=>'#'+new THREE.Color(...rgb(c)).getHexString();

/* ---------- shapes ----------
   A colour is '#hex', or 'A' / 'B' for the two paints an instance brings along ('A.8' is a darker shade of it), '*#hex' for a lamp, '@' for a lamp in colour B. */
const paintOf=s=>{if(s[0]==='A'||s[0]==='B'){const k=s.length>1?parseFloat(s.slice(1)):1;return[k,k,k,s[0]==='A'?1:2]}if(s[0]==='*'){const c=COL(s.slice(1));return[c.r,c.g,c.b,3]}if(s==='@')return[1,1,1,4];const c=COL(s);return[c.r,c.g,c.b,0]};
/* paints a shape and works out which way its ink line grows: corners are shared, so the line never splits. ol 0: no line of its own. part: see POSE */
function paint(g,col,ol,part){const P=g.attributes.position,N=g.attributes.normal,n=P.count,c=paintOf(col),C=new Float32Array(n*4),S=new Float32Array(n*4),map={},ks=[];
 for(let i=0;i<n;i++){C.set(c,i*4);S[i*4+3]=part||0;if(ol===0)continue;const k=Math.round(P.getX(i)*400)+','+Math.round(P.getY(i)*400)+','+Math.round(P.getZ(i)*400);ks.push(k);const m=map[k]||(map[k]=[]),v=[N.getX(i),N.getY(i),N.getZ(i)];if(!m.some(q=>q[0]*v[0]+q[1]*v[1]+q[2]*v[2]>.95))m.push(v)}
 if(ol!==0)for(let i=0;i<n;i++){let x=0,y=0,z=0;for(const v of map[ks[i]]){x+=v[0];y+=v[1];z+=v[2]}const l=Math.hypot(x,y,z),q=l>1.75?1.75/l:1;S[i*4]=x*q;S[i*4+1]=y*q;S[i*4+2]=z*q}
 g.deleteAttribute('uv');g.setAttribute('aCol',new THREE.BufferAttribute(C,4));g.setAttribute('sn',new THREE.BufferAttribute(S,4));return g}
/* P(shape, colour, x,y,z, rx,ry,rz, line, part) */
function P(g,col,x,y,z,rx,ry,rz,ol,part){if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);if(x||y||z)g.translate(x||0,y||0,z||0);return paint(g,col,ol,part)}
function merge(gs){gs=gs.flat(9).filter(Boolean);let nv=0,ni=0;for(const g of gs){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const o=new THREE.BufferGeometry();for(const [a,w] of [['position',3],['normal',3],['aCol',4],['sn',4]]){const r=new Float32Array(nv*w);let k=0;for(const g of gs){r.set(g.attributes[a].array,k);k+=g.attributes[a].array.length}o.setAttribute(a,new THREE.BufferAttribute(r,w))}
 const ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let k=0,b=0;for(const g of gs){const c=g.attributes.position.count;if(g.index){const s=g.index.array;for(let i=0;i<s.length;i++)ix[k++]=s[i]+b}else for(let i=0;i<c;i++)ix[k++]=i+b;b+=c}
 o.setIndex(new THREE.BufferAttribute(ix,1));return o}
/* move a finished group of shapes */
const put=(gs,x,y,z,rx,ry,rz,s)=>{gs=[gs].flat(9);const m=new THREE.Matrix4().compose(V3(x||0,y||0,z||0),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),typeof s==='number'?V3(s,s,s):s?V3(...s):V3(1,1,1)),r=new THREE.Matrix4().extractRotation(m);
 return gs.map(g=>{const sn=g.attributes.sn,w=[];for(let i=0;i<sn.count;i++)w.push(sn.getW(i));g.applyMatrix4(m);const v=V3();for(let i=0;i<sn.count;i++){v.set(sn.getX(i),sn.getY(i),sn.getZ(i)).applyMatrix4(r);sn.setXYZW(i,v.x,v.y,v.z,w[i])}return g})};
const copy=gs=>[gs].flat(9).map(g=>g.clone());
/* box with rounded edges. q 5 is smooth, 3 is a single bevel (cheap) */
/* LOD 1: models seen from the race camera use fewer corners */
let LOD=0;function rb(w,h,d,r,q){if(LOD){if(q===2);else if(q>3)q=3;else if(Math.max(w,h,d)<.5||Math.min(w,h,d)<.14||r<.05)return new THREE.BoxGeometry(w,h,d)}q=q||3;const e=q>3?.2:.34,g=new THREE.BoxGeometry(2,2,2,q,q,q),p=g.attributes.position,n=g.attributes.normal,H=[w/2-r,h/2-r,d/2-r];
 for(let i=0;i<p.count;i++){const u=[p.getX(i),p.getY(i),p.getZ(i)],o=u.map(v=>Math.sign(v)*Math.max(0,(Math.abs(v)-e)/(1-e))),l=Math.hypot(o[0],o[1],o[2])||1;
  p.setXYZ(i,Math.sign(u[0])*H[0]+o[0]/l*r,Math.sign(u[1])*H[1]+o[1]/l*r,Math.sign(u[2])*H[2]+o[2]/l*r);n.setXYZ(i,o[0]/l,o[1]/l,o[2]/l)}return g}
const lo=(n,m,r)=>LOD&&r<2.4?Math.min(n,m):n,bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cy=(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,lo(s||10,Math.max(a,b)<.2?6:11,a)),sp=(r,a,b)=>new THREE.SphereGeometry(r,lo(a||10,r<.35?6:8,r),lo(b||8,r<.35?4:6,r)),co=(r,h,s)=>new THREE.ConeGeometry(r,h,lo(s||8,8,r)),to=(r,t,a,b,c)=>new THREE.TorusGeometry(r,t,lo(a||6,5,r),lo(b||16,14,r),c);
/* sheared or pinched copy of a shape: f changes each point, normals are worked out again */
const bend=(g,f)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=f(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,v[0],v[1],v[2])}g.computeVertexNormals();return g};
/* flat outline (x,z pairs) raised to height h */
const slab=(pts,h,y)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8}).rotateX(-HP);if(y)g.translate(0,y,0);return g};

function resize(){const w=innerWidth,h=innerHeight;VW=w;VH=h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,PR));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();/* words and the stick are painted with every dot the screen has */DPR=Math.min(devicePixelRatio||1,ECO?2:3);ov.width=Math.round(w*DPR);ov.height=Math.round(h*DPR)}
const ov=$('ov'),OX=ov.getContext('2d');let VW=1,VH=1,DPR=1,PR=2;
