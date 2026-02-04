import fs from 'node:fs';
import path from 'node:path';
import { describe, it, TestContext } from 'node:test';
import { PngDecoder } from '../../decoder.js';
import { COLOR_TYPE } from '../../constants.js';

const testdataDir = path.join(import.meta.dirname, '..', '..', '..', '..', 'tests', 'fixtures');

await describe('Basic formats', async () => {
	await it('black & white', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn0g01.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 1);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.Grayscale);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('2 bit (4 level) grayscale', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn0g02.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 2);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.Grayscale);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('4 bit (16 level) grayscale', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn0g04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 4);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.Grayscale);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('8 bit (256 level) grayscale', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn0g08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 8);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.Grayscale);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('16 bit (64k level) grayscale', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 16);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.Grayscale);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('3x8 bits rgb color', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 8);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.TrueColor);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('3x16 bits rgb color', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn2c16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 16);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.TrueColor);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('1 bit (2 color) paletted', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn3p01.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 1);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.IndexedColor);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('2 bit (4 color) paletted', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn3p02.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 2);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.IndexedColor);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('4 bit (16 color) paletted', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 4);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.IndexedColor);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('8 bit (256 color) paletted', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn3p08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 8);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.IndexedColor);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('8 bit grayscale + 8 bit alpha-channel', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn4a08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 8);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.GrayscaleAlpha);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('16 bit grayscale + 16 bit alpha-channel', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn4a16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 16);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.GrayscaleAlpha);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('3x8 bits rgb color + 8 bit alpha-channel', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn6a08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 8);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.TrueColorAlpha);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});

	await it('3x16 bits rgb color + 16 bit alpha-channel', (t: TestContext) => {
		const image = fs.readFileSync(path.join(testdataDir, 'basic-formats', 'basn6a16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.width, 32);
		t.assert.strictEqual(png.height, 32);
		t.assert.strictEqual(png.bitDepth, 16);
		t.assert.strictEqual(png.colorType, COLOR_TYPE.TrueColorAlpha);
		t.assert.strictEqual(png.bitmap.length, png.width * png.height * 4);
		t.assert.snapshot(png.bitmap);
	});
});
