/* ---------- drawing the stage: road, land, water, scenery ---------- */
Object.assign(MOD,{
 rails:[()=>[-1.5,-.5,.5,1.5].map(z=>P(bx(2.2,.1,.34),TRK2,0,.05,z)).concat(two(s=>P(bx(.12,.16,4),STL,s*.72,.16,0))),{push:.06}],
 tunnel:[()=>[P(sp(5.4,12,7).scale(1,.86,.8),'A',0,-.6,2.6),P(rb(5.6,4.9,2.2,.2),CNC,0,2.2,-.4),P(cy(1.9,1.9,2.4,14),BLK,0,2.3,-.45,HP,0,0,0),P(bx(3.8,2.3,2.4),BLK,0,1.15,-.45,0,0,0,0),P(rb(5.9,.5,2.5,.1),CNC2,0,4.7,-.4)],{sh:1,push:.3},['#7f86a8','#8a7a6a']],
 /* where a road ends in the air */
 lip:[()=>[P(rb(12.7,1.5,.5,.08),CNC,0,-.78,0),P(bx(12.8,.2,.56),'#ff9f1c',0,-.1,0),...[-5,-3,-1,1,3,5].map(x=>P(bend(bx(1,.7,.03),(a,y,z)=>[a+y*.9,y,z]),'#ff9f1c',x,-.8,.26,0,0,0,0)),two(s=>[P(cy(.55,.7,7,9),CNC2,s*4.2,-4.6,-.7),P(rb(1.5,1.1,2.2,.12),CNC,s*6.2,-.5,-.9)])],{sh:1,push:.16}],
 lip2:[()=>[P(rb(7.5,1.2,.46,.08),CNC,0,-.64,0),P(bx(7.6,.2,.52),'#ff9f1c',0,-.1,0),...[-2.6,-1,.6,2.2].map(x=>P(bend(bx(.8,.5,.03),(a,y,z)=>[a+y*.9,y,z]),'#ff9f1c',x,-.66,.24,0,0,0,0)),two(s=>P(cy(.4,.52,7,8),CNC2,s*2.3,-4.4,-.6))],{sh:1,push:.16}],
 xing:[()=>[P(cy(.1,.12,3,7),CRM,0,1.5,0),P(rb(.9,.5,.3,.1),INK,0,2.4,-.1),P(bx(1.5,.2,.08),'#ffffff',0,3.1,-.1,0,0,.6),P(bx(1.5,.2,.08),'#ffffff',0,3.1,-.12,0,0,-.6),P(rb(.7,1,.6,.08),'#ff4757',.1,.5,0)],{sh:1,push:.1}],
 pool:[()=>[P(new THREE.CircleGeometry(1,24).rotateX(-HP),'A',0,0,0,0,0,0,0)],{ink:0}]
});
for(const k in MOD)MODC[k]=MOD[k][2]||null;
const toHalf=v=>{const f=new Float32Array([v]),i=new Int32Array(f.buffer)[0],s=i>>16&0x8000;let e=(i>>23&255)-112,m=i>>13&1023;if(e<=0)return s;if(e>30)return s|0x7bff;return s|e<<10|m};
const HALF=(()=>{const t=new Uint16Array(8192);for(let i=0;i<8192;i++)t[i]=toHalf((i-4096)/64);return v=>t[clamp(Math.round(v*64)+4096,0,8191)]})();
const GLN=`float h1(vec2 p){p=fract(p*vec2(.3183,.3679)+.1);p*=17.;return fract(p.x*p.y*(p.x+p.y));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.)),f.x),f.y);}
`,FOGF='uniform vec3 FG,TN;uniform vec2 FR;',/* what lies far below is a touch darker and bluer */DEEP='uniform float GY;vec3 deep(vec3 c,float y){return c*mix(vec3(1.),vec3(.74,.77,.93),clamp((GY-y-2.5)/15.,0.,1.));}\n';
/* the road is one ribbon; its paint is worked out from metres along (q.x) and metres across (q.y), so every edge stays razor sharp */
const ROADM=new THREE.ShaderMaterial({extensions:{derivatives:true},polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:Object.assign(uni('T','FG','TN','FR','GY'),{cR:{value:COL('#fff')},c2:{value:COL('#fff')},cJ:{value:COL('#fff')},cM:{value:COL('#fff')},k1:{value:COL('#fff')},k2:{value:COL('#fff')},cS:{value:COL('#fff')},kind:{value:0},fin:{value:0},sta:{value:0},wet:{value:0}}),
 vertexShader:'attribute vec4 q,r;varying vec4 v,u;varying vec3 w;void main(){v=q;u=r;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 /* u: gutter side, metres to the lip, metres outside the main road (strips only), 1 for a strip */
 fragmentShader:FOGF+DEEP+GLN+`uniform vec3 cR,c2,cJ,cM,k1,k2,cS;uniform int kind;uniform float fin,sta,wet,T;varying vec4 v,u;varying vec3 w;
float bd(float x,float a,float b,float f){return clamp((x-a)/f+.5,0.,1.)*clamp((b-x)/f+.5,0.,1.);}
void main(){float s=v.x,d=v.y,D=abs(d),W=v.z,E=W+${.95},fd=fwidth(d)+.002,fs=fwidth(s)+.002;vec3 c=cR,ink=vec3(.067);
if(kind==0){float r=floor(s/9.),h=h1(vec2(r,d>0.?3.:8.));c=mix(c,c2,step(.6,h));float j=abs(fract(s/9.+.5)-.5)*9.;c=mix(cJ,c,clamp((j-.06)/fs+.5,0.,1.));c=mix(c,cJ,bd(D,0.,.05,fd)*step(.4,h1(vec2(r,1.))));
float t=ns(vec2(s*.23,d*.5+9.)),li=u.w>.5&&u.z<0.?0.:1.;c=mix(c,cJ,smoothstep(.79,.79+fd*.3,t)*.8);
c=mix(c,cM,li*bd(D,-1.,.1,fd)*bd(mod(s,7.),0.,3.,fs));c=mix(c,cM,li*bd(D,W-.5,W-.3,fd));}
else if(kind==1){float n=ns(vec2(s*.35,d>0.?1.:5.))-.5;c=mix(c,c2,step(.52,ns(vec2(s*.11,d*.32))));c=mix(c,cJ,bd(D,1.05+n*.5,1.7+n*.5,fd));c=mix(c,cJ,bd(D,3.1+n*.7,3.5+n*.7,fd)*step(.35,ns(vec2(s*.08,2.))));
vec2 g=vec2(s,d)/1.7,i=floor(g),u=fract(g)-.5;if(h1(i)>.72){float l=length(u-vec2(h1(i+3.)-.5,h1(i+7.)-.5)*.6)*1.7;c=mix(c,cJ,clamp((.13-l)/fd+.5,0.,1.));}}
else{c=mix(c,c2,step(.55,ns(vec2(s*.09,d*.3))));float n=ns(vec2(s*.5,d*2.3));vec2 g=vec2(s*.16,d*1.1),i=floor(g),u=fract(g);if(h1(i)>.7)c=mix(c,cJ,bd(u.y,.45,.56,fd*1.1)*bd(u.x,.1,.1+.8*h1(i+5.),.05));}
/* where a circuit crosses itself: a box junction, keep clear or else */
if(u.w>1.5&&u.z<.25&&D<W+.2){float a=w.x+w.z,b=w.x-w.z,f=fwidth(a)+.002,k=min(abs(fract(a/2.7)-.5),abs(fract(b/2.7)-.5))*2.7;c=mix(vec3(1.,.82,.25),cR,clamp((k-.13)/f+.5,0.,1.));c=mix(vec3(1.,.82,.25),c,clamp((-u.z-.24)/f+.5,0.,1.));}
c=mix(c,vec3(1.),bd(s,sta+2.,sta+2.5,fs)*step(D,W-.1));
if(abs(s-fin)<1.8){vec2 g=floor(vec2((s-fin+1.8)/.9,(d+20.)/.9));c=mod(g.x+g.y,2.)<.5?vec3(.96):ink;}
/* before a jump: chevrons, then an orange lip */
if(u.y<33.){float t=u.y-D*.8+40.,k=bd(mod(t,5.),0.,2.1,fs+fd)*bd(u.y,3.4,31.,fs)*bd(D,-1.,W*.52,fd);c=mix(c,vec3(1.),k);c=mix(c,mod(floor((d+40.)/.8),2.)<.5?vec3(1.,.62,.11):vec3(.17,.14,.25),step(u.y,1.15));c=mix(ink,c,clamp(abs(u.y-1.2)/fs-1.,0.,1.));}
/* edge: kerb stones, earth or packed snow, held between two ink lines */
float a=smoothstep(W-.02,W-.02+fd,D);if(u.w>.5&&u.z<0.)a=0.;if(a>0.){vec3 k;if(kind==0){float q=fract(s/3.4),f=fs/3.4;float b=clamp((abs(q-.5)-.25)/f+.5,0.,1.);k=mix(k1,k2,b);}else if(kind==1){float n=ns(vec2(s*.8,d>0.?4.:9.));k=D<W+.15+n*.55?cR:k1;}else{float n=ns(vec2(s*.9,d>0.?4.:9.));k=D<W+.1+n*.5?cR:k2;}
if(kind==0)k=mix(ink,k,smoothstep(W+.1,W+.1+fd,D));k=mix(k,ink,smoothstep(E-.17,E-.17+fd,D));if(D>E+.002)k=D<E+.019?cS:ink;c=mix(c,k,a);}
c*=v.w<-.045?vec3(.82,.8,.9):v.w>.045?vec3(1.07):vec3(1.);
c=deep(c,w.y)*TN;gl_FragColor=vec4(mix(c,FG,smoothstep(FR.x,FR.y,distance(w,cameraPosition))),1.);}`});
/* land and water. The map says how far the road is (r), how far the shore is (g, negative over water), and carries two slow noises */
const LANDM=new THREE.ShaderMaterial({extensions:{derivatives:true},uniforms:Object.assign(uni('T','FG','TN','FR','GY','L'),{rA:{value:COL('#fff')},rB:{value:COL('#fff')},M:{value:null},bx:{value:new THREE.Vector4()},cA:{value:COL('#fff')},cB:{value:COL('#fff')},cT:{value:COL('#fff')},cV:{value:COL('#fff')},cW:{value:COL('#fff')},c2:{value:COL('#fff')},cK:{value:COL('#fff')},GR:{value:.7},HW:{value:1.5},snow:{value:0}}),
 vertexShader:'attribute float e;varying float E;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;E=e;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:FOGF+DEEP+GLN+`uniform sampler2D M;uniform vec3 L,rA,rB;varying float E;uniform vec4 bx;uniform vec3 cA,cB,cT,cV,cW,c2,cK;uniform float T,GR,HW,snow;varying vec3 w;
vec4 mp(vec2 p){return texture2D(M,(p-bx.xy)*bx.zw);}
void main(){vec2 p=w.xz;vec4 t=mp(p);float f=(fwidth(p.x)+fwidth(p.y))*.7+.002;vec3 c=mix(cA,cB,smoothstep(-f,f,(t.b-.5)*16.)),ink=vec3(.067);
if(t.g>0.){/* tufts: three little strokes here and there */vec2 g=p/3.3,i=floor(g),u=(fract(g)-.5)*3.3;if(h1(i)>GR){u-=(vec2(h1(i+3.7),h1(i+9.1))-.5)*1.7;float k=9.;for(int n=-1;n<2;n++){float o=float(n);vec2 a=u-vec2(o*.24,abs(o)*-.05);a.x-=o*a.y*.4;k=min(k,max(abs(a.x)-.062,abs(a.y)-.26+abs(o)*.06));}c=mix(cT,c,clamp(k/f+.5,0.,1.));}
c=mix(cV,c,clamp((t.r-(6.6+t.a*2.2))/f+.5,0.,1.));c=mix(ink,c,clamp((t.g-.13)/f+.5,0.,1.));}
else{/* look down past the bank until the ray meets earth or water */vec3 r=normalize(w-cameraPosition)*(HW/7.);r*=HW/7./max(.05,-r.y);vec3 q=w;float hit=-1.;for(int i=0;i<7;i++){q+=r;if(mp(q.xz).g>0.){hit=float(i);break;}}
if(hit>=0.)c=cK*(hit<2.5?1.:.8);else{float a=-mp(q.xz).g,b=sin(q.x*.7+T*1.1)*.2+sin(q.z*.9-T*.9)*.2;c=mix(c2,cW,smoothstep(-f,f,a-1.5-b));
float m=abs(a-.75-b*.6-.16*sin(T*1.4));c=mix(vec3(.94,.98,1.),c,clamp((m-.13)/f+.5,0.,1.));
/* glints that open and close */vec2 g=vec2(q.x*.17,q.z*.42),i=floor(g),u=fract(g)-.5;float o=h1(i),e=sin(T*1.3+o*40.);if(o>.62&&a>3.&&e>.1){vec2 v=abs(u)-vec2(.26*e,.05);c=mix(c2*1.12,c,clamp(max(v.x*5.,v.y*2.4)/f+.5,0.,1.));}
c=mix(ink,c,clamp((a-.12)/f+.5,0.,1.));}c=mix(ink,c,clamp((-t.g-.12)/f+.5,0.,1.));}
/* steep ground is rock: big flat facets in two tones, cracked into layers, with an ink line where the grass ends */
if(E>.12){vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(N.y<0.)N=-N;float li=dot(N,L);if(E<.9)c*=li<.6?vec3(.84,.82,.9):vec3(1.);else{float h=w.y+ns(p*.16)*2.4,b=fract(h/2.5),id=floor(h/2.5);c=li>.46?rA:rB;c=mix(c,rB*.86,step(b,.1+.1*h1(vec2(id,3.)))*step(.3,ns(vec2(dot(p,vec2(.21,.13)),id*3.1))));c*=mod(id,2.)<.5?1.:.95;}
float g=fwidth(E)+.0001;c=mix(ink,c,clamp(abs(E-.9)/g-1.2,0.,1.));}
c=deep(c,w.y)*TN;gl_FragColor=vec4(mix(c,FG,smoothstep(FR.x,FR.y,distance(w,cameraPosition))),1.);}`});

/* concrete, sun and shade. v: metres along, which face (0 lip 1 wall 2-4 floor 4 wall 5 lip 6 back 7), metres across, metres to the nearer end. u: depth here, height, side, share of the full depth. n: outwards */
const GUTM=new THREE.ShaderMaterial({extensions:{derivatives:true},depthFunc:THREE.AlwaysDepth,uniforms:Object.assign(uni('T','L','FG','TN','FR','GY'),{hl:{value:0},cL:{value:COL('#d9dcea')},cF:{value:COL('#8f93ad')},l1:{value:COL('#fff')},l2:{value:COL('#fff')},kind:{value:0}}),
 vertexShader:'attribute vec4 q,r;attribute vec2 e;varying vec4 v,u;varying vec3 w;varying vec2 n;void main(){v=q;u=r;n=e;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:FOGF+DEEP+GLN+`uniform vec3 L,cL,cF,l1,l2;uniform float hl,T;uniform int kind;varying vec4 v,u;varying vec3 w;varying vec2 n;
float bd(float x,float a,float b,float f){return clamp((x-a)/f+.5,0.,1.)*clamp((b-x)/f+.5,0.,1.);}
void main(){float s=v.x,p=v.y,x=v.z,en=v.w,fs=fwidth(s)+.002,W=${GWD.toFixed(3)},lp=${GLP.toFixed(3)},px=length(fwidth(w))*.62;vec3 ink=vec3(.067),c;
/* cast in pieces two metres long */float j=abs(fract(s/2.)-.5)*2.,jn=clamp((1.-j-.035)/fs+.5,0.,1.);float side=dot(L.xz,n)/L.y;
if(p<1.||p>5.&&p<6.){float t=p<1.?p:p-5.,a=t*lp;c=mix(cL,cL*vec3(.86,.87,.92),step(.6,ns(vec2(s*.8,p*1.3))));c=mix(c,vec3(1.,.8,.22),hl*step(.5,fract(s/3.-T*1.6)));c=mix(cL*.52,c,jn);c=mix(ink,c,clamp((min(a,lp-a)-.055)/px+.5,0.,1.));}
else if(p>=6.){c=cL*.62;c=mix(ink,c,clamp((p-6.)*3.,0.,1.));}
else if(u.w<.02){/* a grate where the water goes down */float k=abs(fract(s/.34)-.5)*.34,b=clamp((k-.075)/fs+.5,0.,1.);c=mix(vec3(.17,.15,.25),vec3(.62,.65,.77),b);}
else{float dp=max(0.,-u.y),xs=x+side*dp,lit=smoothstep(0.,.03,xs-lp)*smoothstep(0.,.03,W-lp-xs);
 if(p<2.||p>4.){/* the walls: one looks at the sun, one away from it */float f=p<2.?side:-side;lit*=step(.06,f);c=mix(cF*vec3(.46,.45,.60),cF*vec3(1.2,1.18,1.15),lit);c*=mix(1.,.8,clamp(dp/${GUTD.toFixed(3)},0.,1.));c=mix(c*.55,c,jn);}
 else{float y=x-W*.5,h=ns(vec2(s*.5,x*2.3));c=mix(cF*vec3(.34,.32,.47),cF*vec3(.68,.68,.74),lit);/* damp down the middle */c=mix(c,c*vec3(.74,.75,.84),smoothstep(.05,-.05,abs(y+.1*sin(s*.7))-.16-h*.12));c=mix(c*.6,c,jn);
  /* what the wind and the rain leave in it */if(kind==1){float t=ns(vec2(s*.33,x*1.4+3.));c=mix(c,mix(l1*.62,l1,lit),smoothstep(.56,.6,t+abs(y)*.35));}else if(kind==2){vec2 g=vec2(s*1.5,x*3.1),i=floor(g),f=fract(g)-.5;float o=h1(i);if(o>.62){f+=(vec2(h1(i+3.),h1(i+7.))-.5)*.4;float a=o*40.,q=max(abs(f.x*cos(a)-f.y*sin(a))*1.6,abs(f.x*sin(a)+f.y*cos(a))*2.6);c=mix(mix(.6,1.,lit)*(o>.81?l1:l2),c,smoothstep(.3,.42,q));}}
  else if(kind==3){float a=ns(vec2(s*.55-T*2.6,x*3.))*.6+ns(vec2(s*1.3-T*4.3,x*7.))*.4;c=mix(l1*mix(.62,1.,lit),l2*mix(.7,1.,lit),smoothstep(.56,.6,a));}
  c=mix(ink*1.6,c,clamp((min(x-lp-.05,W-lp-.05-x)-.03)/px+.5,0.,1.));}}
c=mix(ink,c,clamp((en-.07)/fs+.5,0.,1.));
c=deep(c,w.y)*TN;gl_FragColor=vec4(mix(c,FG,smoothstep(FR.x,FR.y,distance(w,cameraPosition))),1.);}`});
const STRIPM=ROADM.clone();STRIPM.uniforms=ROADM.uniforms;STRIPM.polygonOffsetFactor=-2;STRIPM.polygonOffsetUnits=-3;
const FALLM=new THREE.ShaderMaterial({side:THREE.DoubleSide,extensions:{derivatives:true},uniforms:Object.assign(uni('T','FG','TN','FR','GY'),{a:LANDM.uniforms.cW,b:LANDM.uniforms.c2}),vertexShader:'attribute vec4 q;varying vec4 v;varying vec3 w;void main(){v=q;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:FOGF+DEEP+GLN+'uniform vec3 a,b;uniform float T;varying vec4 v;varying vec3 w;void main(){float x=v.x*v.z*.5,f=fwidth(x)+.002,y=v.y-T*7.;float k=ns(vec2(x*1.7+v.w,y*.32)),j=ns(vec2(x*3.1+9.,y*.5+v.w));vec3 c=mix(a,b,smoothstep(.42-f,.42+f,k));c=mix(c,vec3(1.),smoothstep(.66-f*2.,.66+f*2.,j));float e=v.z*.5-abs(x)+.22*sin(v.y*2.3-T*9.+v.x);c=mix(vec3(1.),c,clamp((e-.42)/f,0.,1.));if(e<0.)discard;c=mix(vec3(.067),c,clamp((e-.13)/f,0.,1.));c=deep(c,w.y)*TN;gl_FragColor=vec4(mix(c,FG,smoothstep(FR.x,FR.y,distance(w,cameraPosition))),1.);}'});
const WL={S:null,grp:new THREE.Group(),b:{},cells:null,sig:'',tex:null,spin:[],
 bat(k,cap){let q=this.b[k];if(!q){const m=MOD[k],o=Object.assign({},m[1]);q=this.b[k]=new Batch(G1('m'+k,()=>{LOD=1;const g=merge(m[0]());LOD=0;return g}),cap||460,o)}return q},
 clear(){for(const m of this.grp.children.slice()){this.grp.remove(m);if(m.geometry&&!m.keep)m.geometry.dispose()}for(const k in this.b){this.b[k].n=0;this.b[k].end()}this.spin=[];this.sig=''},
 build(S){this.clear();this.S=S;const B=S.B,u=ROADM.uniforms,v=LANDM.uniforms;
  for(const [k,c] of [['cR',B.road],['c2',B.rd2],['cJ',B.jnt],['cM',B.mark],['k1',B.k1],['k2',B.k2],['cS',B.skirt]])u[k].value.set(c);u.kind.value=B.kind;u.fin.value=(S.circ?S.start:S.end)*DS;u.sta.value=S.circ?-99:S.start*DS;for(const [k,c] of [['cA',B.gnd],['cB',B.gn2],['cT',B.tick],['cV',B.sho],['cW',B.water],['c2',B.wat2],['cK',B.bank],['rA',B.rk],['rB',B.rk2]])v[k].value.set(c);v.GR.value=B.grass;{/* what lies in the gutters: running water in the rain, else leaves, sand or snow */const q=GUTM.uniforms,o=S.o.biome,K=B.rain?[3,B.water,B.wat2]:o==='canyon'||o==='coast'?[1,B.sho,B.sho]:o==='frost'?[1,'#eef4ff','#ffffff']:B.fall.length?[2,B.fall[0],B.fall[1]||B.fall[0]]:[0,'#fff','#fff'];q.kind.value=K[0];q.l1.value.set(K[1]);q.l2.value.set(K[2]);q.cL.value.set(o==='canyon'?'#e6d3bd':o==='coast'?'#ece3d2':o==='frost'?'#e6eefb':'#d9dcea');q.cF.value.set(o==='canyon'?'#b39a86':o==='coast'?'#a9a090':o==='frost'?'#93a3c4':'#9094ae')}
  U.FG.value.set(B.fog);renderer.setClearColor(B.fog,1);U.TN.value.set(B.tint||(B.night?'#9a9fe0':'#ffffff'));{const l=U.L.value,k=B.long||1;l.set(-.45,.82/k,.46).normalize();U.SD.value.set(-l.x/l.y,-l.z/l.y);l.set(-.45,.82,.46).normalize()}
  const put3=(p,q,r,e,ix,mat,ord)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(q){g.setAttribute('q',new THREE.Float32BufferAttribute(q,4));g.setAttribute('r',new THREE.Float32BufferAttribute(r,4))}if(e)g.setAttribute('e',new THREE.Float32BufferAttribute(e,q?2:1));g.setIndex(ix);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.renderOrder=ord;m.matrixAutoUpdate=false;this.grp.add(m);return m};
  /* ribbon */const E=S.K,n=S.n,cut=80,ring=S.circ,R=9,bmp=i=>S.hy[i]-S.hb[i],lipAt=i=>{for(const q of S.drops)if(i<=q.i&&q.i-i<30)return(q.i-i)*DS;return 99};for(let a=S.r0;a<S.r1;a+=cut){const b=Math.min(S.r1,a+cut),p=[],q=[],r=[],ix=[];for(let i=a;i<=b;i++){const W=S.W[i],w=W+E,g0=S.gut[i],/* where a gutter begins or ends the road's edge steps sideways: two rows on one spot */rows=g0&&i>a&&!S.gut[i-1]?[0,g0]:g0&&i<b&&!S.gut[i+1]?[g0,0]:[g0],sl=i<n-1&&i>0&&!S.cut[i]&&!S.cut[i-1]?(bmp(i+1)-bmp(i-1))/(2*DS):0,lp=lipAt(i),xg=ring&&ring.xs.find(q=>Math.abs(q.i-i)<15),xo=xg&&ring.xs.find(u=>u.w===xg.w&&u.t!==xg.t),dn=-Math.max(0,bmp(i))-.02;for(const gs of rows)for(let [d,y] of [[w+.3,dn+.03],[w+.02,dn],[w,ROADY],[W,ROADY],[0,ROADY],[-W,ROADY],[-w,ROADY],[-w-.02,dn],[-w-.3,dn+.03]]){if(gs&&d*gs>W-GIN){d=gs*(W-GIN);y=ROADY}p.push(S.x[i]+S.tz[i]*d,S.hy[i]+y+(xo&&xg.t?.02:0),S.z[i]-S.tx[i]*d);q.push(i*DS,d,W,sl);let m=99;if(xo){const X=S.x[i]+S.tz[i]*d,Z=S.z[i]-S.tx[i]*d,j=nearIdx(S,X,Z,xo.i);m=Math.abs((X-S.x[j])*S.tz[j]-(Z-S.z[j])*S.tx[j])-S.W[j]-.4}r.push(0,lp,m,ring?2:0)}if(i<b&&!S.gap[i]&&!S.gap[i+1]&&!S.cut[i]){const k=p.length/3-R;for(let j=0;j<R-1;j++)ix.push(k+j,k+j+1,k+j+R,k+j+1,k+j+R+1,k+j+R)}}
   if(ix.length)put3(p,q,r,0,ix,ROADM,2)}
  this.gutters(S,put3);
  /* where the road rises, the verge rises with it */{const p=[],ix=[];for(let i=Math.max(1,S.r0);i<Math.min(n-1,S.r1);i++)if(!S.gap[i]&&!S.gap[i+1]&&!S.cut[i]&&(bmp(i)>.01||bmp(i+1)>.01))for(const sd of [1,-1]){const e=S.W[i]+E+.02,k=p.length/3;for(const j of [i,i+1])for(let c=0;c<4;c++){const d=e+c*.8,x=S.x[j]+S.tz[j]*d*sd,z=S.z[j]-S.tx[j]*d*sd,t=sst(0,2.4,c*.8);p.push(x,lerp(S.hy[j],terr(S,x,z),t)+.02,z)}for(let c=0;c<3;c++)sd>0?ix.push(k+c,k+c+4,k+c+1,k+c+1,k+c+4,k+c+5):ix.push(k+c,k+c+1,k+c+4,k+c+1,k+c+5,k+c+4)}
   if(ix.length)put3(p,0,0,0,ix,LANDM,1)}
  /* the short ways: strips that fork off and end in the air */for(const D of S.cuts){const p=[],q=[],r=[],ix=[],N=Math.ceil(D.l/1.5),W=D.w/2,w=W+E;for(let j=0;j<=N;j++){const u0=j/N*D.l,k=Math.max(0,(u0-D.l+D.kl)/D.kl),y0=D.y+ROADY+.012+D.kh*Math.pow(k,1.5),X=D.x+D.tx*u0,Z=D.z+D.tz*u0;for(const [d,y] of [[w+.02,-9],[w+.01,-9],[w,0],[W,0],[0,0],[-W,0],[-w,0],[-w-.01,-9],[-w-.02,-9]]){const x=X+D.tz*d,z=Z-D.tx*d,i=nearIdx(S,x,z,D.a+4),m=Math.abs((x-S.x[i])*S.tz[i]-(z-S.z[i])*S.tx[i])-S.W[i]-.3;p.push(x,y?Math.min(y0-.2,terr(S,x,z)-(j===N?1.5:.3)):y0,z);q.push(5000+u0,d,W,0);r.push(0,D.l-u0,m,1)}if(j<N){const k=j*R;for(let c=0;c<R-1;c++)ix.push(k+c,k+c+1,k+c+R,k+c+1,k+c+R+1,k+c+R)}}put3(p,q,r,0,ix,STRIPM,2)}
  for(const D of S.drops){const y=S.hy[D.i]+ROADY;S.items.push({k:'lip',x:D.x+D.tx*.18,z:D.z+D.tz*.18,h:Math.atan2(D.tx,D.tz),s:1,y,abs:1})}for(const D of S.cuts)S.items.push({k:'lip2',x:D.x+D.tx*(D.l+.16),z:D.z+D.tz*(D.l+.16),h:Math.atan2(D.tx,D.tz),s:1,y:D.y+ROADY+D.kh,abs:1});
  this.land(S,put3);
  /* map texture */const m=S.map,A=new Uint16Array(m.w*m.h*4);for(let y=0,k=0;y<m.h;y++)for(let x=0;x<m.w;x++,k++){A[k*4]=HALF(m.D[k]);A[k*4+1]=HALF(m.land[k]);A[k*4+2]=HALF(noise(x*.085,y*.085)*.7+noise(x*.21+9,y*.21)*.3);A[k*4+3]=HALF(noise(x*.6,y*.6+31))}
  if(this.tex)this.tex.dispose();const t=this.tex=new THREE.DataTexture(A,m.w,m.h,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;v.M.value=t;v.bx.value.set(m.x-m.g/2,m.z-m.g/2,1/(m.w*m.g),1/(m.h*m.g));
  /* rails, tunnels, crossings */for(const q of S.trains){for(let a=-60;a<=60;a+=4)if(Math.abs(a)<58)S.items.push({k:'rails',x:q.x+q.nx*a,z:q.z+q.nz*a,h:q.h,s:1,y:q.y+(Math.abs(a)<8&&!q.gap?ROADY-.05:0),abs:1});for(const e of [1,-1]){S.items.push({k:'tunnel',x:q.x+q.nx*60*e,z:q.z+q.nz*60*e,h:q.h+(e>0?0:Math.PI),s:1,c:S.o.biome==='frost'?'#dbe6f7':B.rk,y:q.y,abs:1});const p=onRoad(S,q.gap?q.s:q.s-4.2,e*(S.W[q.i]+(q.gap?5:1.7)));S.items.push({k:'xing',x:p.x,z:p.z,h:Math.PI,s:1,y:0});q['l'+(e>0?0:1)]=[p.x,p.z,p.h,hAt(S,p.x,p.z)]}}
  /* sort scenery into squares, each copy's numbers ready to go */
  const C=this.cells=new Map(),G=22,mt=M34(),cnt={};this.G=G;for(const q of S.items){cnt[q.k]=(cnt[q.k]||0)+1;const a=new Float32Array(24),gy=q.abs?q.y:q.gy===undefined?hAt(S,q.x,q.z):q.gy;if(!q.abs)q.y=(q.y||0)+gy;mE(mt,q.x,q.y||0,q.z,0,q.h,0,q.s,q.s,q.s*(q.sz||1));a.set(mt);const c=q.c?rgb(q.c):WHT;a[12]=c[0];a[13]=c[1];a[14]=c[2];a[16]=a[17]=a[18]=1;if(q.k==='neon'){const e=rgb(['#ff4f7b','#36e0ff','#ffd23f','#5dff9b','#ff8a3d'][Math.abs(q.x*7|0)%5]);a[16]=e[0];a[17]=e[1];a[18]=e[2]}a[20]=q.k==='boat'?-9:gy;const k=Math.floor(q.x/G)+','+Math.floor(q.z/G);(C.get(k)||C.set(k,[]).get(k)).push([q.k,a,q]);
   if(q.txt!==undefined){const gt=q.k==='gantry',g=signPlane(q.txt,gt?15.2:5.8,gt?1.7:1.45),M=new THREE.Mesh(g,this.sm||(this.sm=new THREE.MeshBasicMaterial({map:signTex()})));if(gt){M.position.set(q.x+Math.sin(q.h)*.34,q.y+6,q.z+Math.cos(q.h)*.34);M.rotation.y=q.h}else{/* boards turn to whoever is watching */const h=HP-q.side*.3;mE(mt,q.x,q.y,q.z,0,h,0,1);a.set(mt);M.position.set(q.x-Math.cos(h)*.15,q.y+2.6,q.z+Math.sin(h)*.15);M.rotation.y=h-HP}M.updateMatrix();M.updateMatrixWorld(true);M.renderOrder=11;this.grp.add(M);if(gt){/* and the same on the back, for whoever drives up to it */const N=new THREE.Mesh(g.clone(),this.sm);N.position.set(q.x-Math.sin(q.h)*.34,q.y+6,q.z-Math.cos(q.h)*.34);N.rotation.y=q.h+Math.PI;N.updateMatrix();N.updateMatrixWorld(true);N.renderOrder=11;this.grp.add(N)}}
   if(q.sail)this.spin.push(q)}
  this.grp.updateMatrixWorld(true)},
 /* the gutters: real channels. Each is one strip of concrete folded into lip, wall, floor, wall, lip and the face behind. They are painted over the ground from the deepest part upwards and leave their
    own depth behind, so the hole is there for the wheels, however the land lies underneath */
 gutters(S,put3){for(let a=S.r0;a<S.r1;a++){const sg=S.gut[a];if(!sg)continue;let b=a;while(b<S.r1&&S.gut[b+1]===sg)b++;const p=[],q=[],r=[],e=[],F=[],B=[],O=[],L=[],C=[[0,0,0],[GLP,0,1],[GLP+.05,-1,2],[GWD-GLP-.05,-1,4],[GWD-GLP,1,5],[GWD,1,6],[GWD+.03,2,7]],R=C.length;
   for(let i=a;i<=b;i++){const g=S.gd[i],en=Math.min(i-a,b-i)*DS;for(const [x,k,pr] of C){const d=sg*(S.W[i]-GIN+x),y=k===-1?-GUTD*g:k===1?GUP*g:k===2?-ROADY+.01:0;p.push(S.x[i]+S.tz[i]*d,S.hy[i]+ROADY+y,S.z[i]-S.tx[i]*d);q.push(i*DS,pr,x,en);r.push(GUTD*g,y,sg,g);e.push(S.tz[i]*sg,-S.tx[i]*sg)}
    if(i<b){const k=(i-a)*R,quad=(A,j)=>sg>0?A.push(k+j,k+j+R,k+j+1,k+j+1,k+j+R,k+j+R+1):A.push(k+j,k+j+1,k+j+R,k+j+1,k+j+R+1,k+j+R);quad(F,2);quad(B,1);quad(B,3);quad(O,5);quad(L,0);quad(L,4)}}
   const m=put3(p,q,r,e,[...F,...B,...O,...L],GUTM,2.5);m.frustumCulled=true;a=b}},
 /* the mountain: one corner every two metres, as far as anyone can see from the road. e: how steep it is there */
 land(S,put3){const m=S.map,{w,h,g,D,H}=m,C=32;for(let V=0;V<h-1;V+=C)for(let U0=0;U0<w-1;U0+=C){const uM=Math.min(w-1,U0+C),vM=Math.min(h-1,V+C);let any=false;for(let v=V;v<=vM&&!any;v+=4)for(let u=U0;u<=uM;u+=4)if(D[v*w+u]<70){any=true;break}if(!any)continue;const p=[],e=[],ix=[],W=uM-U0+1;for(let v=V;v<=vM;v++)for(let u=U0;u<=uM;u++){const k=v*w+u,a=H[u<w-1?k+1:k],b=H[u?k-1:k],c=H[v<h-1?k+w:k],d=H[v?k-w:k];p.push(m.x+u*g,H[k]-(D[k]<3.7&&!S.gap[m.I[k]]?.5:0),m.z+v*g);e.push(Math.hypot(a-b,c-d)/(2*g))}
   for(let v=0;v<vM-V;v++)for(let u=0;u<uM-U0;u++){const k=v*W+u,a=Math.abs(p[k*3+1]-p[(k+W+1)*3+1])<Math.abs(p[(k+1)*3+1]-p[(k+W)*3+1]);a?ix.push(k,k+W,k+W+1,k,k+W+1,k+1):ix.push(k,k+W,k+1,k+1,k+W,k+W+1)}put3(p,0,0,e,ix,LANDM,1)}
  /* water falling over the cliff */for(const q of S.falls||[]){const y0=q.y0-.6,y1=q.y1+.1,N=7,p=[],a=[],ix=[];for(let j=0;j<=N;j++){const t=j/N,y=lerp(y1,y0,t),o=t<.12?t*7:.85+t*.5;for(const s of [-1,1]){p.push(q.x+q.w*.5*s*(1+t*.12),y,q.z+o);a.push(s,t*(y1-y0),q.w,q.sd)}if(j<N){const k=j*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G2.setAttribute('q',new THREE.Float32BufferAttribute(a,4));G2.setIndex(ix);G2.computeBoundingSphere();const M=new THREE.Mesh(G2,FALLM);M.renderOrder=3;M.matrixAutoUpdate=false;this.grp.add(M)}},
 /* only squares the camera can see are handed to the graphics card */
 cull(){if(!this.S)return;const G=this.G,q=VIEW.quad,x0=Math.floor((Math.min(q[0],q[2],q[4],q[6])-9)/G),x1=Math.floor((Math.max(q[0],q[2],q[4],q[6])+9)/G),z0=Math.floor((Math.min(q[1],q[3],q[5],q[7])-9)/G),z1=Math.floor((Math.max(q[1],q[3],q[5],q[7])+9)/G),L=[];
  for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++){const X=(a+.5)*G,Z=(b+.5)*G;let ok=true;for(let e=0;e<4&&ok;e++){const i=e*2,j=(e+1)%4*2,ex=q[j]-q[i],ez=q[j+1]-q[i+1],l=Math.hypot(ex,ez)||1;if(((X-q[i])*ez-(Z-q[i+1])*ex)/l*VIEW.sg>G*.71+10)ok=false}if(ok)L.push(a+','+b)}
  const s=L.join(';');if(s===this.sig)return;this.sig=s;for(const k in this.b)this.b[k].n=0;for(const c of L){const A=this.cells.get(c);if(A)for(const [k,a] of A){const b=this.bat(k);if(b.n<b.cap){b.a.set(a,b.n*24);b.n++}}}for(const k in this.b)if(k!=='sails'&&k!=='boat')this.b[k].end();this.boats=[];if(this.b.boat){this.b.boat.n=0;for(const c of L)for(const q of this.cells.get(c)||[])if(q[0]==='boat')this.boats.push(q[2])}}
};
scene.add(WL.grp);
/* ground plane that travels with the camera */
const LAND=new THREE.Mesh(new THREE.PlaneGeometry(700,700).rotateX(-HP),LANDM);LAND.renderOrder=0;LAND.frustumCulled=false;scene.add(LAND);
/* what the camera sees of the ground: four corners, clockwise or not (sg) */
const VIEW={quad:[0,0,0,0,0,0,0,0],sg:1,v:V3(),upd(){const Q=this.quad,o=cam.position,v=this.v;let i=0;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(x,y,.5).unproject(cam).sub(o);const t=v.y<-.02?Math.min(190/Math.hypot(v.x,v.z),(o.y-U.GY.value)/-v.y):190/Math.hypot(v.x,v.z);Q[i++]=o.x+v.x*t;Q[i++]=o.z+v.z*t}let a=0;for(let k=0;k<4;k++){const p=k*2,q=(k+1)%4*2;a+=Q[p]*Q[q+1]-Q[q]*Q[p+1]}this.sg=a>0?1:-1},
 /* is a point on the ground roughly on screen */
 has(x,z,r){const q=this.quad;for(let e=0;e<4;e++){const i=e*2,j=(e+1)%4*2,ex=q[j]-q[i],ez=q[j+1]-q[i+1],l=Math.hypot(ex,ez)||1;if(((x-q[i])*ez-(z-q[i+1])*ex)/l*this.sg>r)return false}return true}};
/* sails, boats, crossing lamps */
const _s=M34(),_s2=M34(),_s3=M34();
function worldTick(){const S=WL.S;if(!S)return;const t=U.T.value;LAND.position.set(cam.position.x,-.6,cam.position.z);LAND.updateMatrixWorld();
 if(WL.spin.length){const b=WL.bat('sails',12);b.begin();for(const q of WL.spin)if(VIEW.has(q.x,q.z,14)){mE(_s,q.x,q.y,q.z,0,q.h,0,q.s);mE(_s2,0,5.4,-1.9,0,0,t*.7,1);mMul(_s3,_s,_s2);b.add(_s3,0,0,0,q.y)}b.end()}
 for(const q of S.falls||[])if(VIEW.has(q.x,q.z,14)&&chance(.4))PUFFS.add(q.x+rnd(-.5,.5)*q.w,q.y0+.4,q.z+rnd(1.2,2.4),rnd(-1.4,1.4),rnd(.4,1.6),rnd(.4,2),rnd(.7,1.4),'#ffffff',rnd(.4,.8));
 if(WL.boats&&WL.boats.length){const b=WL.bat('boat');b.begin();for(const q of WL.boats){mE(_s,q.x,q.y+Math.sin(t*1.3+q.bob)*.12,q.z,Math.sin(t*1.1+q.bob)*.04,q.h+Math.sin(t*.3+q.bob)*.1,Math.sin(t*.9+q.bob*2)*.06,q.s);b.add(_s,rgb(q.c),0,0,-9)}b.end()}}
