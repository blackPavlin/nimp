import { Buffer } from 'node:buffer';
import { crc32, inflateSync } from 'node:zlib';
import {
	PNG_SIGNATURE,
	CHUNK_TYPE,
	COLOR_TYPE,
	INTERLACE,
	GAMMA_FACTOR,
	CHROMATICITIES_FACTOR,
	Interlacing,
} from './constants.js';
import type {
	BitDepth,
	Channels,
	TextData,
	Chromaticities,
	PhysicalDimensions,
	SuggestedPalette,
	IccProfile,
} from './types.js';

import { unfilter } from './unfilter.js';
import { convertBitDepth } from './converter.js';
import { expandToRGBA } from './expand.js';

export class PngDecoder {
	constructor(buffer: Buffer<ArrayBuffer>) {
		if (buffer.length < PNG_SIGNATURE.length || !PngDecoder.isPNG(buffer)) {
			throw new Error('not a PNG file');
		}

		for (let offset = PNG_SIGNATURE.length; offset < buffer.length; offset += 4) {
			const length = buffer.readUInt32BE(offset);
			const type = buffer.readUInt32BE((offset += 4));

			offset += 4;

			switch (type) {
				case CHUNK_TYPE.IHDR:
					this.parseIHDR(buffer, offset, length);
					break;
				case CHUNK_TYPE.PLTE:
					this.parsePLTE(buffer, offset, length);
					break;
				case CHUNK_TYPE.tRNS:
					this.parsetRNS(buffer, offset, length);
					break;
				case CHUNK_TYPE.IDAT:
					this.parseIDAT(buffer, offset, length);
					break;
				case CHUNK_TYPE.IEND:
					this.parseIEND(buffer, offset, length);
					break;
				case CHUNK_TYPE.cHRM:
					this.parsecHRM(buffer, offset, length);
					break;
				case CHUNK_TYPE.gAMA:
					this.parsegAMA(buffer, offset, length);
					break;
				case CHUNK_TYPE.iCCP:
					this.parseiCCP(buffer, offset, length);
					break;
				case CHUNK_TYPE.sBIT:
					this.parsesBIT(buffer, offset, length);
					break;
				case CHUNK_TYPE.sRGB:
					this.parsesRGB(buffer, offset, length);
					break;
				case CHUNK_TYPE.bKGD:
					this.parsebKGD(buffer, offset, length);
					break;
				case CHUNK_TYPE.hIST:
					this.parsehIST(buffer, offset, length);
					break;
				case CHUNK_TYPE.pHYs:
					this.parsepHYS(buffer, offset, length);
					break;
				case CHUNK_TYPE.sPLT:
					this.parsesPLT(buffer, offset, length);
					break;
				case CHUNK_TYPE.tEXt:
					this.parsetEXT(buffer, offset, length);
					break;
				case CHUNK_TYPE.zTXt:
					this.parsezTXT(buffer, offset, length);
					break;
				case CHUNK_TYPE.iTXt:
					this.parseiTXT(buffer, offset, length);
					break;
				case CHUNK_TYPE.tIME:
					this.parsetIME(buffer, offset, length);
					break;
			}

			offset -= 4;

			const chunk = buffer.subarray(offset, (offset += 4 + length));
			const checksum = buffer.readUInt32BE(offset);

			if (!PngDecoder.verifyChecksum(chunk, checksum)) {
				throw new Error('invalid checksum');
			}
		}

		// TODO: Add check chunk ordering

		if (this.idatChunks.length === 0) {
			throw new Error('missing IDAT chunks');
		}

		const inflatedIDAT = inflateSync(Buffer.concat(this.idatChunks));

		if (this.interlace === INTERLACE.None) {
			this.bitmap = this.decodeImagePass(inflatedIDAT, this.width);
		} else {
			const bitsPerPixel = this.channels * this.bitDepth;

			this.bitmap = Buffer.alloc(this.width * this.height * 4);

			for (let i = 0, offset = 0; i < 7; i += 1) {
				const pass = Interlacing[i];

				const width = ((this.width - pass.xOffset + pass.xFactor - 1) / pass.xFactor) | 0;
				const height = ((this.height - pass.yOffset + pass.yFactor - 1) / pass.yFactor) | 0;

				if (width === 0 || height === 0) {
					continue;
				}

				const bytesPerLine = 1 + ((bitsPerPixel * width + 7) >> 3);

				const chunk = inflatedIDAT.subarray(offset, (offset += bytesPerLine * height));

				const image = this.decodeImagePass(chunk, width);
				this.mergeImagePass(image, height, i);
			}
		}
	}

