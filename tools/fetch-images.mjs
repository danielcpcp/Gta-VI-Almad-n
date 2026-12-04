// Descarga, UNA VEZ, imágenes de Wikimedia Commons (licencias libres) para las fichas del juego.
// Resultado: assets/img/<clave>.jpg + assets/img/credits.json (autor y licencia). El juego solo usa archivos estáticos.
import fs from 'node:fs';
const UA='AlmadenGame/1.0 (educational open-source game; GitHub Actions)';
const Q={
  toros:'Plaza de toros de Almadén',
  hospital:'Real Hospital de Mineros de San Rafael Almadén',
  castillo:'Castillo de Retamar Almadén',
  museo:'Museo del Mercurio Almadén',
  pozo:'Parque Minero Almadén pozo San Teodoro',
  hornos:'Hornos de Bustamante aludeles Almadén',
  socavon:'Mina de Almadén galería visita',
  mineros:'Monumento al minero Almadén',
  eimia:'Escuela de Ingeniería Minera Almadén',
  cinabrio:'Cinnabar mineral specimen',
  frascos:'Mercury flask azogue Almadén',
  minero:'Minero Almadén lámpara casco herramientas'
};
const strip=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
async function api(params){const u='https://commons.wikimedia.org/w/api.php?format=json&origin=*&'+new URLSearchParams(params);const r=await fetch(u,{headers:{'User-Agent':UA}});if(!r.ok)throw new Error(r.status);return r.json()}
fs.mkdirSync('assets/img',{recursive:true});
let credits={};try{credits=JSON.parse(fs.readFileSync('assets/img/credits.json','utf8'))}catch{}
for(const [key,q] of Object.entries(Q)){
  if(fs.existsSync(`assets/img/${key}.jpg`)&&credits[key])continue;   // ya descargada: no se vuelve a consultar
  try{
    const s=await api({action:'query',list:'search',srnamespace:6,srsearch:q,srlimit:12});
    const titles=(s.query?.search||[]).map(x=>x.title);let done=false;
    for(const t of titles){
      const d=await api({action:'query',titles:t,prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:900});
      const pg=Object.values(d.query.pages)[0],ii=pg.imageinfo?.[0];if(!ii||!/jpe?g/.test(ii.mime))continue;
      const md=ii.extmetadata||{},lic=strip(md.LicenseShortName?.value);
      if(!/^(CC BY|CC BY-SA|CC0|Public domain|PD)/i.test(lic)||/NC|ND/i.test(lic))continue;
      const img=await fetch(ii.thumburl||ii.url,{headers:{'User-Agent':UA}});if(!img.ok)continue;
      fs.writeFileSync(`assets/img/${key}.jpg`,Buffer.from(await img.arrayBuffer()));
      credits[key]={title:t.replace(/^File:/,'').replace(/\.[a-z]+$/i,''),author:strip(md.Artist?.value)||'Wikimedia Commons',license:lic,url:ii.descriptionurl};
      console.log('OK',key,'←',t,lic);done=true;break;
    }
    if(!done)console.log('SIN RESULTADO',key);
  }catch(e){console.log('ERROR',key,e.message)}
  await new Promise(r=>setTimeout(r,1500));
}
fs.writeFileSync('assets/img/credits.json',JSON.stringify(credits,null,1));
