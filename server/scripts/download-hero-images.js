'use strict';

const https = require('https');
const fs = require('fs');
const path = require('path');

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
const heroUrls = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1920',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920',
  'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=1920',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1920',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1920',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1920',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1920',
  'https://images.unsplash.com/photo-1600047509358-9dc75507daeb?w=1920',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1920',
  'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920',
  'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1920',
  'https://images.unsplash.com/photo-1600047509782-20d39509f26d?w=1920',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1920',
];

function download(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, { headers: { 'User-Agent': 'WinDooR/1.0' } }, (res) => {
      if (res.statusCode === 302 || res.statusCode === 301) {
        file.close();
        fs.unlinkSync(filepath);
        return download(res.headers.location, filepath).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => { fs.unlink(filepath, () => {}); reject(err); });
  });
}

async function main() {
  fs.mkdirSync(uploadsDir, { recursive: true });
  for (let i = 0; i < heroUrls.length; i++) {
    const name = `hero-${String(i + 1).padStart(2, '0')}.jpg`;
    const filepath = path.join(uploadsDir, name);
    process.stdout.write(`Downloading ${name}... `);
    try {
      await download(heroUrls[i], filepath);
      console.log('OK');
    } catch (e) {
      console.log('Failed:', e.message);
    }
  }
  console.log('Done.');
}

main();
