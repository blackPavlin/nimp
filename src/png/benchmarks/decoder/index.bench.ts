import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { Bench } from 'tinybench';
import { PngDecoder } from '../../decoder.js';

const fixturesDir = join(import.meta.dirname, '..', '..', '..', '..', 'tests', 'fixtures');
const categories = ['basic-formats', 'interlacing'];
const bench = new Bench({
	name: 'PNG decoder comparison',
	time: 500,
	warmup: true,
	throws: true,
});

for (const category of categories) {
	const files = readdirSync(join(fixturesDir, category))
		.filter((file) => file.endsWith('.png'))
		.sort();

	for (const file of files) {
		const data = readFileSync(join(fixturesDir, category, file));
		const name = `${category}/${file}`;

		bench
			.add(`nimp: ${name}`, () => new PngDecoder(data))
			.add(`pngjs: ${name}`, () => PNG.sync.read(data));
	}
}

console.log(`${process.version} (${process.platform}, ${process.arch})`);
await bench.run();
console.table(bench.table());
