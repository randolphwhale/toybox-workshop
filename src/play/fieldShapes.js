// The shapes a pull can have when it is a piece of its own (parts/gravityShape.js). A field pulls toward the nearest point of its
// shape, just as a piece made into a planet does (planetShapes.js). Turned outward it pulls away from the middle instead, so that
// Lad walks on the inside of whatever is built round it. A flat field is a box with one straight pull all through it.
import {Vector3 as V} from 'three';
import {planetShape} from './planetShapes.js';
import {joinedShape,settled} from './joinedShape.js';
import {BENDS,PIPE_PROPS} from './bends.js';
import {GROUNDS,GROUND_PROPS} from './groundShapes.js';

export const FIELD_SHAPES=[['ball','Follow the piece'],['flat','Flat'],['sphere','Ball'],['block','Block'],['log','Log'],['donut','Ring'],['cone','Cone'],['disc','Disc or pillar'],['acorn','Acorn'],
 ['arch','Arch'],['tunnel','Tunnel'],['halfpipe','Half-pipe'],['loop','Loop'],['pipe','Pipe'],['slope','Slope'],['hill','Hill'],['ring','Ring'],['drawn','Drawn Land'],['joined','Joined planet']];
// ('ball' was once the usual shape, and is written in every field placed before: see followField.js)
export const canTurnOutward=kind=>kind!=='flat'&&kind!=='joined'&&!BENDS.includes(kind)&&!GROUNDS.includes(kind); // a bent strip already pulls on both its sides
// Names a Flat field can pull toward, in the piece's own directions: they turn when the piece turns
export const FLAT_WAYS={down:[0,-1,0],up:[0,1,0],left:[-1,0,0],right:[1,0,0],front:[0,0,1],back:[0,0,-1]};
const LAP=4; // the ball that stands in for a surface whose own curve is not known here

// One wall of a hollow: how far v is from it and which way leads away from it
const flat=(gap,x,y,z)=>({gap,up:[x,y,z]});
function wallsOf(kind,[w,h,d],open){
 const R=Math.min(w,d)/2,round=v=>{const q=Math.hypot(v.x,v.z)||1e-9;return {q,x:v.x/q,z:v.z/q}};
 if(kind==='block')return v=>[flat(v.y,0,1,0),flat(h-v.y,0,-1,0),flat(v.x+w/2,1,0,0),flat(w/2-v.x,-1,0,0),...(open?[]:[flat(v.z+d/2,0,0,1),flat(d/2-v.z,0,0,-1)])];
 if(kind==='disc')return v=>{const {q,x,z}=round(v);return [flat(v.y,0,1,0),flat(h-v.y,0,-1,0),flat(R-q,-x,0,-z)]};
 if(kind==='cone'){
  const l=Math.hypot(R,h),nq=h/l,ny=R/l;
  return v=>{const {q,x,z}=round(v);return [flat(v.y,0,1,0),flat((h-v.y)*ny-q*nq,-x*nq,-ny,-z*nq)]};
 }
 // The inside of a pipe: only its round wall pulls, and its ends are open
 return v=>{const y=v.y-w/2,q=Math.hypot(v.x,y)||1e-9;return [flat(w/2-q,-v.x/q,-y/q,0)]};
}