	private decodeImagePass(buffer: Buffer<ArrayBuffer>, width: number): Buffer<ArrayBuffer> {
		const bitsPerPixel = this.channels * this.bitDepth;
		const bytesPerPixel = (bitsPerPixel + 7) >> 3;
		// +1 byte filter type
		const bytesPerLine = 1 + ((bitsPerPixel * width + 7) >> 3);

		const unfilteredChunks = unfilter(buffer, bytesPerPixel, bytesPerLine);

		const convertedData = convertBitDepth(
			unfilteredChunks,
			this.bitDepth,
			width * this.channels,
			this.colorType !== COLOR_TYPE.IndexedColor,
		);

		const normalizedData = expandToRGBA(
			convertedData,
			this.colorType,
			this.transparent,
			this.palette,
		);

		return Buffer.concat(normalizedData);
	}

	private mergeImagePass(image: Buffer, height: number, pass: number): void {
		const p = Interlacing[pass];
		const bytesPerRow = image.length / height;

		for (let y = 0, s = 0; y < height; y += 1) {
			const dBase = (y * p.yFactor + p.yOffset) * (this.width * 4) + p.xOffset * 4;

			for (let x = 0; x < bytesPerRow; x += 4) {
				const d = dBase + x * p.xFactor;

				image.copy(this.bitmap, d, s, (s += 4));
			}
		}
	}

	/**
	 * @see https://www.w3.org/TR/2003/REC-PNG-20031110/#5PNG-file-signature
	 * @param {Buffer} buffer
	 */
	public static isPNG(buffer: Buffer<ArrayBuffer>): boolean {
		return PNG_SIGNATURE.compare(buffer, 0, 8) === 0;
	}

	/**
	 * @param {Buffer} buffer
	 * @param {number} checksum
	 */
	private static verifyChecksum(buffer: Buffer<ArrayBuffer>, checksum: number): boolean {
		return crc32(buffer) === checksum;
	}

	public width = 0;

	public height = 0;

	public bitDepth!: BitDepth;

	public colorType!: COLOR_TYPE;

	private channels!: Channels;

	private interlace!: INTERLACE;

	private palette?: Buffer<ArrayBuffer>[];

	private transparent?: number[];

	public bitmap = Buffer.alloc(0);

	private idatChunks: Buffer<ArrayBuffer>[] = [];

	public chromaticities?: Chromaticities;

	public gamma?: number;

	public iccProfile?: IccProfile;

	public physicalDimensions?: PhysicalDimensions;

	public suggestedPalette: SuggestedPalette = {};

	public significantBits?: [number, number, number, number];

	public sRGB?: number;

	public background?: [number, number, number, number];

	public histogram: number[] = [];

	public time?: number;

	public text: TextData[] = [];

