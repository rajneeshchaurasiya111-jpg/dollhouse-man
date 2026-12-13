// usage: node scripts/plan.mjs <videoId> <chunks>   -> prints JSON {total, matrix:[{chunk,start,end}]} and writes GITHUB_OUTPUT
import fs from 'fs';
const [video, chunksArg] = process.argv.slice(2);
const src = fs.readFileSync(`src/videos/${video}/timeline.ts`, 'utf8');
const m = src.match(/VOICE_END\s*=\s*([\d.]+)/); if (!m) throw new Error('VOICE_END not found in timeline.ts');
const total = Math.ceil(parseFloat(m[1]) * 30), chunks = Math.max(1, parseInt(chunksArg || '14', 10)), per = Math.ceil(total / chunks);
const matrix = [];
for (let i = 0; i < chunks; i++) { const start = i * per, end = Math.min(total - 1, start + per - 1); if (start <= end) matrix.push({chunk: i, start, end}); }
const out = {total, matrix};
console.log(JSON.stringify(out));
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `total=${total}\nmatrix=${JSON.stringify(matrix)}\ncount=${matrix.length}\n`);
