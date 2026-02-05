import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, type TestContext } from 'node:test';
import { PngDecoder } from '../../decoder.js';

const testdataDir = join(import.meta.dirname, '..', '..', '..', '..', 'tests', 'fixtures');

await describe('Ancillary chunks', async (): Promise<void> => {
	await describe('Chroma chunk', async () => {
		await it('w:0.3127,0.3290 r:0.64,0.33 g:0.30,0.60 b:0.15,0.06', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ccwn2c08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.chromaticities, {
				white: { x: 0.3127, y: 0.329 },
				red: { x: 0.64, y: 0.33 },
				green: { x: 0.3, y: 0.6 },
				blue: { x: 0.15, y: 0.06 },
			});
		});

		await it('w:0.3127,0.3290 r:0.64,0.33 g:0.30,0.60 b:0.15,0.06', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ccwn3p08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.chromaticities, {
				white: { x: 0.3127, y: 0.329 },
				red: { x: 0.64, y: 0.33 },
				green: { x: 0.3, y: 0.6 },
				blue: { x: 0.15, y: 0.06 },
			});
		});
	});

	await describe('Physical pixel dimensions', async () => {
		await it('8x32 flat pixels', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cdfn2c08.png'));
			const png = new PngDecoder(image);

			t.assert.notStrictEqual(png.physicalDimensions, undefined);
			t.assert.strictEqual(png.physicalDimensions?.pixelPerUnitX, 1);
			t.assert.strictEqual(png.physicalDimensions.pixelPerUnitY, 4);
			t.assert.strictEqual(png.physicalDimensions.unitSpecifier, 0);
		});

		await it('32x8 high pixels', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cdhn2c08.png'));
			const png = new PngDecoder(image);

			t.assert.notStrictEqual(png.physicalDimensions, undefined);
			t.assert.strictEqual(png.physicalDimensions?.pixelPerUnitX, 4);
			t.assert.strictEqual(png.physicalDimensions.pixelPerUnitY, 1);
			t.assert.strictEqual(png.physicalDimensions.unitSpecifier, 0);
		});

		await it('8x8 square pixels', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cdsn2c08.png'));
			const png = new PngDecoder(image);

			t.assert.notStrictEqual(png.physicalDimensions, undefined);
			t.assert.strictEqual(png.physicalDimensions?.pixelPerUnitX, 1);
			t.assert.strictEqual(png.physicalDimensions.pixelPerUnitY, 1);
			t.assert.strictEqual(png.physicalDimensions.unitSpecifier, 0);
		});

		await it('1000 pixels per 1 meter', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cdun2c08.png'));
			const png = new PngDecoder(image);

			t.assert.notStrictEqual(png.physicalDimensions, undefined);
			t.assert.strictEqual(png.physicalDimensions?.pixelPerUnitX, 1000);
			t.assert.strictEqual(png.physicalDimensions.pixelPerUnitY, 1000);
			t.assert.strictEqual(png.physicalDimensions.unitSpecifier, 1);
		});
	});

	await describe('Histogram', async () => {
		await it('15 colors', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ch1n3p04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.histogram.length, 15);
		});

		await it('256 colors', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ch2n3p08.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.histogram.length, 256);
		});
	});

	await describe('Time chunk', async () => {
		await it('modification time, 01-jan-2000 12:34:56', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cm0n0g04.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.time, Date.UTC(2000, 0, 1, 12, 34, 56));
		});

		await it('modification time, 01-jan-1970 00:00:00', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cm7n0g04.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.time, Date.UTC(1970, 0, 1, 0, 0, 0));
		});

		await it('modification time, 31-dec-1999 23:59:59', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cm9n0g04.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.time, Date.UTC(1999, 11, 31, 23, 59, 59));
		});
	});

	await describe('Significant bits', async () => {
		await it('color, 13 significant bits', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cs3n2c16.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.significantBits, [13, 13, 13, 16]);
		});

		await it('paletted, 3 significant bits', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cs3n3p08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.significantBits, [3, 3, 3, 8]);
		});

		await it('color, 5 significant bits', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cs5n2c08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.significantBits, [5, 5, 5, 8]);
		});

		await it('paletted, 5 significant bits', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cs5n3p08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.significantBits, [5, 5, 5, 8]);
		});

		await it('color, 8 significant bits (reference)', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cs8n2c08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.significantBits, undefined);
		});

		await it('paletted, 8 significant bits (reference)', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cs8n3p08.png'));
			const png = new PngDecoder(image);

			t.assert.deepStrictEqual(png.significantBits, undefined);
		});
	});

	await describe('Text chunk', async () => {
		await it('no textual data', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ct0n0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 0);
		});

		await it('with textual data', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ct1n0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});

		await it('with compressed textual data', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ctzn0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});

		await it('UTF-8 international text - english', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cten0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});

		await it('UTF-8 international text - finnish', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ctfn0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});

		await it('UTF-8 international text - greek', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ctgn0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});

		await it('UTF-8 international text - hindi', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'cthn0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});

		await it('UTF-8 international text - japanese', (t: TestContext) => {
			const image = readFileSync(join(testdataDir, 'ancillary-chunks', 'ctjn0g04.png'));
			const png = new PngDecoder(image);

			t.assert.strictEqual(png.text.length, 6);
			t.assert.snapshot(png.text);
		});
	});

	await describe('Exif chunk', async (): Promise<void> => {
		await it.skip('chunk with jpeg exif data', () => {
			const image = readFileSync(
				join(testdataDir, 'ancillary-chunks', 'exif2c08.png'),
			);
			new PngDecoder(image);
		});
	});
});
