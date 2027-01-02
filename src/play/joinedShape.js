// Several pieces of land that touch, as one planet. Like every planet it is a shape (play/planetShapes.js), and its pull, its hitbox
// and its model (gfx/joinedPlanet.js) all come from it, so they always agree.
//
//   joinedShape(members) -> shape    members: [{ shape, sharp, box, pos, turn }]
//     shape: the piece as a planet by itself. sharp: the same piece with its ordinary edges, which is what it is joined from
//     box: {size, at}, what it takes up. pos, turn: where it stands (metres) and how it is turned (radians), in the frame of the joined planet
//   beside what every shape has:  gap(v, n) -> metres to the surface, and n the way up there
//                                 near(v) -> how far v is from where two of them meet: below 0 the surface is shared, above it is the piece's own
//                                 gaps(v, out) -> how far v is from every member by itself
//
// Where only one piece is near, the surface is exactly that piece's own. Where two meet, the pieces are poured together: the space they
// fill is smoothed as by a soft brush, and the surface lies where it is half full. A flat face stays exactly where it was, two faces
// that lie flush run on without a groove, an outer edge comes out round and an inner corner is filled up, all by the same radius. That
// radius belongs to the place: a small piece on a big one has small round edges, and the big one keeps its own.
// The smoothing is worked out on a grid, a little block at a time, and only where somebody asks.
import {Vector3 as V} from 'three';
import {shapeGap} from './planetShapes.js';

const SIDE=8,CELLS=SIDE**3,REACH=3,WIDE=SIDE+2*REACH,[K0,K1,K2,K3]=[1,6,15,20].map(v=>v/64); // (the brush, from its rim to its middle)
const SPREAD=Math.sqrt(1.5+.25+1/12); // how far the brush reaches (its standard deviation), in cells of the grid
const ROUND=.537; // the brush that rounds a square edge as far as a ball of 1 m does
const CAP=2,ALONE=3.2,SHARED=1.2; // (times the radius: where a neighbour begins to count, and where it counts in full)
// How far into a joint a piece's true shape still tells. The brush takes a little off anything curved, so what is round has to let go of its
// own shape gently, or there is a ridge. What is flat must do so at once, or flush faces get a groove
const GIVE={ball:2.5,hill:1.8,disc:1};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};

// How many standard deviations below the middle a share lies, by table
const TABLE=new Float64Array(2049);
{const cdf=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989422804*Math.exp(-x*x/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-d:d};
 for(let i=0;i<=2048;i++){let a=-3.5,b=3.5;for(let k=0;k<40;k++){const m=(a+b)/2;if(cdf(m)<i/2048)a=m;else b=m}TABLE[i]=(a+b)/2}TABLE[1024]=0}
const quantile=u=>{const x=clamp(u,0,1)*2048,i=Math.min(2047,Math.floor(x));return TABLE[i]+(TABLE[i+1]-TABLE[i])*(x-i)};

// How round the edges are where a piece meets another: as its own, unless it is round all over
export function edgeOf(shape){
 const thin=shape.strip?shape.thick||2*shape.r:shape.kind==='donut'?2*shape.r:shape.band||Infinity,short=Math.min(...shape.size,thin);
 return Math.max(.08,Math.min(shape.r,Math.max(short*.25,Math.min(1.2,short*.4)),short*.4));
}

