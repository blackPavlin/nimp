import { FILTER_TYPE } from './constants.js';

export type BitDepth = 1 | 2 | 4 | 8 | 16;
export type Channels = 1 | 2 | 3 | 4;

export interface TextData {
	keyword: string;
	text: string;
	languageTag?: string;
	translatedKeyword?: string;
}

export interface Chromaticities {
	white: {
		x: number;
		y: number;
	};
	red: {
		x: number;
		y: number;
	};
	green: {
		x: number;
		y: number;
	};
	blue: {
		x: number;
		y: number;
	};
}

export interface PhysicalDimensions {
	pixelPerUnitX: number;
	pixelPerUnitY: number;
	unitSpecifier: 0 | 1;
}

export type SuggestedPalette = Record<string, [number, number, number, number, number][]>;

export interface IccProfile {
	name: string;
	profile: Buffer;
}

interface BaseEncoderOptions {
	width: number;
	height: number;
	bitmap: Buffer;
	filterType?: FILTER_TYPE;
	interlaceMethod?: 0 | 1;
}

type EncodeGrayscaleOptions = BaseEncoderOptions & {
	colorType: 0;
	bitDepth?: BitDepth;
};

type EncodeTrueColorOptions = BaseEncoderOptions & {
	colorType: 2;
	bitDepth?: 8 | 16;
};

type EncodeIndexedColorOptions = BaseEncoderOptions & {
	colorType: 3;
	bitDepth?: 1 | 2 | 4 | 8;
};

type EncodeGrayscaleAlphaOptions = BaseEncoderOptions & {
	colorType: 4;
	bitDepth?: 8 | 16;
};

type EncodeTrueColorAlpha = BaseEncoderOptions & {
	colorType: 6;
	bitDepth?: 8 | 16;
};

export type EncodePNGOptions =
	| EncodeGrayscaleOptions
	| EncodeTrueColorOptions
	| EncodeIndexedColorOptions
	| EncodeGrayscaleAlphaOptions
	| EncodeTrueColorAlpha;