// Inside a hollow, the nearest wall is the floor. Between two walls their pulls blend, so that the world turns over smoothly.
function hollow(kind,size,open){
 let sense,past=()=>0;
 if(kind==='ball'||kind==='donut'||kind==='acorn'){
  const S=planetShape(kind,size),c=new V();
  sense=v=>{S.core(v,c);const up=c.clone().sub(v),l=up.length();return {up:l>1e-3?up.divideScalar(l):null,gap:S.rad(v,c)-l}};
 }else{
  const walls=wallsOf(kind,size,open);
  sense=(v,was)=>{
   // The wall he stands on keeps him: another one counts as half a metre further off, until he leaves the ground toward it. On the
   // ground the pull is then exactly that wall's, right into the corners. In the air every wall within twice the distance has a share.
   const all=walls(v).map(({gap,up:[x,y,z]})=>{const n=new V(x,y,z),on=was?was.dot(n):1;return {gap,n,on,far:Math.max(0,gap)+.5*(1-Math.max(0,on))}});
   const near=Math.min(...all.map(a=>a.far)),band=Math.max(.05,near),up=new V();let sum=0,gap=0,out=-9;
   for(const a of all){
    const k=Math.max(0,1-(a.far-near)/band)**2;up.addScaledVector(a.n,k);gap+=a.gap*k;sum+=k;
    out=Math.max(out,-a.gap-(a.on>.3?.6:.1)); // beyond a wall that is not underfoot he is outside
   }
   return {up:up.length()/sum>.02?up.normalize():null,gap:gap/sum,out};
  };
  if(kind==='log'||open)past=v=>Math.abs(v.z)-size[2]/2; // beyond the open ends
 }
 return {kind,size,r:LAP,hollow:true,open:!!open,sense:(v,was)=>{const s=sense(v,was);return {...s,past:Math.max(s.out??-s.gap-.6,past(v))}}};
}
function level(size,way){
 const down=FLAT_WAYS[way]||FLAT_WAYS.down,up=new V(...down).negate(),[w,h,d]=size;
 const half=Math.abs(down[0])*w/2+Math.abs(down[1])*h/2+Math.abs(down[2])*d/2;
 return {kind:'flat',size,r:LAP,flat:true,sense(v){
  const x=v.x,y=v.y-h/2,z=v.z;
  return {up:up.clone(),gap:x*up.x+y*up.y+z*up.z+half,past:Math.max(Math.abs(x)-w/2,Math.abs(y)-h/2,Math.abs(z)-d/2)-.1};
 }};
}

// The pull of a planet that was several pieces joined (play/uncouple.js). pieces: [{set: its shape and the settings of that, size, pos, turn}], in
// metres from the bottom middle, for a field of the size `span`
function joinedField({pieces,span},size){
 if(!Array.isArray(pieces)||!pieces.length||!span)return planetShape('ball',size);
 const k=size.map((v,i)=>v/(span[i]||1)),list=pieces.map(({set,size:s,pos,turn})=>{
  const c=Math.cos(turn)**2,own=[s[0]*(k[0]*c+k[2]*(1-c)),s[1]*k[1],s[2]*(k[2]*c+k[0]*(1-c))],kind=set.shape==='sphere'?'ball':set.shape,how={thick:+set.thickness||0,set};
  const shape=planetShape(kind,own,{edge:+set.edge||0,...how})||planetShape('ball',own),sharp=planetShape(kind,own,{...how,planet:kind==='drawn'?'sharp':false})||shape;
  return {shape,sharp,box:{size:shape.size,at:shape.at||[0,0]},pos:pos.map((v,i)=>v*k[i]),turn};
 });
 const J=joinedShape(settled(list));return Object.assign(J,{size});
}
const made=new WeakMap();
// The pull of a Gravity Shape piece. size is its real size in metres
export function fieldShape(part,size){
 const p=part.props||{},kind=!p.shape||p.shape==='follow'||p.shape==='sphere'?'ball':p.shape,key=[kind,p.outward?1:0,p.open?1:0,p.toward,p.edge,p.thickness,p.holds,...[...PIPE_PROPS,...GROUND_PROPS].map(k=>p[k]),kind==='joined'?JSON.stringify([p.pieces,p.span]):'',...size].join();
 let m=made.get(part);
 if(m?.key!==key)made.set(part,m={key,shape:kind==='flat'?level(size,p.toward):kind==='joined'?joinedField(p,size):p.outward&&canTurnOutward(kind)?hollow(kind,size,kind==='block'&&!!p.open):planetShape(kind,size,{edge:+p.edge||0,thick:+p.thickness||0,set:p,planet:kind==='loop'&&p.holds==='inside'?'ride':true})||planetShape('ball',size)});
 return m.shape;
}
// A flat or hollow field at a point: the ball that would pull just so there, how far the ground is, and how far past its edge.
// was: which way was up for him until now, in the piece's own directions
export function sensed(shape,v,was){
 const {up,gap,past}=shape.sense(v,was),n=up||new V(0,1,0),d=Math.max(0,gap);
 return {center:v.clone().addScaledVector(n,-(d+LAP)),r:LAP,past,lost:!up};
}
