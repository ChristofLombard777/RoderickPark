#!/usr/bin/env node
// Image optimizer for Roderick Park Landing Page
// Generates WebP (and optional AVIF) responsive variants and a manifest used at runtime
// Usage: node optimize-images.mjs [--avif]

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fg from 'fast-glob';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = __dirname;
const imagesDir = path.join(projectRoot, 'images');
const outputWebpDir = path.join(imagesDir, 'optimized', 'webp');
const outputAvifDir = path.join(imagesDir, 'optimized', 'avif');
const makeAvif = process.argv.includes('--avif');

const SIZES = [480, 768, 1024, 1280, 1600, 2048];
const QUALITY_WEBP = 80;
const QUALITY_AVIF = 50;

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

function withExt(file, ext) {
  const { name } = path.parse(file);
  return `${name}.${ext}`;
}

function outPath(baseOutDir, relInput, size, ext) {
  const dir = path.join(baseOutDir, path.dirname(relInput));
  const base = withExt(path.basename(relInput, path.extname(relInput)) + `-w${size}`, ext);
  return path.join(dir, base);
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

async function optimizeOne(fileRel, manifest) {
  const absIn = path.join(imagesDir, fileRel);
  const img = sharp(absIn);
  const meta = await img.metadata();
  const origWidth = meta.width || 0;
  const sizes = SIZES.filter(w => origWidth <= 0 || w <= origWidth).length ? SIZES.filter(w => origWidth <= 0 || w <= origWidth) : [origWidth || 1024];

  const webpOutputs = [];
  await Promise.all(sizes.map(async (w) => {
    const out = outPath(outputWebpDir, fileRel, w, 'webp');
    await ensureDir(path.dirname(out));
    await sharp(absIn).resize({ width: w, withoutEnlargement: true }).webp({ quality: QUALITY_WEBP }).toFile(out);
    webpOutputs.push({ path: toPosix(path.relative(projectRoot, out)), w });
  }));

  const avifOutputs = [];
  if (makeAvif) {
    await Promise.all(sizes.map(async (w) => {
      const out = outPath(outputAvifDir, fileRel, w, 'avif');
      await ensureDir(path.dirname(out));
      await sharp(absIn).resize({ width: w, withoutEnlargement: true }).avif({ quality: QUALITY_AVIF }).toFile(out);
      avifOutputs.push({ path: toPosix(path.relative(projectRoot, out)), w });
    }));
  }

  const key = toPosix(path.join('images', fileRel)); // match HTML src paths like "images/hero-aerial.jpg"
  manifest[key] = { webp: webpOutputs, ...(makeAvif ? { avif: avifOutputs } : {}) };
}

async function main() {
  try {
    const entries = await fg(['**/*.{jpg,jpeg,png}'], { cwd: imagesDir, dot: false, onlyFiles: true, caseSensitiveMatch: false });
    if (!entries.length) {
      console.log('No images found under images/. Nothing to optimize.');
      return;
    }
    await ensureDir(outputWebpDir);
    if (makeAvif) await ensureDir(outputAvifDir);

    const manifest = {};
    let done = 0;
    for (const rel of entries) {
      await optimizeOne(rel, manifest);
      done++;
      if (done % 5 === 0) console.log(`Optimized ${done}/${entries.length} images...`);
    }

    const manifestPath = path.join(imagesDir, 'manifest.json');
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
    console.log(`\nWrote manifest: ${toPosix(path.relative(projectRoot, manifestPath))}`);
    console.log(`Optimized ${done} images. WebP output directory: ${toPosix(path.relative(projectRoot, outputWebpDir))}`);
    if (makeAvif) console.log(`AVIF output directory: ${toPosix(path.relative(projectRoot, outputAvifDir))}`);
    console.log('Done.');
  } catch (err) {
    console.error('Optimization failed:', err);
    process.exit(1);
  }
}

main();
