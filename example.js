import { getLocationByIP } from './index.js';

async function main() {
  const ip = process.argv[2] || '8.8.8.8';
  const result = await getLocationByIP(ip);
  console.log(JSON.stringify(result));
}

main();
