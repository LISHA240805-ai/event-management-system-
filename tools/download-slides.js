const https = require('https');
const fs = require('fs');
const path = require('path');

const images = [
  { url: 'https://picsum.photos/id/1011/1200/600', file: 'public/assets/img/slide2.jpg' },
  { url: 'https://picsum.photos/id/1027/1200/600', file: 'public/assets/img/slide3.jpg' },
  { url: 'https://picsum.photos/id/1031/1200/600', file: 'public/assets/img/slide4.jpg' }
];

async function download(img) {
  return new Promise((resolve, reject) => {
    const dest = path.resolve(img.file);
    const dir = path.dirname(dest);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const file = fs.createWriteStream(dest);
    https.get(img.url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        // handle redirect
        https.get(res.headers.location, (r2) => {
          r2.pipe(file);
          file.on('finish', () => { file.close(resolve); });
        }).on('error', (err) => { fs.unlink(dest, ()=>{}); reject(err); });
        return;
      }
      res.pipe(file);
      file.on('finish', () => { file.close(resolve); });
    }).on('error', (err) => { fs.unlink(dest, ()=>{}); reject(err); });
  });
}

(async () => {
  for (const img of images) {
    try {
      await download(img);
      console.log('Downloaded', img.file);
    } catch (err) {
      console.error('Failed', img.file, err.message || err);
    }
  }
  // Print existence
  ['public/assets/img/slide1.jpg','public/assets/img/slide2.jpg','public/assets/img/slide3.jpg','public/assets/img/slide4.jpg']
    .forEach(p => console.log(p, 'exists:', fs.existsSync(path.resolve(p))));
})();
