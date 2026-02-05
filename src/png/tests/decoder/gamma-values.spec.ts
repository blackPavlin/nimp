import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, type TestContext } from 'node:test';
import { PngDecoder } from '../../decoder.js';

const testdataDir = join(import.meta.dirname, '..', '..', '..', '..', 'tests', 'fixtures');

await describe('Gamma values', async () => {
	await it('grayscale, file-gamma = 0.35', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g03n0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.35);
	});

	await it('color, file-gamma = 0.35', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g03n2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.35);
	});

	await it('paletted, file-gamma = 0.35', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g03n3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.35);
	});

	await it('grayscale, file-gamma = 0.45', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g04n0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.45);
	});

	await it('color, file-gamma = 0.45', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g04n2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.45);
	});

	await it('paletted, file-gamma = 0.45', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g04n3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.45);
	});

	await it('grayscale, file-gamma = 0.55', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g05n0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.55);
	});

	await it('color, file-gamma = 0.55', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g05n2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.55);
	});

	await it('paletted, file-gamma = 0.55', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g05n3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.55);
	});

	await it('grayscale, file-gamma = 0.70', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g07n0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.7);
	});

	await it('color, file-gamma = 0.70', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g07n2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.7);
	});

	await it('paletted, file-gamma = 0.70', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g07n3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 0.7);
	});

	await it('grayscale, file-gamma = 1.00', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g10n0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 1);
	});

	await it('color, file-gamma = 1.00', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g10n2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 1);
	});

	await it('paletted, file-gamma = 1.00', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g10n3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 1);
	});

	await it('grayscale, file-gamma = 2.50', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g25n0g16.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 2.5);
	});

	await it('color, file-gamma = 2.50', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g25n2c08.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 2.5);
	});

	await it('paletted, file-gamma = 2.50', (t: TestContext) => {
		const image = readFileSync(join(testdataDir, 'gamma-values', 'g25n3p04.png'));
		const png = new PngDecoder(image);

		t.assert.strictEqual(png.gamma, 2.5);
	});
});
