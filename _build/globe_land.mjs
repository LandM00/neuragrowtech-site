import fs from 'fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const land = feature(topo, topo.objects.land);
const step = +process.argv[2] || 1.5, out = [];
for (let lat = -58; lat <= 82; lat += step) {
  const dl = step / Math.cos(lat * Math.PI / 180);
  for (let lon = -180; lon < 180; lon += dl) if (geoContains(land, [lon, lat])) out.push(Math.round(lon * 10), Math.round(lat * 10));
}
fs.writeFileSync(process.argv[3], JSON.stringify(out));
console.log(out.length / 2, 'punti', fs.statSync(process.argv[3]).size, 'byte');