	/**
	 * @see https://www.w3.org/TR/PNG/#11IHDR
	 */
	private parseIHDR(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (length !== 13) {
			throw new Error('invalid IHDR length');
		}

		this.width = buffer.readUInt32BE(offset);
		this.height = buffer.readUInt32BE(offset + 4);

		if (this.width === 0 || this.height === 0) {
			throw new Error('non-positive dimension');
		}

		const bitDepth = buffer.readUInt8(offset + 8);
		const colorType = buffer.readUInt8(offset + 9);

		switch (colorType) {
			case COLOR_TYPE.Grayscale:
				if (
					bitDepth !== 1 &&
					bitDepth !== 2 &&
					bitDepth !== 4 &&
					bitDepth !== 8 &&
					bitDepth !== 16
				) {
					throw new Error('invalid color type and bit depth');
				}

				this.channels = 1;
				break;
			case COLOR_TYPE.TrueColor:
				if (bitDepth !== 8 && bitDepth !== 16) {
					throw new Error('invalid color type and bit depth');
				}

				this.channels = 3;
				break;
			case COLOR_TYPE.IndexedColor:
				if (bitDepth !== 1 && bitDepth !== 2 && bitDepth !== 4 && bitDepth !== 8) {
					throw new Error('invalid color type and bit depth');
				}

				this.channels = 1;
				break;
			case COLOR_TYPE.GrayscaleAlpha:
				if (bitDepth !== 8 && bitDepth !== 16) {
					throw new Error('invalid color type and bit depth');
				}

				this.channels = 2;
				break;
			case COLOR_TYPE.TrueColorAlpha:
				if (bitDepth !== 8 && bitDepth !== 16) {
					throw new Error('invalid color type and bit depth');
				}

				this.channels = 4;
				break;
			default:
				throw new Error('invalid color type');
		}

		this.bitDepth = bitDepth;
		this.colorType = colorType;

		if (buffer.readUInt8(offset + 10) !== 0) {
			throw new Error('unsupported compression method');
		}

		if (buffer.readUInt8(offset + 11) !== 0) {
			throw new Error('unsupported filter method');
		}

		const interlace = buffer.readUInt8(offset + 12);

		if (interlace !== INTERLACE.None && interlace !== INTERLACE.Adam7) {
			throw new Error('invalid interlace method');
		}

		this.interlace = interlace;
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11tRNS
	 */
	private parsetRNS(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		switch (this.colorType) {
			case COLOR_TYPE.Grayscale:
				if (length !== 2) {
					throw new Error('invalid tRNS length');
				}

				this.transparent = [buffer.readUInt16BE(offset)];

				switch (this.bitDepth) {
					case 1:
						this.transparent[0] *= 0xff;
						break;
					case 2:
						this.transparent[0] *= 0x55;
						break;
					case 4:
						this.transparent[0] *= 0x11;
						break;
					case 16:
						this.transparent[0] = (this.transparent[0] / 0x101 + 0.5) | 0;
						break;
				}
				break;
			case COLOR_TYPE.TrueColor:
				if (length !== 6) {
					throw new Error('invalid tRNS length');
				}

				this.transparent = [
					buffer.readUInt16BE(offset + 0),
					buffer.readUInt16BE(offset + 2),
					buffer.readUInt16BE(offset + 4),
				];

				if (this.bitDepth === 16) {
					this.transparent[0] = (this.transparent[0] / 0x101 + 0.5) | 0;
					this.transparent[1] = (this.transparent[1] / 0x101 + 0.5) | 0;
					this.transparent[2] = (this.transparent[2] / 0x101 + 0.5) | 0;
				}
				break;
			case COLOR_TYPE.IndexedColor:
				if (!this.palette) {
					throw new Error('missing palette');
				}

				if (length > 256 || length > this.palette.length) {
					throw new Error('invalid tRNS length');
				}

				for (let i = 0; i < length; i += 1) {
					this.palette[i][3] = buffer[offset + i];
				}
				break;
			default:
				throw new Error('tRNS, color type mismatch');
		}
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11PLTE
	 */
	private parsePLTE(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		const paletteEntries = length / 3;

		if (
			length % 3 !== 0 ||
			paletteEntries <= 0 ||
			paletteEntries > 256 ||
			paletteEntries > 1 << this.bitDepth
		) {
			throw new Error('invalid PLTE length');
		}

		switch (this.colorType) {
			case COLOR_TYPE.IndexedColor:
				this.palette = new Array<Buffer<ArrayBuffer>>(paletteEntries);

				for (let i = 0, k = 0; i < length; i += 3, k += 1) {
					this.palette[k] = Buffer.from([
						buffer[offset + i],
						buffer[offset + i + 1],
						buffer[offset + i + 2],
						0xff,
					]);
				}
				break;
			case COLOR_TYPE.TrueColor:
			case COLOR_TYPE.TrueColorAlpha:
				// Ignore PLTE for color types TrueColor and TrueColorAlpha
				break;
			default:
				throw new Error('PLTE, color type mismatch');
		}
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11IDAT
	 */
	private parseIDAT(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		this.idatChunks.push(buffer.subarray(offset, offset + length));
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11IEND
	 */
	private parseIEND(_buffer: Buffer<ArrayBuffer>, _offset: number, length: number): void {
		if (length !== 0) {
			throw new Error('invalid IEND length');
		}
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11cHRM
	 */
	private parsecHRM(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (length !== 32) {
			throw new Error('invalid cHRM length');
		}

		this.chromaticities = {
			white: {
				x: buffer.readUInt32BE(offset + 0) / CHROMATICITIES_FACTOR,
				y: buffer.readUInt32BE(offset + 4) / CHROMATICITIES_FACTOR,
			},
			red: {
				x: buffer.readUInt32BE(offset + 8) / CHROMATICITIES_FACTOR,
				y: buffer.readUInt32BE(offset + 12) / CHROMATICITIES_FACTOR,
			},
			green: {
				x: buffer.readUInt32BE(offset + 16) / CHROMATICITIES_FACTOR,
				y: buffer.readUInt32BE(offset + 20) / CHROMATICITIES_FACTOR,
			},
			blue: {
				x: buffer.readUInt32BE(offset + 24) / CHROMATICITIES_FACTOR,
				y: buffer.readUInt32BE(offset + 28) / CHROMATICITIES_FACTOR,
			},
		};
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11gAMA
	 */
	private parsegAMA(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (length !== 4) {
			throw new Error('invalid gAMA length');
		}

		this.gamma = buffer.readUInt32BE(offset) / GAMMA_FACTOR;
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11iCCP
	 */
	private parseiCCP(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (this.sRGB !== undefined) {
			throw new Error();
		}

		const chunk = buffer.subarray(offset, offset + length);
		const separator = chunk.indexOf(0x00);
		const name = chunk.toString('latin1', 0, separator);

		if (chunk.readUInt8(separator + 1) !== 0) {
			throw new Error('invalid iCCP compression method');
		}

		this.iccProfile = {
			name,
			profile: inflateSync(chunk.subarray(separator + 2)),
		};
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11pHYs
	 */
	private parsepHYS(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (length !== 9) {
			throw new Error('invalid pHYs length');
		}

		const pixelPerUnitX = buffer.readUInt32BE(offset + 0);
		const pixelPerUnitY = buffer.readUInt32BE(offset + 4);
		const unitSpecifier = buffer.readUInt8(offset + 8);

		if (unitSpecifier !== 0 && unitSpecifier !== 1) {
			throw new Error('invalid pHYs unit specifier');
		}

		this.physicalDimensions = {
			pixelPerUnitX,
			pixelPerUnitY,
			unitSpecifier,
		};
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11sPLT
	 */
	private parsesPLT(buffer: Buffer<ArrayBuffer>, offset: number, length: number) {
		const chunk = buffer.subarray(offset, offset + length);
		const separator = chunk.indexOf(0x00);
		const name = chunk.toString('latin1', 0, separator);
		const depth = chunk.readUInt8(separator + 1);

		const palette: [number, number, number, number, number][] = [];

		switch (depth) {
			case 8:
				for (let i = separator + 2; i < chunk.length; i += 6) {
					palette.push([
						chunk.readUInt8(i + 0),
						chunk.readUInt8(i + 1),
						chunk.readUInt8(i + 2),
						chunk.readUInt8(i + 3),
						chunk.readUInt16BE(i + 4),
					]);
				}
				break;
			case 16:
				for (let i = separator + 2; i < chunk.length; i += 10) {
					palette.push([
						chunk.readUInt16BE(i + 0),
						chunk.readUInt16BE(i + 2),
						chunk.readUInt16BE(i + 4),
						chunk.readUInt16BE(i + 6),
						chunk.readUInt16BE(i + 8),
					]);
				}
				break;
			default:
				throw new Error('invalid sPLT depth');
		}

		this.suggestedPalette[name] = palette;
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11sBIT
	 */
	private parsesBIT(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		const expectedLengths = {
			[COLOR_TYPE.Grayscale]: 1,
			[COLOR_TYPE.TrueColor]: 3,
			[COLOR_TYPE.IndexedColor]: 3,
			[COLOR_TYPE.GrayscaleAlpha]: 2,
			[COLOR_TYPE.TrueColorAlpha]: 4,
		};

		if (length !== expectedLengths[this.colorType]) {
			throw new Error('invalid sBIT length');
		}

		const sBit = buffer.readUInt8(offset);

		switch (this.colorType) {
			case COLOR_TYPE.Grayscale:
				this.significantBits = [sBit, sBit, sBit, this.bitDepth];
				break;
			case COLOR_TYPE.TrueColor:
			case COLOR_TYPE.IndexedColor:
				this.significantBits = [
					sBit,
					buffer.readUInt8(offset + 1),
					buffer.readUInt8(offset + 2),
					this.bitDepth,
				];
				break;
			case COLOR_TYPE.GrayscaleAlpha:
				this.significantBits = [sBit, sBit, sBit, buffer.readUInt8(offset + 1)];
				break;
			case COLOR_TYPE.TrueColorAlpha:
				this.significantBits = [
					sBit,
					buffer.readUInt8(offset + 1),
					buffer.readUInt8(offset + 2),
					buffer.readUInt8(offset + 3),
				];
				break;
		}
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11sRGB
	 */
	private parsesRGB(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (length !== 1) {
			throw new Error('invalid sRGB length');
		}

		if (this.iccProfile) {
			throw new Error();
		}

		this.sRGB = buffer.readUInt8(offset);
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11bKGD
	 */
	private parsebKGD(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		const expectedLengths = {
			[COLOR_TYPE.Grayscale]: 2,
			[COLOR_TYPE.TrueColor]: 6,
			[COLOR_TYPE.IndexedColor]: 1,
			[COLOR_TYPE.GrayscaleAlpha]: 2,
			[COLOR_TYPE.TrueColorAlpha]: 6,
		};

		if (length !== expectedLengths[this.colorType]) {
			throw new Error('invalid bKGD length');
		}

		switch (this.colorType) {
			case COLOR_TYPE.Grayscale:
			case COLOR_TYPE.GrayscaleAlpha:
				this.background = [
					buffer.readUInt16BE(offset),
					buffer.readUInt16BE(offset),
					buffer.readUInt16BE(offset),
					0xff,
				];

				switch (this.bitDepth) {
					case 1:
						this.background[0] *= 0xff;
						this.background[1] *= 0xff;
						this.background[2] *= 0xff;
						break;
					case 2:
						this.background[0] *= 0x55;
						this.background[1] *= 0x55;
						this.background[2] *= 0x55;
						break;
					case 4:
						this.background[0] *= 0x11;
						this.background[1] *= 0x11;
						this.background[2] *= 0x11;
						break;
					case 8:
						// No-op.
						break;
					case 16:
						this.background[0] = (this.background[0] / 0x101 + 0.5) | 0;
						this.background[1] = (this.background[1] / 0x101 + 0.5) | 0;
						this.background[2] = (this.background[2] / 0x101 + 0.5) | 0;
						break;
					default:
						throw new Error();
				}
				break;
			case COLOR_TYPE.TrueColor:
			case COLOR_TYPE.TrueColorAlpha:
				this.background = [
					buffer.readUInt16BE(offset + 0),
					buffer.readUInt16BE(offset + 2),
					buffer.readUInt16BE(offset + 4),
					0xff,
				];

				if (this.bitDepth === 16) {
					this.background[0] = (this.background[0] / 0x101 + 0.5) | 0;
					this.background[1] = (this.background[1] / 0x101 + 0.5) | 0;
					this.background[2] = (this.background[2] / 0x101 + 0.5) | 0;
				}
				break;
			case COLOR_TYPE.IndexedColor:
				if (!this.palette) {
					throw new Error('missing palette');
				}

				this.background = [
					this.palette[buffer.readUInt8(offset)][0],
					this.palette[buffer.readUInt8(offset)][1],
					this.palette[buffer.readUInt8(offset)][2],
					this.palette[buffer.readUInt8(offset)][3],
				];
				break;
			default:
				throw new Error();
		}
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11hIST
	 */
	private parsehIST(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (!this.palette) {
			throw new Error('missing palette');
		}

		if (length % 2 !== 0 || this.palette.length !== length / 2) {
			throw new Error('invalid hIST length');
		}

		for (let i = 0; i < length; i += 2) {
			this.histogram.push(buffer.readUInt16BE(offset + i));
		}
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11tIME
	 */
	private parsetIME(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		if (length !== 7) {
			throw new Error('invalid tIME length');
		}

		this.time = Date.UTC(
			buffer.readUInt16BE(offset),
			buffer.readUInt8(offset + 2) - 1,
			buffer.readUInt8(offset + 3),
			buffer.readUInt8(offset + 4),
			buffer.readUInt8(offset + 5),
			buffer.readUInt8(offset + 6),
		);
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11iTXt
	 */
	private parseiTXT(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		const chunk = buffer.subarray(offset, offset + length);

		const separator1 = chunk.indexOf(0x00);
		const separator2 = chunk.indexOf(0x00, separator1 + 3);
		const separator3 = chunk.indexOf(0x00, separator2 + 2);

		this.text.push({
			keyword: chunk.toString('utf8', 0, separator1),
			languageTag: chunk.subarray(separator1 + 3, separator2).toString('utf8'),
			translatedKeyword: chunk.subarray(separator2 + 1, separator3).toString('utf8'),
			text:
				chunk[separator1 + 1] === 0x00
					? chunk.toString('utf8', separator3 + 1)
					: inflateSync(chunk.subarray(separator3 + 1)).toString('utf8'),
		});
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11tEXt
	 */
	private parsetEXT(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		const chunk = buffer.subarray(offset, offset + length);
		const separator = chunk.indexOf(0x00);

		this.text.push({
			keyword: chunk.toString('utf8', 0, separator),
			text: chunk.toString('latin1', separator + 1),
		});
	}

	/**
	 * @see https://www.w3.org/TR/PNG/#11zTXt
	 */
	private parsezTXT(buffer: Buffer<ArrayBuffer>, offset: number, length: number): void {
		const chunk = buffer.subarray(offset, offset + length);
		const separator = chunk.indexOf(0x00);

		this.text.push({
			keyword: chunk.toString('utf8', 0, separator),
			text: inflateSync(chunk.subarray(separator + 2)).toString('latin1'),
		});
	}
}