export function joinedShape(list){
 const members=list.map(m=>{
  const [w,h,d]=m.box.size,[ax,az]=m.box.at||[0,0],c=Math.cos(m.turn),s=Math.sin(m.turn);
  return {...m,c,s,hx:w/2,hy:h/2,hz:d/2,ax,az,edge:edgeOf(m.whole||m.shape),block:m.shape.kind==='block',give:GIVE[m.shape.kind]||.07};
 });
 const N=members.length,lo=new V(1e9,1e9,1e9),hi=lo.clone().negate(),local=new V(),core=new V(),tell=new V();
 for(const m of members)for(let i=0;i<8;i++){
  const x=m.ax+(i&1?m.hx:-m.hx),z=m.az+(i&4?m.hz:-m.hz);tell.set(x*m.c+z*m.s+m.pos[0],(i&2?2*m.hy:0)+m.pos[1],-x*m.s+z*m.c+m.pos[2]);lo.min(tell);hi.max(tell);
 }
 const least=Math.min(...members.map(m=>m.edge)),H=least*ROUND/SPREAD;
 const into=(m,x,y,z)=>{x-=m.pos[0];z-=m.pos[2];return local.set(x*m.c-z*m.s,y-m.pos[1],x*m.s+z*m.c)};
 // at least how far off it is: from its box
 const off=(m,x,y,z)=>{x-=m.pos[0];z-=m.pos[2];const a=Math.max(0,Math.abs(x*m.c-z*m.s-m.ax)-m.hx),b=Math.max(0,Math.abs(y-m.pos[1]-m.hy)-m.hy),c=Math.max(0,Math.abs(x*m.s+z*m.c-m.az)-m.hz);return Math.sqrt(a*a+b*b+c*c)};
 const turned=(m,n)=>{const x=n.x,z=n.z;n.x=x*m.c+z*m.s;n.z=-x*m.s+z*m.c;return n};
 // by itself, as a planet
 function own(m,x,y,z,n){
  const v=into(m,x,y,z),s=m.shape;s.core(v,core);n.subVectors(v,core);const l=n.length();if(l>1e-9)n.multiplyScalar(1/l);else n.set(0,1,0);
  turned(m,n);const g=l-s.rad(v,core);return s.clip?Math.max(g,s.clip(v)):g;
 }
 // with its ordinary edges
 function plain(m,x,y,z,n){
  const v=into(m,x,y,z);
  if(m.block){
   const a=Math.abs(v.x)-m.hx,b=Math.abs(v.y-m.hy)-m.hy,c=Math.abs(v.z)-m.hz,out=Math.max(a,b,c);
   if(out<=0)n.set(a===out?Math.sign(v.x):0,a!==out&&b===out?Math.sign(v.y-m.hy):0,a!==out&&b!==out?Math.sign(v.z):0);
   else n.set(Math.max(a,0)*Math.sign(v.x),Math.max(b,0)*Math.sign(v.y-m.hy),Math.max(c,0)*Math.sign(v.z)).normalize();
   turned(m,n);return out<=0?out:Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0));
  }
  const g=shapeGap(m.sharp,v);m.sharp.core(v,core);n.subVectors(v,core).normalize();turned(m,n);return g;
 }

 // ---- the grid. A level has cells twice as wide as the one before. Blocks of 8 x 8 x 8 places
 const levels=[];const level=l=>levels[l]||={h:H*2**l,full:new Map(),soft:new Map()};
 const keyOf=(i,j,k)=>((i+65536)*131072+(j+65536))*131072+(k+65536);
 const n1=new V(),n2=new V(),subN=Array.from({length:8},()=>new V());
 // how much of each cell the pieces fill
 function full(L,bi,bj,bk){
  const key=keyOf(bi,bj,bk);let b=L.full.get(key);if(b)return b;const h=L.h,R=(SIDE/2)*Math.sqrt(3)*h,X=(bi+.5)*SIDE*h-h/2,Y=(bj+.5)*SIDE*h-h/2,Z=(bk+.5)*SIDE*h-h/2,near=[];
  let solid=false;const of=new Map();
  for(let i=0;i<N;i++){const m=members[i];if(off(m,X,Y,Z)>R+h)continue;const g=plain(m,X,Y,Z,n1);if(g>R*1.05+h)continue;if(g<-R*1.05-h){solid=true;of.set(i,1);continue}near.push(i)}
  b={u:solid?1:0,of};L.full.set(key,b);if(!near.length)return b;
  const u=new Float32Array(CELLS),arr=near.map(()=>new Float32Array(CELLS)),gs=new Float64Array(near.length);
  for(let c=0,z=0;z<SIDE;z++)for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++,c++){
   const px=(bi*SIDE+x)*h,py=(bj*SIDE+y)*h,pz=(bk*SIDE+z)*h;let close=0;
   for(let q=0;q<near.length;q++){gs[q]=plain(members[near[q]],px,py,pz,n1);if(Math.abs(gs[q])<.9*h)close++}
   if(close<2){let most=0;for(let q=0;q<near.length;q++){const f=clamp(.5-gs[q]/h,0,1);arr[q][c]=f;if(f>most)most=f}u[c]=most;continue}
   // two surfaces in one cell: look closer. Where they face one another they add up, and where they lie in one another they do not
   const S=4,t=h/S;let sum=0;
   for(let a=0;a<S**3;a++){
    const x1=px+((a&3)-1.5)*t,y1=py+((a>>2&3)-1.5)*t,z1=pz+((a>>4)-1.5)*t;let f=0;
    for(let q=0;q<near.length;q++){
     const g=plain(members[near[q]],x1,y1,z1,n2),e=clamp(.5-g/t,0,1);arr[q][c]+=e/S**3;if(!(e>0))continue;
     if(!(f>0)){f=e;n1.copy(n2);continue}const more=Math.min(e,f)*clamp((1-n1.dot(n2))/2,0,1);if(e>f){f=e;n1.copy(n2)}f=Math.min(1,f+more);
    }
    sum+=f;
   }
   u[c]=sum/S**3;
  }
  if(!solid)b.u=u;near.forEach((i,q)=>of.set(i,arr[q]));return b;
 }
 const wide=new Float32Array(WIDE**3),pass1=new Float32Array(SIDE*WIDE*WIDE),pass2=new Float32Array(SIDE*SIDE*WIDE);
 function brush(blocks,pick){
  let first=null,same=true;const vals=blocks.map(pick);for(const v of vals){if(typeof v!=='number'||first!==null&&v!==first){same=false;break}first=v}if(same)return first;
  for(let bk=0;bk<3;bk++)for(let bj=0;bj<3;bj++)for(let bi=0;bi<3;bi++){
   const v=vals[bi+3*bj+9*bk],from=b=>b===0?SIDE-REACH:0,to=b=>b===2?REACH:SIDE,at=b=>b===0?REACH-SIDE:b===1?REACH:REACH+SIDE;
   for(let z=from(bk);z<to(bk);z++)for(let y=from(bj);y<to(bj);y++)for(let x=from(bi);x<to(bi);x++)wide[x+at(bi)+WIDE*(y+at(bj)+WIDE*(z+at(bk)))]=typeof v==='number'?v:v[x+SIDE*(y+SIDE*z)];
  }
  for(let z=0;z<WIDE;z++)for(let y=0;y<WIDE;y++)for(let x=0,i=WIDE*(y+WIDE*z),o=SIDE*(y+WIDE*z);x<SIDE;x++,i++,o++)pass1[o]=K0*(wide[i]+wide[i+6])+K1*(wide[i+1]+wide[i+5])+K2*(wide[i+2]+wide[i+4])+K3*wide[i+3];
  for(let z=0;z<WIDE;z++)for(let y=0;y<SIDE;y++)for(let x=0,i=SIDE*(y+WIDE*z),o=SIDE*(y+SIDE*z);x<SIDE;x++,i++,o++)pass2[o]=K0*(pass1[i]+pass1[i+6*SIDE])+K1*(pass1[i+1*SIDE]+pass1[i+5*SIDE])+K2*(pass1[i+2*SIDE]+pass1[i+4*SIDE])+K3*pass1[i+3*SIDE];
  const out=new Float32Array(CELLS);
  for(let z=0;z<SIDE;z++)for(let y=0;y<SIDE;y++)for(let x=0,i=SIDE*(y+SIDE*z);x<SIDE;x++,i++)out[i]=K0*(pass2[i]+pass2[i+6*SIDE*SIDE])+K1*(pass2[i+1*SIDE*SIDE]+pass2[i+5*SIDE*SIDE])+K2*(pass2[i+2*SIDE*SIDE]+pass2[i+4*SIDE*SIDE])+K3*pass2[i+3*SIDE*SIDE];
  return out;
 }
 function soft(L,bi,bj,bk){
  const key=keyOf(bi,bj,bk);let b=L.soft.get(key);if(b)return b;
  const blocks=[];for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)blocks.push(full(L,bi+i,bj+j,bk+k));
  const of=new Map(),ids=new Set(blocks.flatMap(q=>[...q.of.keys()]));for(const i of ids)of.set(i,brush(blocks,q=>q.of.get(i)??0));
  L.soft.set(key,b={u:brush(blocks,q=>q.u),of});return b;
 }
 const wx=new Float64Array(3),wy=new Float64Array(3),wz=new Float64Array(3),spline=(t,w)=>{w[0]=.5*(.5-t)**2;w[1]=.75-t*t;w[2]=.5*(.5+t)**2};
 const cubes=[0,0,0],pages=new Array(8),from=new Uint8Array(27),cell=new Uint16Array(27),share=new Float64Array(27);let spread=false; // (the 27 places round a point)
 function place(L,x,y,z){
  spread=false;const h=L.h,i=Math.round(x/h),j=Math.round(y/h),k=Math.round(z/h);spline(x/h-i,wx);spline(y/h-j,wy);spline(z/h-k,wz);
  const a=Math.floor((i-1)/SIDE),b=Math.floor((j-1)/SIDE),c=Math.floor((k-1)/SIDE);cubes[0]=i-1-a*SIDE;cubes[1]=j-1-b*SIDE;cubes[2]=k-1-c*SIDE;
  for(let q=0;q<8;q++){const A=q&1,B=q>>1&1,C=q>>2;pages[q]=A&&cubes[0]+2<SIDE||B&&cubes[1]+2<SIDE||C&&cubes[2]+2<SIDE?null:soft(L,a+A,b+B,c+C)}
 }
 // how far it is to the soft surface of one piece (-1: of all together)
 const part=new Array(8);
 function read(L,which){
  let u=0,same=true,first=null;
  for(let q=0;q<8;q++){const page=pages[q];if(!page)continue;const v=part[q]=which<0?page.u:page.of.get(which)??0;if(typeof v!=='number'||first!==null&&v!==first)same=false;first=v}
  if(same)u=first;
  else{
   if(!spread){spread=true;let n=0;for(let c=0;c<3;c++){const Z=cubes[2]+c,C=Z>=SIDE?4:0;for(let b=0;b<3;b++){const Y=cubes[1]+b,B=C|(Y>=SIDE?2:0),k=wy[b]*wz[c],row=SIDE*((Y&7)+SIDE*(Z&7));for(let a=0;a<3;a++,n++){const X=cubes[0]+a;from[n]=X>=SIDE?B|1:B;cell[n]=(X&7)+row;share[n]=wx[a]*k}}}}
   for(let n=0;n<27;n++){const v=part[from[n]];u+=(typeof v==='number'?v:v[cell[n]])*share[n]}
  }
  return -SPREAD*L.h*clamp(quantile(u),-CAP,CAP);
 }

 // ---- the surface
 const G=new Float64Array(N),W=new Float64Array(N),norm=members.map(()=>new V()),seen=[],each=new Float64Array(N),grad=new V();
 // which pieces count at a point. Fills G, and norm, for those in `seen`
 const found={first:0,second:0,round:0};
 const far=(d,round)=>d+(ALONE*round+1)*1.1+.9*Math.max(0,d); // whoever is farther than this does not count
 function look(x,y,z){
  let d1=Infinity,d2=Infinity,first=-1,round=Infinity;seen.length=0;
  for(let i=0;i<N;i++){const m=members[i],o=W[i]=off(m,x,y,z);round=Math.min(round,m.edge+.5*o)}
  for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){ // those whose box it is in or near first: they rule most of the others out
   if((W[i]<round)===(pass===1)||W[i]>far(d1,round))continue;const g=G[i]=own(members[i],x,y,z,norm[i]);seen.push(i);
   if(g<d1){d2=d1;d1=g;first=i}else if(g<d2)d2=g;
  }
  found.first=first;found.second=d2;found.round=round;return first;
 }
 const reach=(d1,rho)=>1-smooth((found.second-d1-.8*Math.max(0,d1)-SHARED*rho)/((ALONE-SHARED)*rho)); // 1: the surface is shared, 0: it is the nearest piece's own
 let looks=0; // (counted for the checks)
 function sum(x,y,z){
  looks++;
  const first=look(x,y,z),d1=G[first],rho=found.round,air=Math.max(0,d1),share=reach(d1,rho);if(!(share>0))return d1;
  const s=.8*(rho+air);let all=0,alone=0;for(const i of seen){const w=Math.max(0,1-(G[i]-d1)/s);W[i]=w*w;all+=w*w;alone+=w*w*G[i]}alone/=all;
  const sd=ROUND*rho,close=d1>0?d1<2.8*sd:-d1<1.6*sd;let gap=alone;
  if(close){
   // the soft surface, and where it is as good as one piece's alone, that piece's true one
   const l=Math.max(0,Math.log2(rho*ROUND/SPREAD/H)),a=Math.floor(l),t=l-a;let soft=0;each.fill(0);
   for(let q=0;q<2;q++){const k=q?t:1-t;if(k<1e-6)continue;const L=level(a+q);place(L,x,y,z);soft+=k*read(L,-1);for(const i of seen)if(W[i]>0)each[i]+=k*read(L,i)}
   let true_=soft;for(const i of seen)if(W[i]>0)true_+=W[i]/all*(G[i]-each[i])*(1-smooth(Math.abs(soft-each[i])/(members[i].give*sd)));
   // Well off the soft surface nobody needs it exactly, and it is not exact there: the pieces themselves tell better how far it is. But what
   // is deep in them all, or well out of them all, stays so (between two flush faces each piece by itself ends, and the planet does not)
   const k=smooth((Math.abs(soft)-.3*sd)/(1.5*sd));gap=true_+((soft<0?Math.min(alone,soft):alone)-true_)*k;
  }
  return d1+(gap-d1)*share;
 }
 const last={x:NaN,y:NaN,z:NaN,gap:0,r:1,n:new V()};
 function at(v,n=null){
  const {x,y,z}=v;if(x===last.x&&y===last.y&&z===last.z){n?.copy(last.n);return last.gap}
  let gap=sum(x,y,z);const first=found.first,rho=found.round,shared=reach(G[first],rho)>0;grad.copy(norm[first]);
  if(shared){
   const e=.03*rho,a=sum(x+e,y-e,z-e),b=sum(x-e,y-e,z+e),c=sum(x-e,y+e,z-e),d=sum(x+e,y+e,z+e),X=(a-b-c+d)/(4*e),Y=(c-a-b+d)/(4*e),Z=(b-a-c+d)/(4*e),l=Math.hypot(X,Y,Z);
   if(l>.05){grad.set(X/l,Y/l,Z/l);gap/=clamp(l,.5,1.25)}
  }
  last.x=x;last.y=y;last.z=z;last.gap=gap;last.r=rho;last.n.copy(grad);n?.copy(grad);return gap;
 }
 const up=new V(),met={owner:-1,round:0};
 return {
  kind:'joined',size:[hi.x-lo.x,hi.y,hi.z-lo.z],low:lo.y,at:[(lo.x+hi.x)/2,(lo.z+hi.z)/2],r:least,members,
  core(v,out=new V()){const g=at(v,up),r=Math.max(.3,last.r);return out.copy(v).addScaledVector(up,-Math.max(.02,g+r))},
  rad(v){at(v);return Math.max(.3,last.r)},
  gap:at,round(v){look(v.x,v.y,v.z);return found.round},met, // met: whose surface was nearest at the last near(), and how round it is there
  // drawn: v is a corner of a piece's model, which may lie a little off the surface. The spot on the surface itself is what counts
  near(v,drawn=false){let f=look(v.x,v.y,v.z);if(drawn&&Math.abs(G[f])>.004){const d=G[f],n=norm[f];f=look(v.x-n.x*d,v.y-n.y*d,v.z-n.z*d)}met.owner=f;met.round=found.round;const d=G[f];let other=found.second;if(seen.length<N)for(let i=0;i<N;i++)if(W[i]<other&&!seen.includes(i))other=Math.max(W[i],far(d,found.round)); /* (those not looked at closely are at least so far off) */const g=Math.min(1e3,other)-d-.8*Math.max(0,d)-ALONE*found.round;return members[f].bare?Math.min(g,-.05):g} /* (a hill that has settled: see below) */,
  sum:v=>sum(v.x,v.y,v.z),
  gaps(v,out=[]){for(let i=0;i<N;i++)out[i]=own(members[i],v.x,v.y,v.z,n1);return out},
  plain:(i,v)=>plain(members[i],v.x,v.y,v.z,n1),owner(v){return look(v.x,v.y,v.z)},
  into:(i,v,out)=>out.copy(into(members[i],v.x,v.y,v.z)),
  get looks(){return looks},
  get kept(){return levels.reduce((n,L)=>n+(L?L.soft.size:0),0)}
 };
}

