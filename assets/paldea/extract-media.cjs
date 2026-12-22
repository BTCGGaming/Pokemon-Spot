'use strict';

// Prepare the first two original frames without scaling, smoothing or recoloring.
// The source PNG and its atlas JSON remain untouched.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { PNG } = require(path.join(process.env.USERPROFILE,
  '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs'));

function integer(value, name, minimum = 0) {
  assert(Number.isInteger(value) && value >= minimum, 'Invalid ' + name + ': ' + value);
  return value;
}

function rect(raw, name) {
  assert(raw && typeof raw === 'object', 'Missing ' + name);
  return {
    x: integer(raw.x ?? 0, name + '.x'),
    y: integer(raw.y ?? 0, name + '.y'),
    w: integer(raw.w ?? raw.width, name + '.w', 1),
    h: integer(raw.h ?? raw.height, name + '.h', 1),
  };
}

function dimensions(raw, name) {
  const result = rect({ ...raw, x: 0, y: 0 }, name);
  // Check the allocation before creating an RGBA canvas for malformed metadata.
  assert(result.w * result.h <= 67108864, name + ' exceeds canvas allocation limit');
  return { w: result.w, h: result.h };
}

function entries(collection) {
  if (Array.isArray(collection)) return collection;
  if (collection && typeof collection === 'object') {
    return Object.entries(collection).map(([filename, value]) => ({ filename, ...value }));
  }
  return [];
}

function atlasFrames(metadata, pngName) {
  if (metadata.frames) return entries(metadata.frames);
  const matches = (metadata.textures ?? []).filter(texture => {
    const name = texture.image ?? texture.filename;
    return !name || path.basename(name) === pngName;
  });
  assert(matches.length === 1, 'Expected one texture for ' + pngName);
  return entries(matches[0].frames);
}

function describeFrame(raw, index) {
  const original = rect(raw.frame, 'frame ' + index);
  const rotated = raw.rotated === true || raw.rotated === 90;
  assert(raw.rotated == null || raw.rotated === false || raw.rotated === 0 || rotated,
    'Unsupported frame rotation: ' + raw.rotated);

  const sprite = raw.spriteSourceSize
    ? rect(raw.spriteSourceSize, 'spriteSourceSize ' + index)
    : { x: 0, y: 0, w: original.w, h: original.h };

  // TexturePacker exports can describe frame.w/h either before or after packing
  // a rotated rectangle. spriteSourceSize gives the unrotated content dimensions.
  const packed = {
    x: original.x,
    y: original.y,
    w: rotated ? sprite.h : sprite.w,
    h: rotated ? sprite.w : sprite.h,
  };
  const declaredMatches = original.w === packed.w && original.h === packed.h;
  const unrotatedMatches = rotated && original.w === sprite.w && original.h === sprite.h;
  assert(declaredMatches || unrotatedMatches, 'Inconsistent frame rectangle ' + index);

  const source = raw.sourceSize
    ? dimensions(raw.sourceSize, 'sourceSize ' + index)
    : { w: sprite.x + sprite.w, h: sprite.y + sprite.h };
  assert(sprite.x + sprite.w <= source.w && sprite.y + sprite.h <= source.h,
    'Trimmed frame falls outside sourceSize at frame ' + index);

  return {
    filename: raw.filename ?? String(index),
    atlasFrame: original,
    packedRect: packed,
    rotated,
    trimmed: raw.trimmed ?? (sprite.x !== 0 || sprite.y !== 0 ||
      sprite.w !== source.w || sprite.h !== source.h),
    sourceSize: source,
    spriteSourceSize: sprite,
    duration: raw.duration ?? null,
  };
}

function alphaBounds(png) {
  let left = png.width, top = png.height, right = -1, bottom = -1;
  let pixels = 0;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      if (png.data[(y * png.width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x); bottom = Math.max(bottom, y); pixels++;
    }
  }
  assert(pixels > 0, 'Frame contains no visible alpha pixels');
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1, pixels };
}

