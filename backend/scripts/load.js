const { performance } = require('node:perf_hooks');

const base = process.argv[2] === '--azure'
  ? 'https://app-sangabriel-dev-c5fybrcwb7ebhwgb.chilecentral-01.azurewebsites.net'
  : 'http://127.0.0.1:5502';

async function main() {
  const times = [];
  let errors = 0;
  const begin = performance.now();
  await Promise.all(Array.from({length:4},async () => {
    for (let i = 0; i < 15; i++) {
      const start = performance.now();
      try {
        const response = await fetch(base+'/api/health', {signal:AbortSignal.timeout(5000)});
        if (!response.ok) errors++;
        await response.text();
      } catch {
        errors++;
      } finally {
        times.push(performance.now()-start);
      }
    }
  }));
  times.sort((a,b) => a-b);
  const average = times.reduce((sum,time) => sum+time,0)/times.length;
  console.log(JSON.stringify({
    requests:times.length, concurrent:4, errors, meanMs:Number(average.toFixed(1)),
    p95Ms:Number(times[Math.ceil(times.length*.95)-1].toFixed(1)),
    rps:Number((times.length/((performance.now()-begin)/1000)).toFixed(1))
  }));
  if (errors) process.exitCode = 1;
}

main();
