import { Buffer } from 'node:buffer';
import { BitDepth } from './types.js';

/**
 * Converter 1, 2, 4, 16 bit to 8 bit
 * @param chunks
 * @param bitDepth
 * @param bitsPerLine
 * @returns
 */
export function convertBitDepth(
	chunks: Buffer[],
	bitDepth: BitDepth,
	samplesPerLine: number,
	normalizeValues: boolean,
): Buffer[] {
	if (bitDepth === 8) {
		return chunks;
	}

	const buffers = new Array<Buffer<ArrayBuffer>>(chunks.length);

	switch (bitDepth) {
		case 1: {
			const factor = normalizeValues ? 0xff : 1;

			for (let i = 0; i < chunks.length; i += 1) {
				const chunk = chunks[i];
				const buffer = Buffer.alloc(samplesPerLine);

				for (let k = 0, j = 0; k < chunk.length; k += 1, j += 8) {
					const byte = chunk[k];

					buffer[j + 0] = ((byte >> 7) & 1) * factor;
					buffer[j + 1] = ((byte >> 6) & 1) * factor;
					buffer[j + 2] = ((byte >> 5) & 1) * factor;
					buffer[j + 3] = ((byte >> 4) & 1) * factor;
					buffer[j + 4] = ((byte >> 3) & 1) * factor;
					buffer[j + 5] = ((byte >> 2) & 1) * factor;
					buffer[j + 6] = ((byte >> 1) & 1) * factor;
					buffer[j + 7] = ((byte >> 0) & 1) * factor;
				}

				buffers[i] = buffer;
			}
			break;
		}
		case 2: {
			const factor = normalizeValues ? 0x55 : 1;

			for (let i = 0; i < chunks.length; i += 1) {
				const chunk = chunks[i];
				const buffer = Buffer.alloc(samplesPerLine);

				for (let k = 0, j = 0; k < chunk.length; k += 1, j += 4) {
					const byte = chunk[k];

					buffer[j + 0] = ((byte >> 6) & 3) * factor;
					buffer[j + 1] = ((byte >> 4) & 3) * factor;
					buffer[j + 2] = ((byte >> 2) & 3) * factor;
					buffer[j + 3] = ((byte >> 0) & 3) * factor;
				}

				buffers[i] = buffer;
			}
			break;
		}
		case 4: {
			const factor = normalizeValues ? 0x11 : 1;

			for (let i = 0; i < chunks.length; i += 1) {
				const chunk = chunks[i];
				const buffer = Buffer.alloc(samplesPerLine);

				for (let k = 0, j = 0; k < chunk.length; k += 1, j += 2) {
					const byte = chunk[k];

					buffer[j + 0] = ((byte >> 4) & 0x0f) * factor;
					buffer[j + 1] = (byte & 0x0f) * factor;
				}

				buffers[i] = buffer;
			}
			break;
		}
		case 16:
			for (let i = 0; i < chunks.length; i += 1) {
				const chunk = chunks[i];
				const buffer = Buffer.alloc(samplesPerLine);

				for (let k = 0; k < chunk.length; k += 2) {
					const byte = chunk.readUInt16BE(k);

					buffer[k >> 1] = (byte / 0x101 + 0.5) | 0;
				}

				buffers[i] = buffer;
			}
			break;
	}

	return buffers;
}