function extractFrame(sheet, frame, canvasSize) {
  const packed = frame.packedRect, sprite = frame.spriteSourceSize;
  const size = dimensions(canvasSize, 'canvasSize');
  assert(packed.x + packed.w <= sheet.width && packed.y + packed.h <= sheet.height,
    'Packed frame exceeds PNG bounds');
  assert(sprite.x + sprite.w <= size.w && sprite.y + sprite.h <= size.h,
    'Output frame exceeds canvas bounds');
  const image = new PNG({ width: size.w, height: size.h });
  image.data.fill(0);
  for (let y = 0; y < sprite.h; y++) {
    for (let x = 0; x < sprite.w; x++) {
      // Atlas pixels are stored 90 degrees clockwise when rotated=true.
      const sx = packed.x + (frame.rotated ? packed.w - 1 - y : x);
      const sy = packed.y + (frame.rotated ? x : y);
      assert(sx >= packed.x && sx < packed.x + packed.w &&
        sy >= packed.y && sy < packed.y + packed.h, 'Inverse rotation exceeds packed frame');
      const from = (sy * sheet.width + sx) * 4;
      const to = ((sprite.y + y) * size.w + sprite.x + x) * 4;
      sheet.data.copy(image.data, to, from, from + 4);
    }
  }
  return { image, inkBounds: alphaBounds(image) };
}

function unionBounds(frames) {
  const left = Math.min(...frames.map(f => f.inkBounds.x));
  const top = Math.min(...frames.map(f => f.inkBounds.y));
  const right = Math.max(...frames.map(f => f.inkBounds.x + f.inkBounds.w));
  const bottom = Math.max(...frames.map(f => f.inkBounds.y + f.inkBounds.h));
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function* pngFiles(directory) {
  if (!fs.existsSync(directory)) return;
  for (const name of fs.readdirSync(directory).sort()) {
    const file = path.join(directory, name), st = fs.statSync(file);
    if (st.isDirectory()) yield* pngFiles(file);
    else if (name.toLowerCase().endsWith('.png')) yield file;
  }
}

function posix(file) { return file.split(path.sep).join('/'); }

function decodePng(raw) {
  assert(raw.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'Invalid PNG signature');
  let offset = 8, end = 0;
  while (offset + 12 <= raw.length) {
    const length = raw.readUInt32BE(offset), next = offset + length + 12;
    assert(next <= raw.length, 'PNG chunk exceeds file bounds');
    const type = raw.toString('ascii', offset + 4, offset + 8);
    if (type === 'IEND') {
      assert(length === 0, 'Invalid IEND chunk');
      end = next;
      break;
    }
    offset = next;
  }
  assert(end, 'Missing PNG IEND');
  // Some supplied PNGs have zero padding after IEND (e.g. 1021.png).
  // Ignore only this padding, while pngjs validates all actual chunk CRCs.
  assert(raw.subarray(end).every(byte => byte === 0), 'Unexpected content after PNG IEND');
  return PNG.sync.read(raw.subarray(0, end), { checkCRC: true });
}

function prepareOne(file, sourceRoot, outputRoot) {
  const source = posix(path.relative(sourceRoot, file));
  assert(!source.startsWith('../') && !path.isAbsolute(source), 'Unsafe source path');
  const raw = fs.readFileSync(file), sheet = decodePng(raw);
  const metadataPath = file.slice(0, -4) + '.json';
  const destination = source.slice(0, -4);
  const frames = [], files = [];
  if (!fs.existsSync(metadataPath)) {
    const output = destination + '/frame-0.png', target = path.join(outputRoot, output);
    const ink = alphaBounds(sheet);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, raw);
    const verified = decodePng(fs.readFileSync(target));
    assert(verified.width === sheet.width && verified.height === sheet.height, 'Copy size mismatch');
    const bounds = alphaBounds(verified);
    assert.deepEqual(bounds, ink, 'Copy alpha mismatch');
    files.push(output);
    frames.push({
      file: output, filename: path.basename(file), atlasFrame: { x: 0, y: 0, w: sheet.width, h: sheet.height },
      packedRect: { x: 0, y: 0, w: sheet.width, h: sheet.height },
      sourceSize: { w: sheet.width, h: sheet.height },
      spriteSourceSize: { x: 0, y: 0, w: sheet.width, h: sheet.height },
      rotated: false, trimmed: false, duration: null, inkBounds: bounds,
    });
    return { files, size: [sheet.width, sheet.height], inkBounds: unionBounds(frames), frames };
  }

  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8').replace(/^\uFEFF/, ''));
  const list = atlasFrames(metadata, path.basename(file));
  assert(list.length, 'Atlas JSON contains no frames');
  const selected = list.slice(0, 2).map(describeFrame);
  // A stable canvas preserves alignment if the first two frames have different source sizes.
  const size = {
    w: Math.max(...selected.map(f => f.sourceSize.w)),
    h: Math.max(...selected.map(f => f.sourceSize.h)),
  };
  dimensions(size, 'output size');
  selected.forEach((frame, i) => {
    const result = extractFrame(sheet, frame, size);
    const output = destination + '/frame-' + i + '.png', target = path.join(outputRoot, output);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const encoded = PNG.sync.write(result.image, { colorType: 6, inputColorType: 6, bitDepth: 8 });
    fs.writeFileSync(target, encoded);
    const verified = decodePng(fs.readFileSync(target));
    assert(verified.width === size.w && verified.height === size.h, 'Output size mismatch');
    assert(verified.data.equals(result.image.data), 'Output pixel mismatch');
    const bounds = alphaBounds(verified);
    assert.deepEqual(bounds, result.inkBounds, 'Output alpha mismatch');
    files.push(output); frames.push({ ...frame, file: output, inkBounds: bounds });
  });
  return {
    files, size: [size.w, size.h], inkBounds: unionBounds(frames), frames,
    metadata: posix(path.relative(sourceRoot, metadataPath)),
    totalFrames: list.length,
  };
}

