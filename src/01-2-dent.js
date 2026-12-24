/* ---------- what a knock leaves behind ----------
   Dents, scrapes, soot and cracked glass are painted dot by dot onto the bodywork, like the patterns, so they need no model of their own and cost next to nothing. What decides them is in 14-1-harm.js.
   DMG: below the first share of its health a car is dented, below the second it is falling apart */
const DMG=[.7,.35],
/* what a body is told, on top of its pattern (see patOf): dl how battered it is (0 to 7), hng what hangs by one end (1 bumper, 2 wing), bent which side took it (1 left, -1 right), and which car it is, so that no two look alike */
dentOf=c=>c.dl||c.hng?16384*((c.dl|0)+8*(c.hng|0)+32*(c.bent>0?1:0)+64*((c.own?c.own.no|0:c.id|0)%8)):0,
/* in the vertex shader: the number above, taken out again. Heads use the same place for their ears, and heads have no dents */
HANGF=`float dmg_(){return PV.y>.1?0.:floor(iB.w/16384.+.00001);}
/* a bumper (5) or a wing (6) that holds on by one end. The other one hangs down and swings out, and flaps as the road goes by */
void hang(float k,inout vec3 p,inout vec3 n){float u=dmg_();if(mod(floor(u/(k<5.5?8.:16.)),2.)<.5)return;float e=mod(floor(u/32.),2.)*2.-1.,v=sin((iM0.w+iM2.w)*.8);bool f=k<5.5;vec3 o=f?vec3(-e*.62,-.1,1.6):vec3(-e*.5,.8,-1.5);
float a=-e*(f?.17+.06*v:.3+.1*v),c=cos(a),s=sin(a);p-=o;p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);n=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);a=f?-e*(.26+.05*v):e*(.32+.07*v);c=cos(a);s=sin(a);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x)+o;n=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);}
`,
/* c: the paint, p: place on the car in metres, n: which way the metal faces, l: where the light is, seen from the car, i: how battered (0 to 1), side, which car, and whether this is glass, e: how big a dot is */
DENTF=`float h4(float v){return fract(sin(v*91.345)*47453.5453);}
/* a dent at o, r wide: a few flat facets that fall in towards the middle, as metal crumples. The ones on the side of the light lie in the shade, the ones across from it catch the light */
void bowl(inout vec3 c,vec3 p,vec3 n,vec3 t,vec3 o,float r,float k,float s,float e){if(k<.02)return;vec3 q=p-o;q-=n*dot(q,n)*.85;r*=.55+.45*min(k,1.);q/=r;if(dot(q,q)>1.7)return;float g=e/r;s+=o.x*3.+o.z*7.;
vec3 A=normalize(vec3(sin(s),.5*cos(s*1.7),cos(s))),B=normalize(vec3(sin(s+2.1),.5*cos(s*2.3+1.),cos(s+2.))),C=normalize(vec3(sin(s+4.),.6*sin(s*1.3),cos(s+4.3)));float x=dot(q,A),y=dot(q,B),z=dot(q,C),X=abs(x),Y=abs(y),Z=abs(z),w=max(X,max(Y,Z));if(w>1.+g)return;
vec3 v=smoothstep(-g,g,vec3(X-max(Y,Z),Y-max(X,Z),Z-max(X,Y)));v/=v.x+v.y+v.z+.001;float u=dot(v,sign(vec3(x,y,z))*vec3(dot(A,t),dot(B,t),dot(C,t)));
vec3 d=mix(mix(c,vec3(1.),.5),c*.74,smoothstep(-.42,-.3,u));d=mix(d,c*.4,smoothstep(.22,.34,u));d=mix(d,c*.62,1.-smoothstep(.36-g,.36+g,w));d=mix(d,c*.22,smoothstep(.88-g,.88+g,w)*smoothstep(-.1,.1,u));c=mix(c,d,1.-smoothstep(1.-g,1.+g,w));}
/* scraped down to the metal: a patch of fine rows, ragged at both ends. f: place on this face, o: its middle, h: half as long and half as high as it is */
void scuff(inout vec3 c,vec2 f,vec2 o,vec2 h,float k,float s,float e){if(k<.02)return;f-=o;h.x*=min(k,1.);if(abs(f.y)>h.y+e||abs(f.x)>h.x*1.2)return;float r=floor(f.y/.034+s*3.),v=h4(r),x=abs(f.x+.1*(h4(r+9.)-.5))-h.x*(.45+.7*h4(r*3.+s));c=mix(c,mix(vec3(.55,.6,.72),vec3(.86,.9,.97),v),(1.-smoothstep(-e,e,x))*(1.-smoothstep(-e,e,abs(f.y)-h.y)));}
vec3 dent(vec3 c,vec3 p,vec3 n,vec3 l,vec4 i,float e){float v=i.x,s=i.z,k=v*8.;
if(i.w>.5){/* glass: a star of cracks with a web in it, in the end a hole */vec2 q=vec2(p.x*i.y-.24,(p.y-.7)*1.5);float r=length(q),a=atan(q.y,q.x)*1.4324+s*.7+.3*abs(fract(r*4.3)-.5),b=fract(a)-.5,f=(.5-abs(b))*r*.698,w=smoothstep(.3,.45,v)*(.2+.62*v),u=min(f,min(abs(r*cos(b*.698)-w*.42),abs(r*cos(b*.698)-w*.78)));if(v>.3)c=mix(c,vec3(1.),(1.-smoothstep(.013-e,.013+e,u))*step(r,w));
if(v>.6)c=mix(c,vec3(.13,.1,.2),1.-smoothstep(-e,e,r*cos(b*.698)-.13));return c;}
vec3 t=normalize(l-n*dot(l,n)+vec3(1e-4)),q=p;/* the side that was hit has the most of it */q.x*=i.y;t.x*=i.y;n.x*=i.y;vec3 j=.1*vec3(sin(s*2.4),0.,sin(s*3.7+1.));
if(abs(n.x)>.6){vec2 f=q.zy;if(q.x>0.){scuff(c,f,vec2(.15,.13),vec2(.62,.1),k-1.6,s,e);scuff(c,f,vec2(-1.15,.2),vec2(.42,.09),k-4.2,s+1.,e);}else{scuff(c,f,vec2(-.5,.1),vec2(.55,.1),k-3.4,s+2.,e);scuff(c,f,vec2(.95,.2),vec2(.4,.08),k-5.6,s+3.,e);}}
else if(abs(n.y)>.6){scuff(c,q.zx,vec2(1.2,-.42),vec2(.36,.1),k-2.,s,e);scuff(c,q.zx,vec2(-1.3,.36),vec2(.3,.12),k-4.4,s+4.,e);}else scuff(c,q.xy,vec2(.3,.12),vec2(.42,.09),k-2.6,s+5.,e);
bowl(c,q,n,t,vec3(.55,.42,1.42)+j*.5,.42,k-.3,s,e);bowl(c,q,n,t,vec3(.95,.22,.2)+j,.36,k-1.4,s,e);bowl(c,q,n,t,vec3(-.24,.56,.8)+j,.36,k-2.4,s,e);bowl(c,q,n,t,vec3(-.95,.2,-.72)-j,.36,k-3.1,s,e);bowl(c,q,n,t,vec3(.5,.55,-1.4)+j,.36,k-3.8,s,e);bowl(c,q,n,t,vec3(-.62,.34,1.5)-j,.42,k-4.6,s,e);bowl(c,q,n,t,vec3(.95,.24,-1.1)-j,.42,k-5.3,s,e);bowl(c,q,n,t,vec3(-.95,.24,.7)+j,.4,k-6.,s,e);
/* and soot once the engine burns: tongues of it, from the nose backwards, with the paint still showing between them */if(v>.62){float z=q.z+.16*sin(q.x*7.+s)+.1*sin(q.x*15.+s*2.+q.y*5.);c=mix(c,vec3(.17,.14,.22),smoothstep(-e,e,z-1.72+(v-.6)*1.75+.34*abs(fract(q.x*1.4+s*.3)-.5))*.92);}
return c;}
`;
