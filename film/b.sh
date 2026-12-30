# يجهز film/build: الصفحة والخطوط والصور والكود (شغله من جذر المشروع)
mkdir -p film/build/live film/build/desk && cp film/index.html film/build/ && cp -r public/photo public/brand public/fonts film/build/
npx esbuild film/film.ts --bundle --format=iife --outfile=film/build/film.js --alias:@=. --log-level=error '--define:process.env.NEXT_PUBLIC_PREVIEW="0"'
