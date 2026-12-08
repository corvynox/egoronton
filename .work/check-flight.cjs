const fs=require('fs'),vm=require('vm'),assert=require('assert');
function boot(reduced=false){
 const nodes={},events={},media={matches:reduced,addEventListener(n,fn){this.change=fn;}};let queue=new Map(),seq=0;
 const node=id=>nodes[id]??=( {attrs:{},dataset:{},style:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=String(v)},addEventListener(n,fn){this[n]=fn},getBoundingClientRect(){return {left:0,width:500}}});
 const doc={getElementById:node,hidden:false,addEventListener(n,fn){events[n]=fn}};
 const ctx={document:doc,window:{},matchMedia:()=>media,requestAnimationFrame:fn=>{queue.set(++seq,fn);return seq},cancelAnimationFrame:id=>queue.delete(id),Math};
 vm.runInNewContext(fs.readFileSync('links/flight.js','utf8'),ctx);
 return {nodes,events,media,doc,step(now){const callbacks=[...queue.values()];queue.clear();callbacks.forEach(f=>f(now));},queued:()=>queue.size};
}
const run=boot(),frames=[],variants=new Set();let last=null,maxJump=0;
for(let i=0;i<60*38;i++){
 run.step(i*1000/60);
 const attrs=run.nodes.craft.attrs,nums=attrs.transform.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number);
 assert(nums.every(Number.isFinite));assert(!/NaN|Infinity/.test(JSON.stringify(run.nodes)));
 const pos=nums.slice(0,2);if(last)maxJump=Math.max(maxJump,Math.hypot(pos[0]-last[0],pos[1]-last[1]));last=pos;
 variants.add(run.nodes.scene.dataset.reaction);
 if(i%120===0)frames.push({at:i/60,attrs:Object.fromEntries(Object.entries(run.nodes).map(([k,n])=>[k,{...n.attrs}]))});
}
assert.equal(variants.size,3);assert(maxJump<18,'plane jumped '+maxJump);
run.nodes.motion.click();assert.equal(run.queued(),0);
run.nodes.motion.click();assert.equal(run.queued(),1);
run.doc.hidden=true;run.events.visibilitychange();assert.equal(run.queued(),0);
run.doc.hidden=false;run.events.visibilitychange();assert.equal(run.queued(),1);
const reduced=boot(true);assert.equal(reduced.queued(),0);reduced.nodes.scene.click();assert.equal(reduced.queued(),1);
for(let i=0;i<800;i++)reduced.step(i*1000/60);assert.equal(reduced.queued(),0);
fs.writeFileSync('.work/flight-frames.json',JSON.stringify(frames));
console.log(JSON.stringify({pass:true,variations:[...variants],maxFrameDisplacement:maxJump.toFixed(2),checks:['finite transforms','motion continuity','pause/resume','hidden tab','reduced-motion single play']}));