function selfTest() {
  const png = new PNG({ width: 6, height: 6 }); png.data.fill(0);
  // A 2x3 source stored clockwise in a 3x2 packed rectangle.
  const values = [5, 3, 1, 6, 4, 2];
  values.forEach((value, i) => {
    const x = 1 + i % 3, y = 2 + Math.floor(i / 3), p = (y * png.width + x) * 4;
    png.data[p] = value; png.data[p + 3] = 255;
  });
  for (const declared of [{ x: 1, y: 2, w: 3, h: 2 }, { x: 1, y: 2, w: 2, h: 3 }]) {
    const f = describeFrame({
      frame: declared, rotated: true, trimmed: true, sourceSize: { w: 5, h: 6 },
      spriteSourceSize: { x: 2, y: 1, w: 2, h: 3 },
    }, 0);
    const out = extractFrame(png, f, { w: 5, h: 6 });
    assert.deepEqual(Array.from({ length: 6 }, (_, i) =>
      out.image.data[((1 + Math.floor(i / 2)) * 5 + 2 + i % 2) * 4]), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual(out.inkBounds, { x: 2, y: 1, w: 2, h: 3, pixels: 6 });
  }
  assert.equal(atlasFrames({ frames: { a: { frame: {} }, b: { frame: {} } } }, 'x.png').length, 2);
  assert.equal(atlasFrames({ textures: [{ image: 'x.png', frames: [{ frame: {} }] }] }, 'x.png').length, 1);
  assert.throws(() => alphaBounds(new PNG({ width: 1, height: 1 })), /no visible alpha/);
  const normal = new PNG({ width: 1, height: 2 });
  normal.data.set([9, 8, 7, 255, 6, 5, 4, 128]);
  const f = describeFrame({ frame: { x: 0, y: 0, w: 1, h: 2 } }, 0);
  assert(extractFrame(normal, f, { w: 1, h: 2 }).image.data.equals(normal.data));
  console.log('extract-media self-test passed');
}

function main() {
  if (process.argv.includes('--self-test')) return selfTest();
  const sourceRoot = path.resolve(process.argv[2] || path.join(__dirname, 'upstream-assets'));
  const outputRoot = path.resolve(process.argv[3] || path.join(__dirname, 'prepared-assets'));
  const manifestPath = path.resolve(process.argv[4] || path.join(__dirname, 'prepared-images.json'));
  const sourceDirs = ['images/pokemon', 'images/trainer'].map(p => path.join(sourceRoot, p));
  assert(sourceDirs.some(p => fs.existsSync(p)), 'No source image directories under ' + sourceRoot);
  const map = {}, errors = []; let processed = 0;
  for (const dir of sourceDirs) {
    for (const file of pngFiles(dir)) {
      const key = posix(path.relative(sourceRoot, file));
      try { map[key] = prepareOne(file, sourceRoot, outputRoot); }
      catch (error) { errors.push({ source: key, error: error.message }); }
      processed++;
      if (processed % 100 === 0) console.log('Prepared', processed, 'images, failures', errors.length);
    }
  }
  if (errors.length) {
    for (const err of errors.slice(0, 30)) console.error(err.source + ': ' + err.error);
    console.error('Extraction failed for', errors.length, 'of', processed, 'images; manifest was not replaced');
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  const temporary = manifestPath + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(map) + '\n', 'utf8');
  fs.renameSync(temporary, manifestPath);
  console.log('Prepared', processed, 'source images,', Object.values(map).reduce((n, v) => n + v.files.length, 0),
    'frames. Manifest', manifestPath);
}

module.exports = { alphaBounds, atlasFrames, describeFrame, extractFrame, prepareOne, decodePng };
if (require.main === module) main();

