/* ---------- the instruments: a rev counter and a little planet, toys like everything else here ----------
   They hang in front of the race on a sheet of their own, drawn with as many dots as the screen really has: what you read at a glance has to be sharp, even when the race behind it saves dots.
   Paint as on the buttons and in the fields: thick black edge with a heavy foot, flat colour, one hard shade. But every piece stands at its own depth in front of a camera, so when the whole thing tilts
   the pieces slide over each other, and you see how thick they are.
   The rev counter leans over with speed, more on nitro, and pops towards you when the gear changes. The bar round it fills while you slide, in the colours of the stick, and burns when it is full. */
const DASH=(()=>{
 const cv=$('ins');let HR=null;try{HR=new THREE.WebGLRenderer({canvas:cv,alpha:true,/* the edges here are smoothed by sum, not by the chip: on a fine screen its help costs as much as the drawing and shows nowhere */antialias:(devicePixelRatio||1)<2,stencil:false});HR.debug.checkShaderErrors=renderer.debug.checkShaderErrors}catch(e){}
 const own=!!HR;if(own){HR.setClearColor(0,0);HR.autoClear=false}else{HR=renderer;cv.style.display='none'}
 const glv=c=>{const k=COL(c);return'vec3('+[k.r,k.g,k.b].map(v=>v.toFixed(4)).join(',')+')'},INKV=glv(BLK),V=(...a)=>({value:new THREE.Vector3(...a)}),F=v=>({value:v||0});

 /* ---- letters: every dot of the sheet knows how far it is from the letter's edge. So an edge stays an edge at any size and tilt, and the thick line round it is the same sheet read a little further out ---- */
 const CHS='0123456789THSNRDOPLAGKM/.!- ',CAP=72,PAD=25,CW=148,CR=8,AW=CW*CR,CHH=CAP+PAD*2,AH=CHH*Math.ceil(CHS.length/CR),SPR=2*(PAD-1)/CAP,ADV={},GT={value:null};
 const near2=(f,o,s,n,d,v,z)=>{/* squared distance to the nearest dot along one line */v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=0;q<n;q++)d[q]=f[o+q*s];for(let q=1,k=0,t;q<n;q++){do{const r=v[k];t=(d[q]-d[r]+q*q-r*r)/(q-r)/2}while(t<=z[k]&&--k>-1);k++;v[k]=q;z[k]=t;z[k+1]=1e20}for(let q=0,k=0;q<n;q++){while(z[k+1]<q)k++;const r=v[k];f[o+q*s]=d[r]+(q-r)*(q-r)}};
 const sheet=()=>{const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true})||c.getContext('2d'),fs=CAP/.7,out=new Uint8Array(AW*AH),N=CW*CHH,a=new Float64Array(N),b=new Float64Array(N),d=new Float64Array(160),v=new Uint16Array(160),z=new Float64Array(161);c.width=CW;c.height=CHH;
  [...CHS].forEach((ch,i)=>{x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,CW,CHH);x.font=fs+'px "Lilita One","Arial Black",Impact,sans-serif';x.fillStyle='#fff';x.textBaseline='alphabetic';ADV[ch]=x.measureText(ch).width/CAP;x.fillText(ch,PAD,PAD+CAP);const D=x.getImageData(0,0,CW,CHH).data;
   for(let k=0;k<N;k++){const q=D[k*4]/255;a[k]=q>=1?0:q<=0?1e20:Math.max(0,.5-q)**2;b[k]=q<=0?0:q>=1?1e20:Math.max(0,q-.5)**2}
   for(const f of [a,b]){for(let k=0;k<CW;k++)near2(f,k,CW,CHH,d,v,z);for(let k=0;k<CHH;k++)near2(f,k*CW,1,CW,d,v,z)}
   const ox=i%CR*CW,oy=(i/CR|0)*CHH;for(let r=0;r<CHH;r++)for(let k=0;k<CW;k++){const e=Math.sqrt(a[r*CW+k])-Math.sqrt(b[r*CW+k]);out[(AH-1-oy-r)*AW+ox+k]=clamp(Math.round(255*(.5-e/(2*(PAD-1)))),0,255)}});
  if(GT.value)GT.value.dispose();const t=GT.value=new THREE.DataTexture(out,AW,AH,THREE.LuminanceFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.unpackAlignment=1;t.needsUpdate=true};

 /* ---- one instrument: a camera, and pieces laid from back to front ---- */
 const HEAD=`varying vec2 p;uniform float T;const float A15=4.712389;float px;
float cov(float d){return clamp(.5-d/px,0.,1.);}
/* round the clock: 0 at six, 1 at three, over three quarters of a turn */vec2 at(float t){float a=t*A15;return vec2(-sin(a),-cos(a));}
float turn(vec2 q){float a=atan(-q.x,-q.y);if(a<-.7854)a+=6.2831853;return a/A15;}
/* a bent bar with round ends */float arc(vec2 q,float r,float a,float b){float t=turn(q);return t<a?distance(q,at(a)*r):t>b?distance(q,at(b)*r):abs(length(q)-r);}
vec4 lay(vec4 a,vec3 c,float k){return vec4(a.rgb*(1.-k)+c*k,a.a+k*(1.-a.a));}
const vec3 INK=${INKV};`;
 const PRE={extensions:{derivatives:true},transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor},QD=new THREE.PlaneGeometry(1,1),TM=F();
 class Dial{constructor(ext,dist){this.sc=new THREE.Scene();this.ext=ext;this.dist=dist;this.cm=new THREE.PerspectiveCamera(2*Math.atan(ext/dist)*180/Math.PI,1,.1,60);this.cm.position.z=dist;this.cm.updateMatrixWorld();this.g=new THREE.Group();this.sc.add(this.g);this.n=0}
  put(m,to){m.frustumCulled=false;m.renderOrder=++this.n;(to||this.g).add(m);return m}
  /* a piece of w by h round (x,y) at depth z. frag: vec4 art(vec2 q), colour times cover. cast: not the piece but its shadow, which only darkens what is painted already */
  add(z,x,y,w,h,frag,un,cast){const u=Object.assign({T:TM,Q:{value:new THREE.Vector4(x,y,w,h)}},un),m=this.put(new THREE.Mesh(QD,new THREE.ShaderMaterial(Object.assign({},PRE,{uniforms:u,vertexShader:'uniform vec4 Q;varying vec2 p;void main(){p=Q.xy+position.xy*Q.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,0.,1.);}',fragmentShader:HEAD+frag+'void main(){px=.55*(fwidth(p.x)+fwidth(p.y));vec4 c=art(p);gl_FragColor='+(cast?'vec4(mix(vec3(1.),'+glv('#a89ed1')+',c.a),1.)':'c')+';}'},cast?CAST:0))));m.position.z=z;m.u=u;return m}
  /* the same black shape again and again, further and further back: that is how thick the thing is */
  thick(z0,z1,n,w,frag,un,dy){for(let i=0;i<n;i++){const k=i/(n-1);this.add(lerp(z0,z1,k),0,0,w,w,frag,un).position.y=(1-k)*(dy||0)}}
  draw(x,y,R,H){const w=R*this.ext*2;HR.setViewport(x-w/2,H-y-w/2,w,w);HR.render(this.sc,this.cm)}}
 /* a heap of little flat pieces that is laid out afresh for every picture, all in one go. at: [name, numbers] */
 class Heap{constructor(D,cap,at,mat,to){const S=this.S=at.reduce((s,a)=>s+a[1],0),g=this.geo=new THREE.BufferGeometry(),ix=new Uint16Array(cap*6);this.cap=cap;this.a=new Float32Array(cap*4*S);const ib=this.ib=new THREE.InterleavedBuffer(this.a,S);ib.setUsage(THREE.DynamicDrawUsage);let o=0;for(const [n,k] of at){g.setAttribute(n,new THREE.InterleavedBufferAttribute(ib,k,o));o+=k}for(let i=0;i<cap;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);g.setIndex(new THREE.BufferAttribute(ix,1));this.m=D.put(new THREE.Mesh(g,mat),to);this.n=0}
  /* four corners, each its own numbers first and then what all of them share */
  quad(c,s){if(this.n>=this.cap)return;const S=this.S,o=this.n++*4*S,k=c.length/4;for(let i=0;i<4;i++){for(let j=0;j<k;j++)this.a[o+i*S+j]=c[i*k+j];for(let j=0;j<s.length;j++)this.a[o+i*S+k+j]=s[j]}}
  end(){this.geo.setDrawRange(0,this.n*6);this.m.visible=this.n>0;this.ib.updateRange.count=this.n*4*this.S;this.ib.needsUpdate=true;this.n=0}}
 const CAST={blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor},TXM=cast=>new THREE.ShaderMaterial(Object.assign({},PRE,cast?CAST:0,{uniforms:{G:GT},vertexShader:'attribute vec2 u;attribute vec4 c;varying vec2 q;varying vec4 k;void main(){q=u;k=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D G;varying vec2 q;varying vec4 k;void main(){vec2 s=q*vec2(${(AW/CAP).toFixed(4)},${(AH/CAP).toFixed(4)});float px=.5*(length(dFdx(s))+length(dFdy(s))),d=(.5-texture2D(G,q).r)*${SPR.toFixed(4)}-k.a,a=clamp(.5-d/px,0.,1.);gl_FragColor=${cast?'vec4(mix(vec3(1.),'+glv('#a89ed1')+',a),1.)':'vec4(k.rgb*a,a)'};}`}));
 class Text extends Heap{constructor(D,cap,cast){super(D,cap,[['position',3],['u',2],['c',4]],TXM(cast))}
  wide(s,h,fix){let w=0;for(const c of String(s))w+=(fix?lerp(ADV[c],.8,.55):ADV[c])*h;return w}
  /* s at (x,y), y the foot of the letters, h how high. al: 0 left, .5 middle, 1 right. ink: how thick the line is, share of h. dep: how thick the letters are */
  put(s,x,y,z,h,al,col,ink,dep,fix){s=String(s);const c=rgb(col),W=this.wide(s,h,fix),k=h/CAP,X=[];let q=x-W*al;for(const ch of s){const a=ADV[ch]*h,w=fix?lerp(ADV[ch],.8,.55)*h:a;X.push([CHS.indexOf(ch),q+(w-a)/2]);q+=w}
   const lay=(z,dy,r,g,b,t)=>{for(const [i,l] of X){if(i<0)continue;const x0=l-PAD*k,y0=y-PAD*k+dy,u0=i%CR*CW/AW,v1=1-(i/CR|0)*CHH/AH,u1=u0+CW/AW,v0=v1-CHH/AH;this.quad([x0,y0,z,u0,v0, x0+CW*k,y0,z,u1,v0, x0,y0+CHH*k,z,u0,v1, x0+CW*k,y0+CHH*k,z,u1,v1],[r,g,b,t])}},i=.067;
   if(ink){const n=dep?4:1;for(let j=0;j<n;j++){const e=dep?1-j/(n-1):0;lay(z-(dep||0)*e,-h*.1*e,i,i,i,ink)}if(!dep)lay(z,-h*.09,i,i,i,ink)}lay(z,0,c[0],c[1],c[2],0);return W}}
 const own1=(z,x,y,h)=>[x-h,y-h,z,-1,-1,x+h,y-h,z,1,-1,x-h,y+h,z,-1,1,x+h,y+h,z,1,1];

 /* ================ the rev counter ================
    One unit is the edge of the white face */
 const AX=V3(.5,.866,0),GA=new Dial(2.1,5.4),gu={f:F(),rv:F(),C:V(1,.82,.25)},RB=1.2;
 /* the fire: the game's own flames, a row of them behind the bar. First all their ink, then all of each colour, so they burn as one */
 const FIRE=new Heap(GA,80,[['position',3],['q',2],['a',2],['c',3]],new THREE.ShaderMaterial(Object.assign({},PRE,{uniforms:{T:TM},vertexShader:'attribute vec2 q,a;attribute vec3 c;varying vec2 v,k;varying vec3 w;void main(){v=q;k=a;w=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float T;varying vec2 v,k;varying vec3 w;float tear(vec2 p){float t=clamp((p.y+.38)/1.3,0.,1.),w=p.y<-.38?sqrt(max(0.,.36-(p.y+.38)*(p.y+.38))):.6*(1.-t*t*(.55+.45*t));return min(w-abs(p.x),min(p.y+.98,.92-p.y));}void main(){vec2 p=v;p.x=p.x*1.25+sin(v.y*3.2-T*13.+k.x)*.12*(v.y+.9);float n=k.y,d=n<.5?tear(p):n<1.5?tear(p*1.02)-.15:n<2.5?tear((p+vec2(0.,.2))/.66)*.66:tear((p+vec2(0.,.42))/.4)*.4,a=clamp(.5+d/max(fwidth(d),.001),0.,1.);gl_FragColor=vec4(w*a,a);}'})));
 const PAL=[['#ff9f1c','#ffd23f','#ffffff'],['#ff9f1c','#ffd23f','#ffffff'],['#ff4757','#ff9f1c','#ffe27a'],['#8a55e0','#b98aff','#efe2ff']].map(p=>['#111111',...p].map(rgb));
 /* the bar your slides fill, a health bar bent round the clock. Two notches: from there on the nitro is better */
 const DISC=(r)=>`vec4 art(vec2 q){return vec4(INK,1.)*cov(length(q)-${r});}`,BAR=`vec4 art(vec2 q){return vec4(INK,1.)*cov(arc(q,${RB.toFixed(2)},0.,1.)-.118);}`;
 GA.thick(-.27,-.1,3,2.8,BAR,{},-.05);
 GA.add(-.08,0,0,2.8,2.8,`uniform float f;uniform vec3 C;vec4 art(vec2 q){float r=length(q),t=turn(q),d=arc(q,${RB.toFixed(2)},0.,1.),e=arc(q,${RB.toFixed(2)},0.,clamp(f,0.,1.));vec4 c=vec4(INK,1.)*cov(d-.118);c=lay(c,${glv('#3a3352')},cov(d-.058));if(f>.004){c=lay(c,C,cov(e-.058));c=lay(c,mix(C,vec3(1.),.5),cov(max(e-.03,abs(r-${(RB+.026).toFixed(3)})-.012)));}
for(int i=0;i<2;i++){float m=i==0?.25:.56;c=lay(c,INK,cov(max(abs((t-m)*A15*r)-.017,abs(r-${RB.toFixed(2)})-.07)));}return c;}`,gu);
 GA.thick(-.27,-.02,5,2.3,DISC('1.085'),{},-.05);
 /* white face, a crescent of shade away from the light, and the scale: the part you have revved up to is filled in */
 GA.add(0,0,0,2.3,2.3,`uniform float rv;vec4 art(vec2 q){float r=length(q),t=turn(q),k,s;vec4 c=vec4(INK,1.)*cov(r-1.085);c=lay(c,vec3(1.),cov(r-1.));c=lay(c,${glv('#d3cbec')},cov(r-1.)*cov(.955-length(q-vec2(-.075,.085))));
float e=max(-t,t-1.)*A15*r,b=max(abs(r-.86)-.082,e);bool red=t>.875;c=lay(c,red?${glv('#ffb9c0')}:${glv('#e4ddf4')},cov(b));c=lay(c,red?${glv('#ff4757')}:${glv('#ffd23f')},cov(max(b,(t-rv)*A15*r)));c=lay(c,INK,cov(abs(b)-.013));
k=clamp(floor(t*8.+.5),0.,8.)/8.;s=(t-k)*A15*r;c=lay(c,INK,cov(max(abs(s)-.026,abs(r-.835)-.107)));k=(clamp(floor(t*8.),0.,7.)+.5)/8.;s=(t-k)*A15*r;c=lay(c,INK,cov(max(abs(s)-.014,abs(r-.9)-.05)));return c;}`,gu);
 const gNum=new Text(GA,40);
 /* the needle throws its shadow on the face, and turns round a black knob with the gear on it */
 const NDL='uniform float rv;float nd(vec2 q,out float s){vec2 n=at(rv);float h=clamp(dot(q,n),0.,.93);s=q.x*n.y-q.y*n.x;return length(q-n*h)-mix(.095,.024,h/.93);}';
 {const m=GA.add(.012,0,0,2.3,2.3,NDL+'vec4 art(vec2 q){float s,d=min(nd(q,s),length(q)-.28);return vec4(1.)*cov(d-.04)*cov(length(q)-.99);}',gu,1);m.position.x=.075;m.position.y=-.085}
 GA.add(.15,0,0,2.3,2.3,NDL+'vec4 art(vec2 q){float s,d=nd(q,s);vec4 c=vec4(INK,1.)*cov(d-.043);return lay(c,mix('+glv('#ff4757')+','+glv('#c22537')+',cov(s)),cov(d));}',gu);
 const gSh=new Text(GA,8,1);GA.thick(.05,.22,3,.8,DISC('.315'),{},-.02);
 const gTx=new Text(GA,120);

 /* ================ the planet ================
    One unit is the ball */
 const GB=new Dial(2.8,7),bu={hp:F(1),lag:F(1),low:F()},SUN=V3(-.5,.62,.6).normalize(),BL=new THREE.Group(),bs={C1:V(),C2:V(),O:{value:new THREE.Matrix3()},L:{value:SUN}},BT=.075;
 const RV='attribute vec2 es;varying vec2 v;varying float f;uniform float S0,A,B;void main(){v=es;float d=es.y-S0;f=d>0.?1.-smoothstep(A*.8,A,d):1.-smoothstep(B*.75,B,-d);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 /* health is the bar round it */
 GB.thick(-.5,-.36,3,2.8,BAR,{},-.05);
 const bRing=GB.add(-.34,0,0,2.8,2.8,`uniform float hp,lag,low;vec4 art(vec2 q){float r=length(q),d=arc(q,${RB.toFixed(2)},0.,1.);vec4 c=vec4(INK,1.)*cov(d-.118);c=lay(c,${glv('#3a3352')},cov(d-.058));vec3 k=mix(${glv('#ff4757')},${glv('#ffd23f')},low);if(lag>.004)c=lay(c,vec3(1.),cov(arc(q,${RB.toFixed(2)},0.,lag)-.058));if(hp>.004){float e=arc(q,${RB.toFixed(2)},0.,hp);c=lay(c,k,cov(e-.058));c=lay(c,mix(k,vec3(1.),.45),cov(max(e-.03,abs(r-${(RB+.026).toFixed(3)})-.012)));}return c;}`,bu);
 /* what stands on the planet is drawn flat and faces you: trees, and a pin for everybody. a: foot and head, b: how big, what it is */
 const SPR2=`varying vec2 p;varying vec4 k;varying vec3 b,w;float px;float cov(float d){return clamp(.5-d/px,0.,1.);}vec4 lay(vec4 a,vec3 c,float k){return vec4(a.rgb*(1.-k)+c*k,a.a+k*(1.-a.a));}float seg(vec2 q,vec2 a,vec2 b){vec2 d=b-a;return distance(q,a+d*clamp(dot(q-a,d)/max(dot(d,d),1e-5),0.,1.));}
const vec3 INK=${INKV},SH=${glv('#a89ed1')};
void main(){px=.55*(fwidth(p.x)+fwidth(p.y));vec4 c=vec4(0.);float r=b.x;vec2 f=k.xy,h=k.zw;
/* a pin: foot, stick and ball are one thing with one line round it, so one pin always stands wholly before the next */
if(b.y<.5){float s=min(seg(p,f,h)-.034,distance(p,f)-.06),d=distance(p,h)-r;c=lay(c,INK,cov(min(s,d)-b.z));c=lay(c,w*SH,cov(s));c=lay(c,INK,cov(d-b.z));c=lay(c,w*SH,cov(d));c=lay(c,w,cov(max(d,distance(p,h+vec2(-.27,.3)*r)-r*.98)));c=lay(c,vec3(1.),cov(length((p-h-vec2(-.36,.4)*r)*vec2(1.,1.25))-r*.21));}
/* a tree: three balls of leaves on a stump */
else{vec2 u=h-f,n=vec2(-u.y,u.x);float t=seg(p,f,f+u*.5)-r*.3,d=min(distance(p,f+u*.62)-r,min(distance(p,f+u*.42+n*.34)-r*.72,distance(p,f+u*.44-n*.32)-r*.68));c=lay(c,INK,cov(min(t,d)-b.z));c=lay(c,${glv('#8a5a4b')},cov(t));c=lay(c,INK,cov(d-b.z*.9));c=lay(c,w*SH,cov(d));vec2 q=p-vec2(-.3,.32)*r;c=lay(c,w,cov(max(d,min(distance(q,f+u*.62)-r,min(distance(q,f+u*.42+n*.34)-r*.72,distance(q,f+u*.44-n*.32)-r*.68)))));}
gl_FragColor=c;}`,SPM=()=>new THREE.ShaderMaterial(Object.assign({},PRE,{vertexShader:'attribute vec4 a;attribute vec3 d,c;varying vec2 p;varying vec4 k;varying vec3 b,w;void main(){p=position.xy;k=a;b=d;w=c;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:SPR2})),SPA=[['position',3],['a',4],['d',3],['c',3]];
 const SBACK=new Heap(GB,24,SPA,SPM(),GB.sc);
 /* the ball: the ground of the stage in its two greens (or sands, or snows), rolling away under you */
 GB.sc.add(GB.add(0,0,0,2.4,2.4,`uniform vec3 C1,C2,L;uniform mat3 O;float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 art(vec2 q){float r=length(q);vec3 n=vec3(q,sqrt(max(.0001,1.-r*r)));float k=ns(O*n*2.1+9.),e=max(fwidth(k),.001)*.7,d=dot(n,L),g=max(fwidth(d),.001)*.7;vec3 c=mix(C1,C2,smoothstep(.56-e,.56+e,k));c*=mix(${glv('#a89ed1')},vec3(1.),smoothstep(.1-g,.1+g,d));vec4 o=vec4(INK,1.)*min(1.,cov(r-1.-${BT})+cov(length(q+vec2(0.,.045))-1.-${BT}));o=lay(o,c,cov(r-1.));vec2 w=vec2(atan(q.y,q.x)-2.55,r-.87);w.x=max(0.,abs(w.x)-.2)*r;return lay(o,mix(c,vec3(1.),.72),cov(length(w)-.034));}`,bs));
 /* the road, raised on its own wall, rolled round the ball the way a tyre would print it. e: across the road, s: how far along. A bare ball in front of it hides what has gone over the horizon */
 GB.g.add(BL);const ball=GB.put(new THREE.Mesh(new THREE.SphereGeometry(.998,48,32),new THREE.MeshBasicMaterial({colorWrite:false,transparent:true})),BL);
 const RU={S0:F(),A:F(300),B:F(130),F0:F(-1),F1:F(-1),C:V(),M:V()};let rib=null;
 const rM=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:RU,vertexShader:RV,extensions:{derivatives:true},fragmentShader:'varying vec2 v;varying float f;uniform float F0,F1;uniform vec3 C,M;void main(){if(f<.02)discard;float x=abs(v.x),a=fwidth(v.x),y=v.y/26.,e=fwidth(y),l=abs(fract(y)-.5)-.27;vec3 c=mix(C,M,(1.-smoothstep(.085-a,.085+a,x))*(1.-smoothstep(-e,e,l)));c=mix(c,M,max(step(abs(v.y-F0),4.),step(abs(v.y-F1),4.)));c=mix(c,'+INKV+',smoothstep(.7-a,.7+a,x));if(x>1.01)c='+INKV+';gl_FragColor=vec4(c,1.);}'});
 const SFRONT=new Heap(GB,40,SPA,SPM(),GB.sc),LAT=.56,N0=V3(0,Math.sin(LAT),Math.cos(LAT)),E1=V3(1,0,0),E2=V3(0,Math.cos(LAT),-Math.sin(LAT)),ST=3;let RQ=[],RP=[],TREES=[],stg=null;
 const LEAF={meadow:['#4fae62','#ff8fc0','#8fbf5a'],maple:['#ff8a3d','#e0484f','#ffc93c'],coast:['#4fae6b','#ff8fc0','#5fc487'],canyon:['#6f9d5a','#c7694a','#8fae5a'],frost:['#ffffff','#7fb4dd','#e9f3ff'],harbour:['#7c6bb5','#3f8fd0','#ff7fb0']};
 /* m: metres to one radian of ball */
 function roll(S){stg=S;SEE.a=SEE.b=0;if(S.circ)return ring(S);const n=S.n,m=RU.m=S.circ?120:155,Q=new THREE.Quaternion(),d=V3(),ax=V3(),q=new THREE.Quaternion(),k=Math.round(26/DS);RQ=[];RP=[];/* a calmer road than the real one: bends tighter than the drawn road is wide would only make knots */const sx=[],sz=[];for(let i=0;i<n;i+=ST){let x=0,z=0,w=0;for(let j=-k;j<=k;j++){const a=clamp(i+j,0,n-1),g=Math.exp(-3*(j/k)**2);x+=S.x[a]*g;z+=S.z[a]*g;w+=g}sx.push(x/w);sz.push(z/w)}
  const T1=[];for(let i=0;i<sx.length;i++){const a=Math.max(0,i-1),b=Math.min(sx.length-1,i+1),l=Math.hypot(sx[b]-sx[a],sz[b]-sz[a])||1,ds=Math.hypot(sx[i]-sx[Math.max(0,i-1)],sz[i]-sz[Math.max(0,i-1)]);d.copy(E1).multiplyScalar((sx[b]-sx[a])/l).addScaledVector(E2,-(sz[b]-sz[a])/l);if(i){ax.crossVectors(N0,d).normalize();q.setFromAxisAngle(ax,-ds/m);Q.premultiply(q)}const I=Q.clone().invert();RQ.push(Q.clone());RP.push(N0.clone().applyQuaternion(I));T1.push(d.clone().applyQuaternion(I))}
  /* every round lies a hair higher than the last, so where the road meets itself the later one runs over the top */const N=RP.length,W=.125,Hh=i=>1.075+.03*i/N,P=new Float32Array(N*6*3),ES=new Float32Array(N*6*2),IX=[],b=V3(),v=V3();
  for(let i=0;i<N;i++){b.crossVectors(RP[i],T1[i]).normalize();const s=i*ST*DS,H=Hh(i);/* the left wall's foot and top, the road, the right wall */[[1.1,1,1.02],[1.1,H,1.02],[1,H,1],[-1,H,-1],[-1.1,H,-1.02],[-1.1,1,-1.02]].forEach((c,j)=>{v.copy(RP[i]).addScaledVector(b,c[0]*W).normalize().multiplyScalar(c[1]);P.set([v.x,v.y,v.z],(i*6+j)*3);ES.set([c[2],s],(i*6+j)*2)});if(i<N-1)for(let j=0;j<5;j++){const a=i*6+j;IX.push(a,a+1,a+6,a+1,a+7,a+6)}}
  lay3(S,P,ES,IX)}
 /* the drawn road goes on the ball, and the ball takes the colours of the stage */
 function lay3(S,P,ES,IX){const m=RU.m,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('es',new THREE.BufferAttribute(ES,2));g.setIndex(IX);if(!rib){rib=new THREE.Mesh(g,rM);rib.frustumCulled=false;rib.renderOrder=ball.renderOrder+.5;BL.add(rib)}else{rib.geometry.dispose();rib.geometry=g}
  RU.F0.value=S.circ?-99:S.start*DS;RU.F1.value=S.end*DS;RU.A.value=S.circ?1e7:m*2.75;RU.B.value=S.circ?1e7:m*1.1;const B=S.B,set=(u,c)=>{const k=COL(c);u.value.set(k.r,k.g,k.b)};/* a shade brighter than the field it hangs in front of */{const up=(u,c,l)=>{const k=COL(c),h={};k.getHSL(h);k.setHSL(h.h,Math.min(1,h.s*1.12+.03),Math.min(.94,h.l+l));u.value.set(k.r,k.g,k.b)};up(bs.C1,B.gnd,.13);up(bs.C2,B.gn2,.05)}/* the road in the colour of what it is mostly made of */{const k=S.base||0;set(RU.C,S.pal?S.pal[k*4+(k===SNO?2:0)]:B.road);set(RU.M,B.mark)}
  /* some trees of the region, spread evenly over the ball */const R=RNG((S.o.seed|0)+5),L=LEAF[S.o.biome]||LEAF.meadow,M=20;TREES=[];for(let i=0;i<M;i++){const y=1-2*(i+.5)/M,a=i*2.399963+R.r(-.3,.3),r=Math.sqrt(1-y*y);TREES.push({p:V3(Math.cos(a)*r,y,Math.sin(a)*r),c:rgb(R.pick(L)),s:R.r(.075,.1),k:0})}}
 /* a circuit cannot be rolled on: a ball that rolls round a loop comes home turned, and the next lap would be printed somewhere else. So the whole lap is laid on the ball once, as a map that keeps every angle (stereographic, from the middle of the circuit).
    It closes, it crosses itself where the real one does, and all of it is there: only the ball itself hides what lies round the back. A: one lap in RP.length-1 steps */
 function ring(S){const m=RU.m=120,n1=S.circ.n1,r0=S.r0,N=Math.round(n1/ST),k=Math.round(26/DS),b=V3(),v=V3(),X=[],Z=[],T1=[];RQ=[];RP=[];
  for(let i=0;i<N;i++){const u=i*n1/N;let x=0,z=0,w=0;for(let j=-k;j<=k;j++){const a=((u+j)%n1+n1)%n1,p=r0+(a|0),f=a-(a|0),g=Math.exp(-3*(j/k)**2);x+=lerp(S.x[p],S.x[p+1],f)*g;z+=lerp(S.z[p],S.z[p+1],f)*g;w+=g}X.push(x/w);Z.push(z/w)}
  const cx=(Math.min(...X)+Math.max(...X))/2,cz=(Math.min(...Z)+Math.max(...Z))/2,on=(x,z,o)=>{const a=(x-cx)/m/2,c=-(z-cz)/m/2,q=1+a*a+c*c;return o.set(0,0,0).addScaledVector(E1,2*a/q).addScaledVector(E2,2*c/q).addScaledVector(N0,2/q-1)};
  for(let i=0;i<=N;i++){const a=(i+N-1)%N,c=(i+1)%N,p=on(X[i%N],Z[i%N],V3()),t=on(X[c],Z[c],V3()).sub(on(X[a],Z[a],v));t.addScaledVector(p,-t.dot(p)).normalize();RP.push(p);T1.push(t);}
  /* the ball does not roll away under you here: it faces you with the middle of the circuit and only leans after your pin, as far as leaves every bend this side of the horizon */FOL=clamp(1.2/Math.max(...RP.map(p=>Math.acos(clamp(p.dot(N0),-1,1))))-1,.05,.35);
  /* where it meets itself one of the two goes over the other, on a low hump. The dashes come out even at the end of the lap */const W=.125,L=n1*DS,per=Math.round(L/26)*26/L,P=new Float32Array((N+1)*18),ES=new Float32Array((N+1)*12),IX=[];
  for(let i=0;i<=N;i++){const u=r0+(i%N)*n1/N;let h=0;for(const q of S.circ.xs)if(q.t){const g=Math.abs(((q.i-u)%n1+n1*1.5)%n1-n1/2)*DS;h=Math.max(h,1-sst(38,62,g))}const H=1.075+.03*h;b.crossVectors(RP[i],T1[i]).normalize();[[1.1,1,1.02],[1.1,H,1.02],[1,H,1],[-1,H,-1],[-1.1,H,-1.02],[-1.1,1,-1.02]].forEach((c,j)=>{v.copy(RP[i]).addScaledVector(b,c[0]*W).normalize().multiplyScalar(c[1]);P.set([v.x,v.y,v.z],(i*6+j)*3);ES.set([c[2],i/N*L*per],(i*6+j)*2)});if(i<N)for(let j=0;j<5;j++){const a=i*6+j;IX.push(a,a+1,a+6,a+1,a+7,a+6)}}
  lay3(S,P,ES,IX)}
 /* any other road is drawn as far as it can be seen: on and on until it has gone well over the horizon. What comes into sight grows out of the end */
 const SEE={a:0,b:0},FACE=V3(-.06,.12,1).normalize();let FOL=.3;const turn=(s,o)=>stg.circ?o.setFromUnitVectors(_b.copy(N0).applyQuaternion(_q2.setFromUnitVectors(N0,at(RP,s,_a).normalize()).slerp(ID,1-FOL)).normalize(),FACE):at(RQ,s,o),ID=new THREE.Quaternion();function reach(s,dt){if(stg.circ)return;const m=RU.m,go=(dir,min)=>{const i0=clamp(Math.round(s/DS/ST),0,RP.length-1);for(let i=i0+dir*Math.ceil(min/DS/ST);i>=0&&i<RP.length;i+=dir)if(_a.copy(RP[i]).applyQuaternion(_q).z<-.5)return Math.abs(i-i0)*DS*ST;return Math.abs((dir>0?RP.length-1:0)-i0)*DS*ST+m},a=Math.min(go(1,m),m*5.5),b=Math.min(go(-1,m*.5),m*4),f=(o,t)=>!o||t<o?t:Math.min(t,o+m*2*dt);SEE.a=f(SEE.a,a);SEE.b=f(SEE.b,b);/* the shader lets the ends sink away, the part before that is whole */RU.A.value=SEE.a;RU.B.value=SEE.b}
 const at=(A,s,o)=>{if(stg.circ){const n=stg.circ.n1;s=(((s/DS-stg.r0)%n+n)%n)/n*(A.length-1)*DS*ST}const f=clamp(s/DS/ST,0,A.length-1.001),i=f|0;return A===RQ?o.copy(A[i]).slerp(A[i+1],f-i):o.copy(A[i]).lerp(A[i+1],f-i)};
 const pill={W:F(.4),C:V(1,1,1)},bPill=GB.add(.5,.9,-1.3,1.6,.6,'uniform float W;uniform vec3 C;uniform vec4 Q;float bx(vec2 q,vec2 h){vec2 d=abs(q)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}vec4 art(vec2 q){q-=Q.xy;vec4 c=vec4(INK,1.)*cov(bx(q+vec2(0.,.026),vec2(W,.1))-.135);return lay(c,C,cov(bx(q,vec2(W,.07))-.085));}',pill);
 /* a heart, the way the icon draws it */
 const bHeart=GB.add(.42,0,0,1,1,`uniform vec4 Q;float ht(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.35355;float m=.5*max(p.x+p.y,0.);return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-m,p-m)))*sign(p.x-p.y);}vec4 art(vec2 q){q=(q-Q.xy)/.62+vec2(0.,.55);float s=px;px/=.62;vec4 c=vec4(INK,1.)*cov(min(ht(q),ht(q+vec2(0.,.08)))-.105);float d=ht(q);c=lay(c,${glv('#c22537')},cov(d));c=lay(c,${glv('#ff4757')},cov(max(d,ht(q-vec2(-.11,.07))-.02)));c=lay(c,${glv('#ffa3ad')},cov(length((q-vec2(-.33,.86))*vec2(.8,1.))-.075));px=s;return c;}`);
 const bTx=new Text(GB,130);
 const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m4=new THREE.Matrix4(),_e=new THREE.Euler(),_a=V3(),_b=V3(),_d=V3(),_y=V3(0,1,0),_z=V3(0,0,1);
 /* where a point of the swinging planet lands on the plane through its middle */
 const flat=(v)=>{v.applyQuaternion(GB.g.quaternion);const k=GB.dist/(GB.dist-v.z);return[v.x*k,v.y*k,v.z]};
 const stand=(H,s)=>{const [fx,fy]=s.f,[hx,hy]=s.h,m=s.r+s.i+.05,x0=Math.min(fx,hx)-m*1.5,x1=Math.max(fx,hx)+m*1.5,y0=Math.min(fy,hy)-m*1.5,y1=Math.max(fy,hy)+m*1.5;H.quad([x0,y0,0,x1,y0,0,x0,y1,0,x1,y1,0],[fx,fy,hx,hy,s.r,s.t,s.i,s.c[0],s.c[1],s.c[2]])};

 /* ================ what they show ================ */
 const Z={rv:0,th:13,pop:0,popT:0,front:0,gear:0,sx:0,sy:0,sxv:0,syv:0,lag:1,pos:0,flip:0,hit:0,sp:0,gp:0},spring=(k,to,w,z,dt)=>{Z[k+'v']+=((to-Z[k])*w*w-2*z*w*Z[k+'v'])*dt;Z[k]+=Z[k+'v']*dt};let ready=0,tc=[1,.82,.25],posT='',sufT='',tagT='',heartT='',posC='#ffffff';
 const D={GA,GB,Z,HR,on:false,/* where they hang, in page pixels: middle and unit */
 lay(){const s=VW>VH?clamp(VH/520,.84,1.36):clamp(VW/390,.86,1.5),k=VW+'x'+VH+'x'+(ECO?1:0);if(this.k===k)return this;this.k=k;const cs=getComputedStyle(document.documentElement),e=n=>parseFloat(cs.getPropertyValue(n))||0,sl=e('--sl'),sr=e('--sr'),st=e('--st');this.R=48*s;this.r=42*s;this.gx=VW-sr-this.R*1.6-4;this.gy=st+this.R*1.52+4;this.bx=sl+this.r*1.36+8;this.by=st+this.r*1.36+8;this.s=s;this.H=Math.ceil(Math.max(this.gy+this.R*1.85,this.by+this.r*1.95));
  if(own){HR.setPixelRatio(Math.min(devicePixelRatio||1,ECO?2:3));HR.setSize(VW,this.H,false);cv.style.height=this.H+'px'}return this},
 prep(){if(ready)return;ready=1;sheet();if(own&&!this.warm){this.warm=1;HR.compile(GA.sc,GA.cm);HR.compile(GB.sc,GB.cm)}},
 stage(S){if(S!==stg)roll(S);Z.front=0;Z.lag=1;Z.pos=0},
 /* a knock: they swing on their hooks */knock(x,y){Z.sxv+=x;Z.syv+=y},
 pop(){Z.popT=.2},
 tick(dt){const c=G.me;if(!c)return;TM.value+=dt;for(let n=Math.ceil(dt/.012),h=dt/n;n--;){spring('sx',clamp(-c.lat*.0045,-.16,.16),13,.4,h);spring('sy',clamp((c.az||0)*.004,-.14,.14),13,.4,h)}
  /* revs, gear, speed */const E=c.gb||{r:1000,g:0},v=c.sp/KMH;Z.rv+=(E.r/8000-Z.rv)*Math.min(1,dt*22);gu.rv.value=clamp(Z.rv+(E.r>7300?.008*Math.sin(G.rt*70):0),.004,1.01);if(E.g!==Z.gear){Z.gear=E.g;Z.popT=.2;Z.gp=1}Z.popT=Math.max(0,Z.popT-dt);Z.pop+=((Z.popT>.02?1:0)-Z.pop)*Math.min(1,dt*36);Z.gp=Math.max(0,Z.gp-dt*4.5);Z.sp=v;
  /* nitro */const go=c.bt>0&&c.bst>.05,q=go?clamp(c.bt/(c.b0||1),0,1):c.ch,full=!go&&c.tier>2;if(go&&!Z.go){Z.popT=.26;Z.amt=Z.lastq||q}Z.go=go;if(!go)Z.lastq=c.ch;const f=go?q*(Z.amt||1):q;gu.f.value=f;/* fire runs round the bar when it is full, and back again as it burns */Z.front=go?f:full?Math.min(1.06,Z.front+dt*6):Math.max(0,Z.front-dt*8);Z.tier=go?Math.max(1,c.bp||c.nit||1):c.tier;
  const col=rgb(TIERC[clamp(Math.round(go?Z.tier:c.tier||1),1,3)]);tc=tc.map((k,i)=>damp(k,col[i],16,dt));gu.C.value.set(...tc);Z.w=damp(Z.w||0,Z.front>.02?go?1.12:1:0,10,dt);
  Z.th=damp(Z.th,13+12*Math.min(1.54,v/130)+9*c.bst,go?11:7,dt);
  /* place, health, hearts */const hp=clamp(c.hp/c.st.hp,0,1);if(hp<bu.hp.value-.005)Z.hit=1;bu.hp.value=hp;Z.lag=hp>Z.lag?hp:damp(Z.lag,hp,Z.hit>0?.4:5,dt);Z.hit=Math.max(0,Z.hit-dt*1.6);bu.lag.value=Z.lag;bu.low.value=hp<.3?.5+.5*Math.sin(G.rt*13):0;
  const P=G.kind==='race'||G.kind==='laps'||G.kind==='battle';if(P){const p=G.pos,cut=p<=G.cut;if(p!==Z.pos&&Z.pos)Z.flip=1;Z.pos=p;posT=String(p);sufT=p===1?'ST':p===2?'ND':p===3?'RD':'TH';tagT=G.S.circ?'LAP '+G.lap+'/'+G.S.circ.laps:'TOP '+G.cut;posC=p===1?'#ffd23f':cut?'#ffffff':'#ff6b6b';const k=rgb(cut?'#8df5b4':'#ffffff');pill.C.value.set(k[0],k[1],k[2])}
  else{const m=Math.max(0,G.S.end*DS-c.s);posT=m>=1000?(m/1000).toFixed(1):String(Math.ceil(m/10)*10);sufT=m>=1000?'KM':'M';tagT='TO GO';posC='#ffffff';pill.C.value.set(1,1,1)}Z.flip=Math.max(0,Z.flip-dt*4);heartT=String(G.hearts===undefined?3:G.hearts)},

 /* lay every loose piece out again */
 build(){const c=G.me,t=TM.value;
  GA.g.quaternion.setFromAxisAngle(AX,-Z.th*Math.PI/180);_q2.setFromEuler(_e.set(Z.sy,Z.sx*1.2,Z.sx*.35));GA.g.quaternion.premultiply(_q2);GA.g.scale.setScalar(1+.06*Z.pop);
  if(!gNum.done){gNum.done=1;for(const i of [0,2,4,6,8]){const a=i/8*Math.PI*1.5,h=.205;gNum.put(i,-Math.sin(a)*.585,-Math.cos(a)*.585-h/2,.014,h,.5,i>6?'#e02f43':BLK,0)}gNum.end()}
  /* flames */if(Z.w>.02){const L=[],n=17;/* they run round with the wind: each is born small, grows tall, lets go and starts again further back */for(let i=0;i<n;i++){const f=(i+t*2.2%1)/n,u=f*1.02,k=clamp((Z.front-u)*8,0,1)*Z.w;if(k<.05)continue;const j=((i-Math.floor(t*2.2))%n+n)%n,q=t*2.2%1,big=h2(j,7),w=t*9+j*2.1,s=(.2+.13*big+.025*Math.sin(w))*k*Math.min(1,.55+u*1.6),y=s*(1.22+.3*big+.12*Math.sin(w*1.3+j)),a=u*Math.PI*1.5,dx=-Math.sin(a),dy=-Math.cos(a),l=-.78-.14*Math.sin(w*.7),ux=dx*Math.cos(l)-dy*Math.sin(l),uy=dx*Math.sin(l)+dy*Math.cos(l),cx=dx*1.24+ux*y*.42,cy=dy*1.24+uy*y*.42;L.push([cx+uy*s-ux*y,cy-ux*s-uy*y,cx-uy*s-ux*y,cy+ux*s-uy*y,cx+uy*s+ux*y,cy-ux*s+uy*y,cx-uy*s+ux*y,cy+ux*s+uy*y,j*3.7])}
   const pal=PAL[clamp(Math.round(Z.tier||3),1,3)];for(let k=0;k<4;k++)for(const q of L)FIRE.quad([q[0],q[1],-.16,1,-1,q[2],q[3],-.16,-1,-1,q[4],q[5],-.16,1,1,q[6],q[7],-.16,-1,1],[q[8],k,...pal[k]])}FIRE.end();
  const e=Z.gp>0?Math.sin(Z.gp*Math.PI):0;gTx.put(Z.gear+1,0,-.175*(1+.25*e),.24+.2*e,.35*(1+.25*e),.5,'#ffffff',.1);
  gSh.put(Math.round(Z.sp),1.36+.1,-1.06-.13,.012,.56,1,BLK,0,0,1);gSh.end();gTx.put(Math.round(Z.sp),1.36,-1.06,.36,.56*(1+.06*Z.pop),1,Z.go?TIERC[clamp(Math.round(Z.tier||1),1,3)]:'#ffffff',.13,.17,1);gTx.put('KM/H',1.34,-1.405,.36,.205,1,'#ffffff',.23,.1);gTx.end();
  /* planet */if(!RP.length||!c)return;turn(c.s,_q);GB.g.rotation.set(Z.sy*.8+.05*Math.sin(G.rt*.9),Z.sx+.07*Math.sin(G.rt*.7),Z.sx*.3);BL.quaternion.copy(_q);_q2.copy(GB.g.quaternion).multiply(_q).invert();bs.O.value.setFromMatrix4(_m4.makeRotationFromQuaternion(_q2));RU.S0.value=c.s;reach(c.s,Math.min(.05,Math.max(0,G.rt-(Z.rt||0))));Z.rt=G.rt;
  const O=[],M=[];for(const o of G.cars)if(!o.dead&&o!==c&&!o.on)M.push([Math.abs(o.s-c.s)-(o.boss?500:0),o]);M.sort((a,b)=>a[0]-b[0]);const lead=G.cars.reduce((a,b)=>!b.dead&&!b.cop&&b.s>a.s?b:a,c),L=[c,...M.map(m=>m[1])].slice(0,4);if(!L.includes(lead))L.push(lead);
  for(const k of L){const d=k.s-c.s,me=k===c;if(d>RU.A.value*.8||d<-RU.B.value*.7)continue;at(RP,k.s,_a).applyQuaternion(_q);if(!me)_a.x+=clamp(k.d-c.d,-4,4)*.012;_a.normalize();_d.copy(_a).multiplyScalar(.55).add(_y).normalize();_a.multiplyScalar(1.09);_b.copy(_a).addScaledVector(_d,me&&!stg.circ?.5:.4);let q=me||!k.dA?k.A:k.dA;/* dark cars would be lost in their own ink */if(q[0]+q[1]+q[2]<.55)q=[.36,.33,.52];const f=flat(_a),h=flat(_b);O.push({f,h,r:me?.165:.125,t:0,i:.05,c:q,z:f[2]+(me?.02:0)})}
  const i0=clamp((c.s-RU.B.value)/DS/ST,0,RP.length-1)|0,i1=clamp((c.s+RU.A.value)/DS/ST,0,RP.length-1)|0;for(const o of TREES){/* a tree makes room for the road */let m=-1;for(let i=i0;i<=i1;i+=2){const p=RP[i],k=p.x*o.p.x+p.y*o.p.y+p.z*o.p.z;if(k>m)m=k}_a.copy(o.p).applyQuaternion(_q);const k=sst(.24,.34,Math.acos(clamp(m,-1,1)))*sst(-.12,.3,_a.z);if(k<.08)continue;_b.copy(_a).multiplyScalar(1+3.1*o.s*k);const f=flat(_a),h=flat(_b);O.push({f,h,r:o.s*k,t:1,i:.042*Math.min(1,k*1.6),c:o.c,z:f[2]})}
  O.sort((a,b)=>a.z-b.z);for(const s of O)stand(s.z<.14?SBACK:SFRONT,s);SBACK.end();SFRONT.end();
  /* place in front of it, how many must go through under it, hearts where the health bar begins */const fl=Z.flip>0?Math.sin(Z.flip*Math.PI):0,ph=posT.length>2?.56:posT.length>1?.76:.98,X=posT.length>1?.36:.42,pw=bTx.wide(posT,ph),py=-.97;bTx.put(posT,X,py,.62+.5*fl,ph*(1+.16*fl),0,posC,.12,.2);bTx.put(sufT,X+pw+.09,py+ph-.27,.56,.27,0,posC,.2,.12);
  const tw=bTx.wide(tagT,.215),tx=.3+tw/2+.12;pill.W.value=tw/2+.02;bPill.u.Q.value.set(tx,-1.325,tw+.7,.6);bTx.put(tagT,tx,-1.43,.502,.215,.5,BLK,0);
  const low=bu.hp.value<.3,bt=low?Math.max(0,Math.sin(G.rt*9))*.16:Z.hit*.22;bHeart.scale.setScalar(1+bt);bHeart.position.set(-.16,-1.17,.42);bTx.put(heartT,-.165,-1.17-.1*(1+bt),.45,.27*(1+bt),.5,'#ffffff',.2);bTx.end()},
 /* draw both. A still picture need not be drawn again */
 show(){if(own){const v=this.on?'visible':'hidden';if(cv.style.visibility!==v)cv.style.visibility=v}if(!this.on)return;this.lay();this.prep();this.build();const H=own?this.H:VH;if(own){HR.setScissorTest(false);HR.clear()}else HR.clearDepth();GA.draw(this.gx,this.gy,this.R,H);GB.draw(this.bx,this.by,this.r,H);if(!own)HR.setViewport(0,0,VW,VH)}};
 /* made ready while you look at the title, once the letters have arrived */const warm=()=>{ready=0;gNum.done=0;setTimeout(()=>D.prep(),350)};if(document.fonts&&document.fonts.load)document.fonts.load('40px "Lilita One"').then(warm,warm);else warm();
 return D})();
