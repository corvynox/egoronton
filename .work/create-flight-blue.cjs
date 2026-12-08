const fs=require('fs'),{Resvg}=require('./flight-render/node_modules/@resvg/resvg-js'),sharp=require('./flight-render/node_modules/sharp');
(async()=>{
const data=fs.readFileSync('.work/flight-frame-4.png').toString('base64');
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#03afd5"/><image x="55" y="18" width="42" height="42" href="data:image/png;base64,'+fs.readFileSync('links/egor-mark.png').toString('base64')+'"/><path d="M55 85H1145" stroke="#078ead"/><text x="107" y="50" fill="#091b20" font-family="Arial" font-weight="bold" font-size="23" letter-spacing="-1">EGORVERSE</text><text x="55" y="370" fill="#091b20" font-family="Arial" font-weight="900" font-size="166" letter-spacing="-12">EGOR</text><image href="data:image/png;base64,'+data+'" x="610" y="104" width="550" height="492"/></svg>';
fs.writeFileSync('.work/flight-social.svg',svg);
await sharp(new Resvg(svg).render().asPng()).jpeg({quality:92}).toFile('links/flight-social-blue.jpg');
let html=fs.readFileSync('links/index.html','utf8').replaceAll('https://www.egorverse.xyz/links/paper-flight.jpg','https://www.egorverse.xyz/links/flight-social.jpg').replace('EGOR waves at a folded paper plane on its return flight.','EGOR follows his paper plane through the air.');fs.writeFileSync('links/index.html',html);
})();
