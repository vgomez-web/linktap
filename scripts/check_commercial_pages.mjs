import fs from 'node:fs';
const paths = ['index.html','perfil-digital/index.html','solicitud/index.html','resenas-google/index.html','tarjetas-nfc/index.html','personalizador/index.html'];
for (const path of paths) {
  const html = fs.readFileSync(path, 'utf8');
  let count = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/i.test(match[1])) continue;
    if (/application\/ld\+json/i.test(match[1])) JSON.parse(match[2]);
    else if (!/\btype\s*=/.test(match[1])) new Function(match[2]);
    count++;
  }
  console.log(path + ' — ' + count + ' script blocks parsed');
}
