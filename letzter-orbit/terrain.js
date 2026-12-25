'use strict';
// Each cross section gives x, far and near edges of the ground, in scene units.
// Blocks are the footprints of solid props. The picture above each footprint
// can occlude the suit, while the path behind it remains traversable.
const terrain={
 // Top and bottom edges follow the deck, including the lip of the cargo door.
 bridge:{edges:[[16,157,175],[46,155,167],[63,147,154],[80,145,152],[145,136,143],[242,123,130],[326,112,118],[377,105,110],[401,101,106],[429,99,104]]},
 canyon:{edges:[[18,160,176],[82,160,186],[180,158,192],[250,157,191],[339,160,189],[415,158,184],[460,159,177]]},
 hangar:{edges:[[18,154,182],[95,150,193],[170,145,192],[290,144,191],[378,148,192],[458,150,183]]},
 land:{edges:[[20,164,179],[72,160,192],[112,161,192],[130,164,193],[163,160,190],[199,158,192],[231,160,192],[292,159,192],[329,157,191],[378,158,186],[426,152,188],[459,145,176]],block:[244,169,298,180]},
 pod:{edges:[[42,171,186],[100,164,188],[150,161,190],[271,159,188],[334,162,190],[381,166,188],[429,170,183]]},
 ridge:{edges:[[22,170,181],[70,166,189],[124,164,187],[161,165,191],[232,165,192],[300,164,192],[343,163,187],[378,158,181],[409,146,170],[439,139,166],[458,142,163]],block:[157,173,196,182]}
};
for(const key of ['lock','hall','med','engine','pit'])terrain[key]={edges:[[20,155,183],[100,159,192],[375,159,192],[460,155,183]]};
function boundsAt(room,x){
 const {edges}=terrain[room];
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i];
  if(x<=b[0]){
   const f=(x-a[0])/(b[0]-a[0]);
   return [1,2].map(j=>a[j]+(b[j]-a[j])*f)
  }
 }
 return edges.at(-1).slice(1)
}
function onGround(room,x,y){
 const {edges,block}=terrain[room];
 x=Math.max(edges[0][0],Math.min(x,edges.at(-1)[0]));
 const [top,bottom]=boundsAt(room,x);
 y=Math.max(top,Math.min(y,bottom));
 if(block){
  const [l,t,r,b]=block;
  if(x>l&&x<r&&y>t&&y<b)y=y<(t+b)/2?t:b
 }
 return {x,y}
}
function clearPath(room,a,b){
 const {block,edges}=terrain[room];
 // A line inside both boundary points of a trapezoid stays inside it.
 for(const [x,top,bottom] of edges){
  if(x<=Math.min(a.x,b.x)||x>=Math.max(a.x,b.x))continue;
  const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
  if(y<top-1e-6||y>bottom+1e-6)return false
 }
 if(!block)return true;
 const [l,t,r,d]=block;
 let start=0,end=1;
 for(const [p,q,low,high] of [[a.x,b.x,l,r],[a.y,b.y,t,d]]){
  if(p===q){if(p<=low||p>=high)return true;continue}
  const i=(low-p)/(q-p),j=(high-p)/(q-p);
  start=Math.max(start,Math.min(i,j));end=Math.min(end,Math.max(i,j))
 }
 return end-start<1e-6
}
function route(room,from,x,y){
 const finish=onGround(room,x,y);
 if(clearPath(room,from,finish))return [finish];
 const {edges,block}=terrain[room];
 const nodes=[from,finish,...edges.flatMap(([x,y,z])=>[{x,y},{x,y:z}])];
 if(block){
  const [l,t,r,b]=block;
  nodes.push({x:l,y:t},{x:l,y:b},{x:r,y:t},{x:r,y:b})
 }
 // Shortest path on the visibility graph of the ground and obstacle corners.
 const costs=nodes.map(()=>Infinity),prev=[],open=new Set(nodes.keys());
 costs[0]=0;
 while(open.size){
  let i=-1;
  for(const k of open)if(i<0||costs[k]<costs[i])i=k;
  if(!Number.isFinite(costs[i]))throw Error('Disconnected terrain: '+room);
  if(i===1)break;
  open.delete(i);
  for(const j of open){
   const a=nodes[i],b=nodes[j];
   const dist=costs[i]+Math.hypot(a.x-b.x,a.y-b.y);
   if(dist<costs[j]&&clearPath(room,a,b)){prev[j]=i;costs[j]=dist}
  }
 }
 const path=[];
 for(let i=1;i;i=prev[i])path.unshift(nodes[i]);
 return path
}
