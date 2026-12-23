'use strict';
/* ---------- helpers ---------- */
const $=id=>document.getElementById(id),TAU=Math.PI*2,HP=Math.PI/2;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],chance=p=>Math.random()<p;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const sst=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const back=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2),ez=k=>1-Math.pow(1-k,3);
const shuf=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=(r||Math.random)()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const BLK='#111111';

/* repeatable dice: a stage built from the same seed is the same stage */
const RNG=seed=>{let a=seed>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 f.r=(p,q)=>p+f()*(q-p);f.pick=A=>A[f()*A.length|0];f.ch=p=>f()<p;f.sg=()=>f()<.5?-1:1;return f};
/* smooth value noise, about 0 to 1 */
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)};

/* ---------- what is kept between visits ---------- */
const save={coins:0,best:0,runs:0,wins:0,driver:'pug',own:{pug:1,cat:1},gar:{},car:null,shake:1,mute:0,music:1,cam:0,seen:{},top:0};
try{const s=JSON.parse(localStorage.getItem('skidrogue')||'{}');for(const k in s)save[k]=s[k];/* a trip from before the one car: nothing to go back to */if(save.run&&save.run.v!==4)save.run=null}catch(e){}
const store=()=>{try{localStorage.setItem('skidrogue',JSON.stringify(save))}catch(e){}};

/* ---------- 3x4 matrices, kept as three rows: [x axis, y axis, z axis, position] read across ---------- */
const M34=()=>{const m=new Float32Array(12);m[0]=m[5]=m[10]=1;return m};
/* yaw, then pitch (nose down is positive), then roll (left side up is positive) */
function mE(o,x,y,z,rx,ry,rz,sx,sy,sz){const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz);if(sy===undefined)sy=sz=sx=sx===undefined?1:sx;
 o[0]=(a*e+b*d*f)*sx;o[1]=(-a*f+b*d*e)*sy;o[2]=b*c*sz;o[3]=x;o[4]=c*f*sx;o[5]=c*e*sy;o[6]=-d*sz;o[7]=y;o[8]=(-b*e+a*d*f)*sx;o[9]=(b*f+a*d*e)*sy;o[10]=a*c*sz;o[11]=z;return o}
function mQ(o,x,y,z,q,sx,sy,sz){const X=q[0],Y=q[1],Z=q[2],W=q[3];if(sy===undefined)sy=sz=sx=sx===undefined?1:sx;
 o[0]=(1-2*(Y*Y+Z*Z))*sx;o[1]=2*(X*Y-Z*W)*sy;o[2]=2*(X*Z+Y*W)*sz;o[3]=x;o[4]=2*(X*Y+Z*W)*sx;o[5]=(1-2*(X*X+Z*Z))*sy;o[6]=2*(Y*Z-X*W)*sz;o[7]=y;o[8]=2*(X*Z-Y*W)*sx;o[9]=2*(Y*Z+X*W)*sy;o[10]=(1-2*(X*X+Y*Y))*sz;o[11]=z;return o}
function mMul(o,a,b){for(let r=0;r<12;r+=4){const p=a[r],q=a[r+1],s=a[r+2];o[r]=p*b[0]+q*b[4]+s*b[8];o[r+1]=p*b[1]+q*b[5]+s*b[9];o[r+2]=p*b[2]+q*b[6]+s*b[10];o[r+3]=p*b[3]+q*b[7]+s*b[11]+a[r+3]}return o}
const mPt=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];

/* quaternions as [x,y,z,w] */
const qAx=(o,x,y,z,a)=>{const s=Math.sin(a/2);o[0]=x*s;o[1]=y*s;o[2]=z*s;o[3]=Math.cos(a/2);return o};
/* turn q by the world spin w for h seconds */
function qSpin(q,wx,wy,wz,h){const X=q[0],Y=q[1],Z=q[2],W=q[3],k=h*.5;q[0]+=k*(wx*W+wy*Z-wz*Y);q[1]+=k*(wy*W+wz*X-wx*Z);q[2]+=k*(wz*W+wx*Y-wy*X);q[3]+=k*(-wx*X-wy*Y-wz*Z);const l=1/Math.hypot(q[0],q[1],q[2],q[3]);q[0]*=l;q[1]*=l;q[2]*=l;q[3]*=l}
