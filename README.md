# Nimp

Node.js image manipulation package with a zero-dependency PNG decoder.

## Requirements

- Node.js 22.13 or newer;
- TypeScript 5.9 for development.

## PNG decoder

### Features

- 1, 2, 4, 8 and 16-bit images;
- grayscale, truecolour, indexed-colour, grayscale with alpha and truecolour with alpha;
- non-interlaced and Adam7-interlaced images;
- ancillary chunks, except `eXIf`;
- RGBA output;
- TypeScript declarations;
- no runtime dependencies.

### Usage

```js
import { readFile } from 'node:fs/promises';
import { PngDecoder } from 'nimp';

const png = new PngDecoder(await readFile('image.png'));

console.log(png.width, png.height);
console.log(png.bitmap); // RGBA bytes
```

### Planned

- streaming decoding;
- `eXIf` chunks;
- encoder implementation.

## Development

```sh
npm ci
npm test
npm run test:coverage
npm run lint
npm run format:check
npm run build
```

Use `npm run format` and `npm run lint:fix` for automatic fixes. Run `npm run test:update` only after reviewing the intended snapshot changes.

CI checks formatting, linting, tests, the production build and the npm package on Node.js 22, 24 and 26.

### Benchmarks

```sh
npm run benchmark
```

Tinybench runs Nimp and `pngjs` on the same PngSuite fixtures, with warmup, latency and throughput statistics. Results depend on the Node.js version and hardware; compare implementations within the same run.

## Test data

- [PngSuite — the official set of PNG test images](https://www.schaik.com/pngsuite2011/pngsuite.html)
- [Portable Network Graphics (PNG) Specification](https://www.w3.org/TR/png/)

## License

[MIT](LICENSE)
