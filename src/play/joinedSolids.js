// What is solid of a piece that is joined into one planet with others (terrain/planetJoins.js), for whoever the planet does not pull,
// and for the camera: upright heights, like those of a single planet (parts/planetOptions.js), but read from the joined shape.
// So there is no groove between two of them, and the filled corners are solid too.
import {Vector3 as V} from 'three';
import {surface} from '../collision/shapes.js';
import {onSkin,throughShape} from './planetShapes.js';

// Those that have one top and one underside over every spot. A pipe or a ring keeps its own colliders, which are made of several
const PLAIN=new Set(['block','ball','disc','slope','hill','drawn']);

// Every piece of the planet is asked about the same lines, one after another and several times in a frame: each is followed once
const LINES=128;
function linesOf(J){
 if(J.lines)return J.lines;const through=throughShape(J),kept=new Map(),r=v=>Math.round(v*1e6);
 return J.lines=(px,py,pz,vx,vy,vz,out)=>{
  const key=r(px)+','+r(py)+','+r(pz)+','+r(vx)+','+r(vy)+','+r(vz);let a=kept.get(key);
  if(!a){if(kept.size>=LINES)kept.clear();const n=through(px,py,pz,vx,vy,vz,out);kept.set(key,a=out.slice(0,n*2))}else for(let i=0;i<a.length;i++)out[i]=a[i];
  return a.length/2;
 };
}

// The collider of member i, in the piece's own units. null: it keeps those it has
export function joinedSolid(J,i,scale,flags={}){
 const m=J.members[i];if(!PLAIN.has(m.shape.kind))return null;
 const [w,h,d]=m.box.size,[ax,az]=m.box.at,pad=.7*m.edge,W=w+2*pad,H=h+2*pad,D=d+2*pad,step=Math.max(.12,.35*m.edge),p=new V(),cells=new Map(),meet=onSkin(J),through=linesOf(J);
 const out=(x,y,z)=>p.set(x*m.c+z*m.s+m.pos[0],y+m.pos[1],-x*m.s+z*m.c+m.pos[2]),gap=(x,y,z)=>J.sum(out(x,y,z));
 // [top, underside] over a spot, in metres of the piece. null: there is nothing
 function column(x,z){
  let at=0,best=Infinity;for(let k=0;k<7;k++){const y=-pad+H*(k+.5)/7,g=gap(x,y,z);if(g<best){best=g;at=y}}
  for(let s=H/14;best>=0&&s>.02;s/=2)for(const y of [at-s,at+s]){const g=gap(x,y,z);if(g<best){best=g;at=y}}
  if(best>=0)return null;
  const go=way=>{let y=at,last=at;for(let k=0;k<200;k++){const g=gap(x,y,z);if(g>=0){let a=last,b=y;for(let q=0;q<14;q++){const c=(a+b)/2;if(gap(x,c,z)<0)a=c;else b=c}return a}last=y;y+=way*Math.max(.05,-g*.8);if(y>h+pad||y<-pad)return gap(x,y=Math.max(-pad,Math.min(h+pad,y)),z)<0?y:go2(last,y)}return y};
  const go2=(a,b)=>{for(let q=0;q<14;q++){const c=(a+b)/2;if(gap(x,c,z)<0)a=c;else b=c}return a};
  return [go(1),go(-1)];
 }
 const corner=(a,b)=>{const k=a*65536+b;let c=cells.get(k);if(c===undefined)cells.set(k,c=column(ax+a*step,az+b*step));return c};
 const none=[-1e6,1e6],read=which=>(u,v)=>{
  const x=u*W/2,z=v*D/2,a=Math.floor(x/step),b=Math.floor(z/step),s=x/step-a,t=z/step-b,c=[corner(a,b),corner(a+1,b),corner(a,b+1),corner(a+1,b+1)];let y;
  const tall=c.every(Boolean)?Math.max(...c.map(q=>q[which]))-Math.min(...c.map(q=>q[which])):Infinity;
  if(tall<1.5*step){y=(c[0][which]*(1-s)+c[1][which]*s)*(1-t)+(c[2][which]*(1-s)+c[3][which]*s)*t}
  else if(c.some(Boolean)){const own=column(ax+x,az+z);if(!own)return none[which];y=own[which]}else return none[which];
  if(y>-pad+.01&&y<h+pad-.01){out(ax+x,0,az+z);const y2=meet(p.x,p.y,p.z,0,1,0,y,.15);if(Number.isFinite(y2))y=y2}
  return (y+pad)/H;
 };
 const [a,b,c]=scale,col=surface(W/a,H/b,D/c,read(0),[ax/a,-pad/b,az/c],flags,read(1)),q=new V(),r=new V();
 col.along=(ox,oy,oz,dx,dy,dz,list)=>{q.copy(out(ax+ox*W/2,-pad+oy*H,az+oz*D/2));r.set(dx*W/2*m.c+dz*D/2*m.s,dy*H,-dx*W/2*m.s+dz*D/2*m.c);return through(q.x,q.y,q.z,r.x,r.y,r.z,list)};
 // where a line goes in, between t0 and t1 along it (-1: it does not, or it starts inside), and n the way up there. Several pieces of
 // one planet are asked about the same line: how far it was seen to be clear is kept
 const u=new V();
 col.ray=(ox,oy,oz,dx,dy,dz,t0,t1,n)=>{
  q.copy(out(ax+ox*W/2,-pad+oy*H,az+oz*D/2));r.set(dx*W/2*m.c+dz*D/2*m.s,dy*H,-dx*W/2*m.s+dz*D/2*m.c);const len=r.length()||1,at=t=>J.sum(p.copy(q).addScaledVector(r,t));
  const L=J.line||={q:new V(1e9),r:new V(),a:0,b:-1,hit:false};if(L.q.distanceToSquared(q)+L.r.distanceToSquared(r)>1e-16){L.q.copy(q);L.r.copy(r);L.a=0;L.b=-1;L.hit=false}
  let t=Math.max(0,t0),last=t,found=-1;if(t>t1)return -1;const from=t;
  if(L.b>=L.a&&t>=L.a&&t<=L.b){if(L.hit||L.b>=t1){if(L.b>t1||!L.hit)return -1;found=L.b}else t=last=L.b}
  if(found<0){
   let g=at(t);if(g<=0){if(t0<0)return -1;found=t}
   else{for(let i=0;i<600;i++){if(g<.0015){found=t;break}last=t;t+=Math.max(.008,g*.7)/len;if(t>=t1)t=t1;g=at(t);if(g<0){let a=last,b=t;for(let k=0;k<12;k++){const c=(a+b)/2;if(at(c)<0)b=c;else a=c}found=b;break}if(t>=t1)break}
    L.a=from;L.b=found<0?t:found;L.hit=found>=0;if(found<0)return -1}
  }
  J.gap(p.copy(q).addScaledVector(r,found),u);n.x=u.x*m.c-u.z*m.s;n.y=u.y;n.z=u.x*m.s+u.z*m.c;return found;
 };
 col.gap=(x,y,z)=>J.gap(out(x,y,z))*.7-.05;return col;
}
