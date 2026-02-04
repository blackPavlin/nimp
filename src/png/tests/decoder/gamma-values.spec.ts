import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { describe, it } from 'node:test';
import { PngDecoder } from '../../decoder.js';

const testdataDir = path.join(import.meta.dirname, '..', '..', '..', '..', 'tests', 'fixtures');

await describe('Gamma values', async () => {
	await it('grayscale, file-gamma = 0.35', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g03n0g16.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.35);
	});

	await it('color, file-gamma = 0.35', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g03n2c08.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.35);
	});

	await it('paletted, file-gamma = 0.35', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g03n3p04.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.35);
	});

	await it('grayscale, file-gamma = 0.45', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g04n0g16.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.45);
	});

	await it('color, file-gamma = 0.45', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g04n2c08.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.45);
	});

	await it('paletted, file-gamma = 0.45', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g04n3p04.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.45);
	});

	await it('grayscale, file-gamma = 0.55', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g05n0g16.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.55);
	});

	await it('color, file-gamma = 0.55', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g05n2c08.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.55);
	});

	await it('paletted, file-gamma = 0.55', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g05n3p04.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.55);
	});

	await it('grayscale, file-gamma = 0.70', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g07n0g16.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.7);
	});

	await it('color, file-gamma = 0.70', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g07n2c08.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.7);
	});

	await it('paletted, file-gamma = 0.70', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g07n3p04.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 0.7);
	});

	await it('grayscale, file-gamma = 1.00', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g10n0g16.png'));
		const png = new PngDecoder(image);

		assert.strictEqual(png.gamma, 1);
	});

	await it('color, file-gamma = 1.00', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g10n2c08.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 1);
	});

	await it('paletted, file-gamma = 1.00', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g10n3p04.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 1);
	});

	await it('grayscale, file-gamma = 2.50', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g25n0g16.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 2.5);
	});

	await it('color, file-gamma = 2.50', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g25n2c08.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 2.5);
	});

	await it('paletted, file-gamma = 2.50', () => {
		const image = fs.readFileSync(path.join(testdataDir, 'gamma-values', 'g25n3p04.png'));
		const png = new PngDecoder(image);
		assert.strictEqual(png.gamma, 2.5);
	});
});
