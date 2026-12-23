/* ---------- patterns ----------
   How the two paints of your car are laid out on its body. Worked out dot by dot on the bodywork, so every edge is as sharp up close as it is far away, and any pattern goes with any paint.
   Where the answer is 1 stands the second paint. p: place on the car in metres, y counted from the belt line, n: which way the metal faces, g: how big a dot is there */
const PATN=['PLAIN','TOFU','STRIPES','RALLY','HALVES','CHECKS','FLAMES','BOLT','DOTS','COW'],
/* the belt line of each body: below it a tofu car is dark */PATY={hatch:.74,coupe:.74,buggy:.82,pickup:.93,tub:.82,bin:.84,cop:.74},
/* what a body is told: pattern and belt line in one number, on top of the three bits that say which loose parts it has */
patOf=c=>{const i=c.own&&c.own.pt|0;return i?8*(i+16*Math.round(PATY[c.k]*100)):0};
const PATF=`float tri(float v){return abs(fract(v)*2.-1.);}
float pat(float k,vec3 p,vec3 n,vec3 g){float e=max(max(g.x,g.y),g.z)*.75+.0005,s;bool side=abs(n.x)>.62;float v=side?p.y:p.x;vec2 f=side?vec2(p.z,p.y-.08):abs(n.y)>abs(n.z)?p.xz:vec2(p.x,p.y-.08);
if(k<1.5)s=-p.y;
else if(k<2.5)s=.1-abs(abs(p.x)-.2);
else if(k<3.5){float u=p.z+(side?-p.y*.7:abs(p.x)*.5-.5)+.75;s=max(.24-abs(u),.07-abs(u-.46));s=max(s,.035-abs(u-.68));}
else if(k<4.5)s=p.x;
else if(k<5.5){vec2 q=f/.27;q=abs(fract(q*.5)-.5)-.25;s=q.x*q.y>0.?min(abs(q.x),abs(q.y)):-min(abs(q.x),abs(q.y));s=min(s*.54,-.12-p.z);}
else if(k<6.5){float w=v+.05*sin(p.z*6.),t=tri(w*3.1+.2);s=p.z-1.05+1.25*pow(t,1.5)*(.72+.28*sin(floor(w*3.1+.7)*2.4));s*=.35;}
else if(k<7.5){float z=p.z*1.15+.1,c=(tri(z)-.5)*(side?.34:.6)+(side?.1:0.);s=.1-abs(v-c)*.75;s=min(s,1.25-abs(p.z));}
else if(k<8.5){vec2 q=f/.34;q.x+=mod(floor(q.y),2.)*.5;s=.095-length(fract(q)-.5)*.34;}
else{vec3 q=p*vec3(3.1,3.6,2.7);q+=.8*sin(q.yzx*1.3+vec3(.4,2.,4.1));s=(sin(q.x+.6)*sin(q.z+.9)+.45*sin(q.y*1.4+q.z*.8+1.)-.22)*.2;}
return smoothstep(-e,e,s);}
`;