// A hill or a slope ends in a thin foot. By itself, as a planet, it is swollen so that there is an edge to walk round. With its whole foot on
// another piece it has no such edge: there it is an ordinary hill, that runs out into the ground. A hill with its foot in the air stays swollen
export function settled(list) {
  if (!list.some((m) => m.shape.kind === 'hill' || m.shape.kind === 'slope')) return list; const J = joinedShape(list), v = new V();
  return list.map((m, i) => { if (m.shape.kind !== 'hill' && m.shape.kind !== 'slope') return m; const [w, , d] = m.box.size, [x, z] = m.box.at, c = Math.cos(m.turn), s = Math.sin(m.turn); let on = true;
    for (let k = 0; on && k < 24; k++) { const a = k / 24 * Math.PI * 2, r = m.shape.kind === 'hill' ? 1 : 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), X = x + Math.cos(a) * r * w / 2, Z = z + Math.sin(a) * r * d / 2; v.set(m.pos[0] + X * c + Z * s, m.pos[1] - 0.02, m.pos[2] - X * s + Z * c); on = list.some((_, o) => o !== i && J.plain(o, v) < 0.03); }
    return on ? { ...m, shape: m.sharp, whole: m.shape, bare: true } : m.shape.kind === 'hill' ? { ...m, sharp: m.shape } : m; });
}
