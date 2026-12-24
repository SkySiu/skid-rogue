/* ---------- renderer and the toon outline pipeline of Walled City Brawl, rebuilt for crowds: every model is drawn in batches ---------- */
if(!window.THREE){document.body.innerHTML='<p style="padding:40px;color:#fff;font:18px sans-serif">The 3D library could not load. Connect to the internet and reload.</p>';throw new Error('three.js missing')}
const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,stencil:true});
renderer.autoClear=false;/* asking the chip whether a program is fine makes everybody wait until it has been built */renderer.debug.checkShaderErrors=/shader/.test(location.hash);
/* wipe every bit of the shadow mask, whatever was drawn last */{const f=renderer.clear.bind(renderer);renderer.clear=(...a)=>{renderer.state.buffers.stencil.setMask(255);f(...a)}}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,3,420);scene.autoUpdate=false;
/* shared by every material: change it here and the whole picture follows */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),COL=c=>new THREE.Color(c);
/* the light comes over the viewer's left shoulder. GY: how high the ground under the action is */
const U={T:{value:0},GY:{value:0},L:{value:V3(-.45,.82,.46).normalize()},SH:{value:COL('#a89ed1')},TN:{value:COL('#ffffff')},FG:{value:COL('#8fc9d8')},FR:{value:new THREE.Vector2(90,170)},W:{value:.1},D:{value:40},/* snow lies on everything that stands about */SNO:{value:0},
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
#ifdef PART
${HANGF}#endif
vec3 wp(vec3 p,vec3 n){
#ifdef POSE
/* sn.w: 1 left arm, 2 right arm, 3 left leg, 4 right leg. iP: arm angles, leg swing */
if(sn.w>.5){float a=sn.w<1.5?iP.x:sn.w<2.5?iP.y:sn.w<3.5?iP.z:-iP.z;vec3 o=sn.w<2.5?vec3(sn.w<1.5?.3:-.3,1.02,0.):vec3(0.,.42,0.);float c=cos(a),s=sin(a);p-=o;p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z)+o;n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}
#endif
#ifdef PART
/* sn.w: 5 front bumper, 6 wing, 7 shelf: there or not, one bit each in iB.w. 8 and 9 are the ears, turned about their root PV; how far, for both, is packed into iB.w */
if(sn.w>7.5){float u=floor(iB.w/1000.),e=(sn.w<8.5?u:iB.w-u*1000.)*.01-2.,g=sn.w<8.5?1.:-1.,r=-g*(PV.w+abs(e)*.12),c=cos(r),s=sin(r);p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);n=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);c=cos(e);s=sin(e);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z)+vec3(PV.x*g,PV.yz);n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}
else if(sn.w>4.5){if(mod(floor(mod(iB.w,8.)/exp2(floor(sn.w-4.5))+.01),2.)<.5)p=vec3(0.,1e5,0.);else if(sn.w<6.5)hang(sn.w,p,n);}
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
const VS=VSH+`uniform float SNO;varying vec4 vC;varying vec3 vN,vW;varying float vF,vS;
#ifdef PART
uniform vec3 L;varying vec3 vA,vB,vP,vM,vQ,vL;varying vec2 vD;varying float vK;varying vec4 vE;
#endif
/* cars (iS.w), smoke (iS.y) and whatever says so (iB.w) stay clean */
void main(){vec3 w=wp(position,normal);vN=dn;vW=w;float s=aCol.a;vS=SNO*step(iS.w,.5)*step(iS.y,4.)*step(iB.w,.5);vF=iA.a;
#ifdef PART
/* a pattern (see PATF): iB.w holds the loose parts, then the pattern, then its belt line. sn.w 4 is enamel that only takes paint when there is a pattern; a tofu car has a painted bumper too */
{float u=floor(iB.w/8.+.01),i=mod(u,16.);if(i>.5&&s<.5&&(abs(sn.w-4.)<.5||i<1.5&&abs(sn.w-5.)<.5))s=1.;vK=s>.5&&s<2.5&&sn.w<6.5?i:0.;vA=iA.rgb*aCol.rgb;vB=iB.rgb*aCol.rgb;vP=position+vec3(0.,.62-mod(floor(u/16.),128.)*.01,0.);vM=normal;}
/* how battered it is (01-2-dent.js), and the light as the car sees it. sn.w 3 is glass, 2 is nothing that dents */
{float u=dmg_();vE=vec4(abs(sn.w-2.)<.5?0.:mod(u,8.)/7.,mod(floor(u/32.),2.)*2.-1.,floor(u/64.),abs(sn.w-3.)<.5?1.:0.);vL=vec3(dot(vec3(iM0.x,iM1.x,iM2.x),L),dot(vec3(iM0.y,iM1.y,iM2.y),L),dot(vec3(iM0.z,iM1.z,iM2.z),L));}
/* what sticks to the car comes along with the flash: mud and snow, eight steps each */{float k=floor(iA.a*.5+.001);vF=iA.a-2.*k;vD=vec2(mod(k,8.),floor(k/8.+.01))/7.;vQ=position;}
#endif
vC=vec4(s<.5?aCol.rgb:s<1.5?iA.rgb*aCol.rgb:s<2.5?iB.rgb*aCol.rgb:s<3.5?aCol.rgb:iB.rgb,s);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
/* flat paint in two tones: slot 3 and 4 are lamps, they ignore shade and night */
const FS=`uniform vec3 L,SH,TN,FG;uniform vec2 FR;uniform float GY;varying vec4 vC;varying vec3 vN,vW;varying float vF,vS;
#ifdef PART
varying vec3 vA,vB,vP,vM,vQ,vL;varying vec2 vD;varying float vK;varying vec4 vE;
${PATF}${DENTF}#endif
void main(){vec3 N=normalize(vN);float d=dot(N,L),e=fwidth(d)+.002;vec3 c=vC.rgb;
#ifdef PART
vec3 g=fwidth(vP);if(vK>.5)c=mix(vA,vB,pat(floor(vK+.5),vP,vM,g));
if(vE.x>.05&&vC.a<2.5)c=dent(c,vQ,vM,normalize(vL),vE,(g.x+g.y+g.z)*.4+.002);
if(vC.a<2.5&&vD.x+vD.y>.05){float n=sin(vQ.x*5.1+vQ.z*3.2)*sin(vQ.y*6.7+vQ.x*2.1+1.)+.6*sin(vQ.z*7.3+vQ.y*4.)*sin(vQ.x*8.1-vQ.z*2.),h=vQ.y+.62,q=(g.x+g.y+g.z)*.8+.004;
/* mud climbs up from the wheels, in splashes */if(vD.x>.05){float k=vD.x*1.02+.12+n*.2-h;k=max(k,(vD.x*1.5+.1-h)*step(.62,n)*2.);c=mix(c,mix(vec3(.46,.32,.22),vec3(.36,.24,.17),step(.18,n)),smoothstep(-q,q,k));}
/* snow settles from above */if(vD.y>.05)c=mix(c,vec3(.955,.975,1.),smoothstep(.57,.63,N.y-(1.-vD.y)*.46+n*.09));}
#endif
if(vS>0.&&vC.a<2.5)c=mix(c,vec3(.95,.97,1.),smoothstep(.55,.61,N.y)*vS);
if(vC.a<2.5)c*=mix(SH,vec3(1.),smoothstep(.26-e,.26+e,d))*TN;c*=mix(vec3(1.),vec3(.74,.77,.93),clamp((GY-vW.y-2.5)/15.,0.,1.));c=mix(c,vec3(1.),vF);c=mix(c,FG,smoothstep(FR.x,FR.y,distance(vW,cameraPosition)));gl_FragColor=vec4(c,1.);}`;
/* The outline hull grows sideways on screen and only its depth is pushed back, so it shows at silhouettes and never pokes through neighbouring parts. */
const OVS=VSH+`uniform float W,D,m,b;varying vec3 vW;void main(){vec3 w=wp(position,sn.xyz);vW=w;vec4 p=viewMatrix*vec4(w,1.);float l=length(sn.xyz);if(l>.01){vec3 n=normalize(mat3(viewMatrix)*dn);
p.xy+=n.xy/max(length(n.xy),.35)*W*m*mix(1.,l,.6)*clamp(-p.z/D,.8,1.3);}gl_Position=projectionMatrix*p;vec4 q=projectionMatrix*vec4(p.xy,p.z-b,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`;
const OFS=`uniform vec3 FG,k;uniform vec2 FR;varying vec3 vW;void main(){gl_FragColor=vec4(mix(k,FG,smoothstep(FR.x,FR.y,distance(vW,cameraPosition))),1.);}`;
/* shadows are the model itself pressed flat on the ground; the stencil keeps overlaps one even tone */
const SVS=VSH+`uniform vec2 SD;void main(){vec3 w=wp(position,normal);vec2 c=vec2(iM0.w,iM2.w);float g=iS.x+dot(iS.yz,w.xz-c),h=max(0.,w.y-g);vec2 q=w.xz+SD*h;gl_Position=projectionMatrix*viewMatrix*vec4(q.x,iS.x+dot(iS.yz,q-c)+.05,q.y,1.);}`;
const mats={};
const uni=(...k)=>{const o={};for(const n of k)o[n]=U[n];return o};
function toonMat(d,ds){const k='t'+JSON.stringify(d||0)+(ds?1:0);return mats[k]||(mats[k]=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,defines:d||{},side:ds?THREE.DoubleSide:THREE.FrontSide,extensions:{derivatives:true},uniforms:uni('T','L','SH','TN','FG','FR','CAR','GY','SNO')}))}
/* thin: this shape belongs to something that gets one thick line round the whole of it (SIL) */
function inkMat(d,m,b,c,thin){const k='o'+JSON.stringify(d||0)+m+'_'+b+(c||'')+(thin?'t':'');if(mats[k])return mats[k];const q=mats[k]=new THREE.ShaderMaterial({vertexShader:OVS,fragmentShader:OFS,defines:d||{},side:THREE.BackSide,uniforms:Object.assign(uni('T','W','D','FG','FR','CAR'),{m:{value:thin?m*SIL.ink:m},b:{value:b},k:{value:COL(c||BLK)}})});q.full=m;q.depthWrite=b>0;return q}
function shadeMat(d){const k='s'+JSON.stringify(d||0);return mats[k]||(mats[k]=new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:'uniform vec3 SH;void main(){gl_FragColor=vec4(SH,1.);}',defines:d||{},side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:uni('T','SD','SH','CAR'),
 blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilFuncMask:1,stencilWriteMask:1,stencilZPass:THREE.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}))}

/* ---------- the quick way to the graphics chip ----------
   Three hundred times a picture something has to be handed over: a model, how many of it, where they are. The library does that with great care and takes most of the time a phone has for a picture, and the phone gets hot.
   Everything here is alike, so it can go straight: a handful of programs, one small block of facts they all share (once per camera), and then for each model nothing but "this one, so many times".
   The library still runs the show: it calls stage() when it is the turn of the things painted at that point (its own hook for this, an ImmediateRenderObject) */
const RAW=(()=>{const on=renderer.capabilities.isWebGL2&&!!THREE.ImmediateRenderObject&&!/lib/.test(location.hash),gl=renderer.getContext(),st=renderer.state,F=new Float32Array(16*2+4*7+4*8),PG={},GEO_=new WeakMap(),ST=new Map();let ubo=null,un=0,cm=null,fresh=1;if(!on)return{on};
 const S2=s=>s.replace(/uniform [^;]+;/g,''),HEAD=v=>`#version 300 es
precision highp float;precision highp int;
#define varying ${v?'out':'in'}
layout(std140) uniform Z{mat4 projectionMatrix,viewMatrix;vec4 z0,z1,z2,z3,z4,z5,z6;vec4 CAR[8];};
#define cameraPosition z0.xyz
#define T z0.w
#define L z1.xyz
#define GY z1.w
#define SH z2.xyz
#define TN z3.xyz
#define FG z4.xyz
#define FR z5.xy
#define SD z5.zw
#define W z6.x
#define D z6.y
#define SNO z6.z
`,VIN=`layout(location=0)in vec3 position;layout(location=1)in vec3 normal;layout(location=2)in vec4 cl;layout(location=3)in vec4 s0;layout(location=4)in vec4 iM0;layout(location=5)in vec4 iM1;layout(location=6)in vec4 iM2;layout(location=7)in vec4 iA;layout(location=8)in vec4 iB;layout(location=9)in vec4 iS;
uniform vec4 op;
#define aCol vec4(cl.xyz*(cl.w*255.>7.5?2.:1.),mod(cl.w*255.+.5,8.)-.5)
#define sn (s0*vec4(4.,4.,4.,16.))
#define m op.x
#define b op.y
#define SWAYK op.z
#define BENDK op.w
`;
 /* kinds: 0 paint, 1 ink, 2 shadow, 3 a number for the outline. v: 1 sways, 2 bends for cars, 4 has arms and legs, 8 has loose parts */
 const prog=(kind,v)=>{const id=kind*16+v;if(PG[id])return PG[id];const src=[()=>[VS,FS],()=>[OVS,OFS],()=>[SVS,'uniform vec3 SH;void main(){gl_FragColor=vec4(SH,1.);}'],()=>[VSH+'varying float i;void main(){vec3 w=wp(position,normal);i=iS.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}','varying float i;void main(){gl_FragColor=vec4(1.,i/16.,0.,1.);}']][kind](),
   vs=HEAD(1)+VIN+(v&4?'#define POSE\nlayout(location=10)in vec4 iP;\n':'')+(v&1?'#define SWAY SWAYK\n':'')+(v&2?'#define BEND BENDK\n':'')+(v&8?'#define PART\nuniform vec4 pv;\n#define PV pv\n':'')+S2(src[0]).replace(/attribute [^;]+;/g,''),fs=HEAD(0)+(v&8?'#define PART\n':'')+(kind===1?'uniform vec3 k;\n':'')+'out vec4 o_;\n#define gl_FragColor o_\n'+S2(src[1]),P=gl.createProgram();
  for(const [t,c] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const q=gl.createShader(t);gl.shaderSource(q,c);gl.compileShader(q);gl.attachShader(P,q)}gl.linkProgram(P);if(renderer.debug.checkShaderErrors&&!gl.getProgramParameter(P,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('shader '+id+': '+gl.getAttachedShaders(P).map(q=>gl.getShaderInfoLog(q)).join(' ')+gl.getProgramInfoLog(P));gl.uniformBlockBinding(P,gl.getUniformBlockIndex(P,'Z'),0);return PG[id]={P,op:gl.getUniformLocation(P,'op'),k:gl.getUniformLocation(P,'k'),pv:gl.getUniformLocation(P,'pv'),a:NaN,b:NaN,c:NaN,d:NaN,h:null}};
 /* a model, packed to half its size: where, which way, colour and slot, which way the ink grows */
 const pack=g=>{let q=GEO_.get(g);if(q)return q;const A=g.attributes,n=A.position.count,B=new ArrayBuffer(n*28),f=new Float32Array(B),i8=new Int8Array(B),u8=new Uint8Array(B),i16=new Int16Array(B),p=A.position.array,N=A.normal.array,c=A.aCol.array,o=A.sn.array,r=Math.round;
  for(let i=0;i<n;i++){const x=Math.max(c[i*4],c[i*4+1],c[i*4+2])>1.002?2:1;f.set([p[i*3],p[i*3+1],p[i*3+2]],i*7);for(let j=0;j<3;j++){i8[i*28+12+j]=r(clamp(N[i*3+j],-1,1)*127);u8[i*28+16+j]=r(clamp(c[i*4+j]/x,0,1)*255);i16[i*14+10+j]=r(o[i*4+j]/4*32767)}u8[i*28+19]=r(c[i*4+3])+(x>1?8:0);i16[i*14+13]=r(o[i*4+3]/16*32767)}
  const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,B,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.index.array,gl.STATIC_DRAW);q={vb,ib,n:g.index.count,t:g.index.array.BYTES_PER_ELEMENT===4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};GEO_.set(g,q);return q};
 /* what one batch needs from the chip: its model and a place for its copies */
 const own=(b,geo)=>{const keep=gl.getParameter(gl.VERTEX_ARRAY_BINDING),q=pack(geo),va=gl.createVertexArray(),bf=gl.createBuffer(),at=(i,n,t,z,s,o,d)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,s,o);if(d)gl.vertexAttribDivisor(i,1)};gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);at(0,3,gl.FLOAT,false,28,0);at(1,3,gl.BYTE,true,28,12);at(2,4,gl.UNSIGNED_BYTE,true,28,16);at(3,4,gl.SHORT,true,28,20);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.ib);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,b.a.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<b.S/4;i++)at(4+i,4,gl.FLOAT,false,b.S*4,i*16,1);gl.bindVertexArray(keep);b.va=va;b.bf=bf;b.mod=q};
 /* the facts every program shares. Six blocks take turns, so that the chip never has to wait for one it is still reading */
 const facts=()=>{fresh=0;if(!ubo)ubo=Array.from({length:6},()=>{const q=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,q);gl.bufferData(gl.UNIFORM_BUFFER,F.byteLength,gl.DYNAMIC_DRAW);return q});F.set(cm.projectionMatrix.elements,0);F.set(cm.matrixWorldInverse.elements,16);const e=cm.matrixWorld.elements,l=U.L.value,c=(o,q,w)=>{F[o]=q.r;F[o+1]=q.g;F[o+2]=q.b;F[o+3]=w||0};F[32]=e[12];F[33]=e[13];F[34]=e[14];F[35]=U.T.value;F[36]=l.x;F[37]=l.y;F[38]=l.z;F[39]=U.GY.value;c(40,U.SH.value);c(44,U.TN.value);c(48,U.FG.value);F[52]=U.FR.value.x;F[53]=U.FR.value.y;F[54]=U.SD.value.x;F[55]=U.SD.value.y;F[56]=U.W.value;F[57]=U.D.value;F[58]=U.SNO.value;U.CAR.value.forEach((v,i)=>{F[60+i*4]=v.x;F[61+i*4]=v.y;F[62+i*4]=v.z;F[63+i*4]=v.w});
  const q=ubo[un=(un+1)%6];gl.bindBuffer(gl.UNIFORM_BUFFER,q);gl.bufferSubData(gl.UNIFORM_BUFFER,0,F);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,q)};
 const draw=L=>{if(fresh)facts();let mt=null,pg=null;const I=renderer.info.render;for(const q of L){const b=q.b;if(!b.n||!q.visible||ECO&&(q.fine||q.k===2&&b.cap>60))continue;if(q.mat!==mt)st.setMaterial(mt=q.mat);const p=q.p||(q.p=prog(q.k,b.v));if(p!==pg){st.useProgram(p.P);pg=p}if(b.dirty){b.dirty=0;gl.bindBuffer(gl.ARRAY_BUFFER,b.bf);gl.bufferSubData(gl.ARRAY_BUFFER,0,b.a,0,b.n*b.S)}gl.bindVertexArray(b.va);
   if(p.op){const m=q.thin?q.m*SIL.thin:q.m;if(p.a!==m||p.b!==q.push||p.c!==b.sw||p.d!==b.bn)gl.uniform4f(p.op,p.a=m,p.b=q.push,p.c=b.sw,p.d=b.bn)}if(p.k&&p.h!==q.c){p.h=q.c;gl.uniform3f(p.k,q.c[0],q.c[1],q.c[2])}if(p.pv&&p.e!==b.pv){p.e=b.pv;gl.uniform4f(p.pv,b.pv[0],b.pv[1],b.pv[2],b.pv[3])}
   gl.drawElementsInstanced(gl.TRIANGLES,b.mod.n,b.mod.t,0,b.n);I.calls++;I.triangles+=b.mod.n/3*b.n}gl.bindVertexArray(null)};
 const M0=new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(2.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}),M1=M0.clone();M1.transparent=true;
 return{on,own,/* for tests: everything in a scene */each(sc,f){const m=ST.get(sc);for(const k in m)m[k].forEach(f)},/* join the queue of a scene: drawn when it is the turn of r */put(sc,r,q){let m=ST.get(sc);if(!m){ST.set(sc,m={});const f=sc.onBeforeRender;sc.onBeforeRender=function(a,b,c){cm=c;fresh=1;f.apply(this,arguments)}}const id=r+(q.k===2?'t':'');let L=m[id];if(!L){L=m[id]=[];const o=new THREE.ImmediateRenderObject(q.k===2?M1:M0);o.renderOrder=r;o.matrixAutoUpdate=false;o.frustumCulled=false;o.render=()=>draw(L);sc.add(o)}q.visible=true;L.push(q);/* the same program one after the other */L.sort((a,b)=>a.k-b.k||a.b.v-b.b.v||a.mat.id-b.mat.id);return q},
  /* build the usual programs before the first race */warm(){for(const id of [0,1,3,4,8,16,17,19,20,24,32,33,35,36,48,56])prog(id>>4,id&15)}}})();

/* ---------- drawing many of one model ---------- */
let SC=null;/* which scene new batches join */
let ECO=0;/* 1 on phones that struggle: scenery, crowd and scraps stop casting shadows, smoke thins out */
const WHT=[1,1,1],NOPV=[0,0,0,0];
class Batch{
 /* o: ink line weight (0 none), push how far the line sits behind, under: the line is painted on the ground before anything stands there, all the way round, foot: that and the usual one, for things that lie on the ground and would lose the lower half of their line in it, sh casts a shadow, pose, sway, bend, part: has pieces that come off or ears that turn (pv: where they are rooted), hid: only its shadow is ever seen, ds double sided, ord draw order */
 constructor(geo,cap,o){o=o||{};const S=this.S=o.pose?28:24;this.cap=cap;this.n=0;this.a=new Float32Array(cap*S);const d={};if(o.pose)d.POSE=1;if(o.sway)d.SWAY=o.sway.toFixed(4);if(o.bend)d.BEND=o.bend.toFixed(3);if(o.part){d.PART=1;d.PV='vec4('+(o.pv||[0,0,0,0]).map(v=>v.toFixed(4)).join()+')'}const ord=o.ord||0,push=o.push===undefined?.12:o.push;
  if(RAW.on&&!o.mat){this.src=[geo,o];this.v=(o.sway?1:0)|(o.bend?2:0)|(o.pose?4:0)|(o.part?8:0);this.pv=o.pv||NOPV;this.sw=o.sway||0;this.bn=o.bend||0;this.dirty=0;RAW.own(this,geo);const c=rgb(o.inkc||BLK),sc=SC||scene,put=(r,q)=>RAW.put(sc,r,Object.assign({b:this,m:o.ink||1,push:0,c,thin:o.thin},q));
   if(!o.hid)this.f=put(10+ord,{k:0,mat:toonMat(0,o.ds)});if(o.ink!==0)this.o=put(o.under?8.2:20+ord,{k:1,push,mat:inkMat(0,1,push,0,0)});if(o.foot)this.u=put(8.2,{k:1,push:-1.3,fine:1,mat:inkMat(0,1,-1.3,0,0)});if(o.sh)this.s=put(30,{k:2,mat:shadeMat(0)});return}
  /* the library's way, for old phones and for the few with a paint of their own */
  const g=this.g=new THREE.InstancedBufferGeometry();g.index=geo.index;for(const k of ['position','normal','aCol','sn'])g.setAttribute(k,geo.attributes[k]);
  const ib=this.ib=new THREE.InstancedInterleavedBuffer(this.a,S,1);ib.setUsage(THREE.DynamicDrawUsage);['iM0','iM1','iM2','iA','iB','iS'].concat(o.pose?['iP']:[]).forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(ib,4,i*4)));g.instanceCount=0;const add=(m,r)=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=r;q.matrixAutoUpdate=false;(SC||scene).add(q);return q};
  if(!o.hid)this.f=add(o.mat||toonMat(d,o.ds),10+ord);if(o.ink!==0)this.o=add(inkMat(d,o.ink||1,push,o.inkc,o.thin),o.under?8.2:20+ord);if(o.foot)this.u=add(inkMat(d,o.ink||1,-1.3,o.inkc,o.thin),8.2);if(o.sh)this.s=add(shadeMat(d),30);this.end()}
 begin(){this.n=0}
 /* m: 3x4 matrix, A and B: [r,g,b], fl: white flash 0..1, gy gx gz: ground under it */
 add(m,A,B,fl,gy,gx,gz,x){if(this.n>=this.cap)return -1;const a=this.a,i=this.n++*this.S;a[i]=m[0];a[i+1]=m[1];a[i+2]=m[2];a[i+3]=m[3];a[i+4]=m[4];a[i+5]=m[5];a[i+6]=m[6];a[i+7]=m[7];a[i+8]=m[8];a[i+9]=m[9];a[i+10]=m[10];a[i+11]=m[11];A=A||WHT;B=B||WHT;a[i+12]=A[0];a[i+13]=A[1];a[i+14]=A[2];a[i+15]=fl||0;a[i+16]=B[0];a[i+17]=B[1];a[i+18]=B[2];a[i+19]=x||0;a[i+20]=gy||0;a[i+21]=gx||0;a[i+22]=gz||0;a[i+23]=CID;if(CID)SIL.grow(m);return i}
 end(){if(this.va){this.dirty=1;return}const v=this.n>0;this.g.instanceCount=this.n;if(this.f)this.f.visible=v;if(this.o)this.o.visible=v;if(this.u)this.u.visible=v&&!ECO;if(this.m)this.m.visible=v;if(this.s)this.s.visible=v&&!(ECO&&this.cap>60);if(v){const r=this.ib.updateRange;r.offset=0;r.count=this.n*this.S;this.ib.needsUpdate=true}}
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

/* how many dots the race may have. A big unfolded phone has over four million; flat paint with a thick line looks the same with two, and every dot is warmth in the hand. Lettering has its own canvases with every dot there is */
const DOTS=1.9e6,dots=()=>Math.min(devicePixelRatio||1,PR,clamp(Math.sqrt(DOTS/(innerWidth*innerHeight)),1.25,2));
function resize(){const w=innerWidth,h=innerHeight;VW=w;VH=h;renderer.setPixelRatio(dots());renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();/* words and the stick are painted with every dot the screen has */DPR=Math.min(devicePixelRatio||1,ECO?2:3);ov.width=Math.round(w*DPR);ov.height=Math.round(h*DPR)}
const ov=$('ov'),OX=ov.getContext('2d');/* has anything been painted on it this time? If not, it is taken away: a see-through sheet as big as the screen costs something even when it is empty */let OVD=1,ovV='';for(const k of ['fill','stroke','fillRect','fillText','strokeText','drawImage']){const f=OX[k];OX[k]=function(...a){OVD=1;return f.apply(this,a)}}const ovShow=()=>{const v=OVD?'visible':'hidden';if(v!==ovV)ov.style.visibility=ovV=v};
let VW=1,VH=1,DPR=1,PR=2;
