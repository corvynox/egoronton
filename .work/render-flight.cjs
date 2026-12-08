const fs=require('fs');const {Resvg}=require('./flight-render/node_modules/@resvg/resvg-js');
let page=fs.readFileSync('links/index.html','utf8'),svg=page.match(/<svg id="stage"[\s\S]*?<\/svg>/)[0];
svg=svg.replaceAll('href="egor.webp"','href="data:image/png;base64,'+fs.readFileSync('.work/egor-render.png').toString('base64')+'"');
const frames=JSON.parse(fs.readFileSync('.work/flight-frames.json','utf8'));
let tiles=[];
for(const sec of [0,2,4,7,18,20,31,33]){
 const f=frames.reduce((a,b)=>Math.abs(b.at-sec)<Math.abs(a.at-sec)?b:a);let s=svg;
 for(const [id,attrs] of Object.entries(f.attrs))for(const [key,value] of Object.entries(attrs)){
  const re=new RegExp('<[^>]+id="'+id+'"[^>]*>');
  s=s.replace(re,tag=>{const ar=new RegExp(' '+key+'="[^"]*"');return ar.test(tag)?tag.replace(ar,' '+key+'="'+value+'"'):tag.replace(/\/? >$/,'>') .replace(/(\/?>)$/,' '+key+'="'+value+'"$1');});
 }
 const data=new Resvg(s,{background:'#03afd5',fitTo:{mode:'width',value:470}}).render().asPng();
 fs.writeFileSync('.work/flight-frame-'+sec+'.png',data);
 tiles.push('<image x="'+((tiles.length%4)*470)+'" y="'+(Math.floor(tiles.length/4)*420)+'" width="470" height="420" href="data:image/png;base64,'+data.toString('base64')+'"/>');
}
fs.writeFileSync('.work/flight-contact.png',new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="1880" height="840">'+tiles.join('')+'</svg>').render().asPng());
