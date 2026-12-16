# CV Portfolio — Phùng Thế Danh (Andrew)

Portfolio phong cách vũ trụ: Vite + React + TypeScript, GSAP ScrollTrigger, Lenis smooth scroll. Font: Unbounded, Manrope, JetBrains Mono (@fontsource, có tiếng Việt).

```bash
npm install
npm run dev      # http://localhost:5173/CV-portfolio/
npm run build    # xuất ra dist/
```

## Cấu trúc
- `src/App.tsx` — khung trang, gắn nền + Hero + các section CV
- `src/lib/smoothScroll.ts` — Lenis đồng bộ với GSAP ScrollTrigger
- `src/styles/global.css` — token màu, font, reset
- `src/space/` — nền sao WebGL (cố định)
- `src/hero/` — màn mở đầu lỗ đen
- `src/sections/`, `src/data/cv.ts` — nội dung CV

## Deploy
Push lên `main` sẽ tự build và deploy GitHub Pages (Settings → Pages → Source: **GitHub Actions**).
