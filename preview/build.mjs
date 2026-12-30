// يجمع نفس المكونات بملف HTML واحد ينفتح بدون سيرفر
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('preview/build', { recursive: true });
const js = (await build({ entryPoints: ['preview/entry.tsx'], bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic', charset: 'utf8', alias: { '@': process.cwd() }, define: { 'process.env.NEXT_PUBLIC_PREVIEW': '"1"', 'process.env.NODE_ENV': '"production"' } })).outputFiles[0].text;
execFileSync('npx', ['@tailwindcss/cli', '-i', 'app/globals.css', '-o', 'preview/build/s.css', '--minify'], { stdio: 'pipe' });
const mime = { woff2: 'font/woff2', webp: 'image/webp', png: 'image/png' };
const inline = (s) => s.replace(/\/(fonts|news|brand|photo)\/[\w-]+\.(woff2|webp|png)/g, (p, _d, e) => `data:${mime[e]};base64,${readFileSync('public' + p).toString('base64')}`);
const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>نموذج مقترح غير رسمي</title><style>${inline(readFileSync('preview/build/s.css', 'utf8'))}</style></head><body><div id="root"></div><script>${inline(js).replace(/<\/script/g, '<\\/script')}</script></body></html>`;
writeFileSync('alkafeel-preview.html', html);
console.log('alkafeel-preview.html', (html.length / 1e6).toFixed(2), 'MB');
