import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, type TestContext } from 'node:test';
import { PngDecoder } from '../../decoder.js';

const testdataDir = join(import.meta.dirname, '..', '..', '..', '..', 'tests', 'fixtures');

await describe('Corrupted files', async () => {
	await it('signature byte 1 MSBit reset to zero', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xs1n0g01.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('not a PNG file'));
	});

	await it('signature byte 2 is a "Q"', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xs2n0g01.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('not a PNG file'));
	});

	await it('signature byte 4 lowercase', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xs4n0g01.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('not a PNG file'));
	});

	await it('7th byte a space instead of control-Z', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xs7n0g01.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('not a PNG file'));
	});

	await it('added cr bytes', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xcrn0g04.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('not a PNG file'));
	});

	await it('added lf bytes', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xlfn0g04.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('not a PNG file'));
	});

	await it('incorrect IHDR checksum', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xhdn0g08.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid checksum'));
	});

	await it('color type 1', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xc1n0g08.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid color type'));
	});

	await it('color type 9', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xc9n2c08.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid color type'));
	});

	await it('bit-depth 0', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xd0n2c08.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid color type and bit depth'));
	});

	await it('bit-depth 3', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xd3n2c08.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid color type and bit depth'));
	});

	await it('bit-depth 99', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xd9n2c08.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid color type and bit depth'));
	});

	await it('missing IDAT chunk', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xdtn0g01.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('missing IDAT chunks'));
	});

	await it('incorrect IDAT checksum', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'corrupted-files', 'xcsn0g01.png'));

		t.assert.throws(() => new PngDecoder(image), new Error('invalid checksum'));
	});
});
