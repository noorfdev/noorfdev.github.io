# Noor Fatima — Graphic Design Portfolio (`NF Design Hub`)

Official static portfolio website for **Noor Fatima** — Graphic Designer, Visual Brand Strategist, Director Media at Rise & Rights Initiatives (RRI), and Head Graphics at IUB Character Building Society (CBS).

## Included Content
- **165 Curated Graphic Design Projects** (merged & deduplicated from `PORTFOLIO DESIGN.zip` and Google Drive folders: *Client Work*, *University Work*, and *Noor Personal Work*), all optimized to fast WebP thumbnails + crisp high-resolution lightbox views.
- **9 Featured Brand & Campaign Suites** (Alexandra Roßbach, Petal & Pallette, Zainab Craft Studio, RRI × IUB CBS, *Your Beauty, Your Way* Packaging Series, Roll N Softy Ice-Cream Bar, Online Learnify Canva Workshops, NF Conceptual Photo Manipulation, and Editorial Typography Posters).
- **5 Verified Certificates of Appreciation** with high-res lightbox viewing.
- **Direct Contact & Project Brief Builder** connected to WhatsApp (`+92 327 8122439`), Email (`noorfatimadigital007@gmail.com`), and Instagram (`@nf._designhub`).
- **Light & Dark Atelier Theme Toggle**, responsive mobile drawer, instant search, discipline & collection filters, and aspect-ratio-preserving masonry + wide banner galleries.

## Preview Locally
```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

## Deploy to GitHub Pages (When Ready)
This site is 100% static with relative paths and `.nojekyll` included — no build step required:

1. Create a new repository on GitHub (e.g., `noor-fatima-portfolio` or `<username>.github.io`).
2. Push this local folder to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial Noor Fatima portfolio"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
   git push -u origin main
   ```
3. In GitHub repository **Settings → Pages**, set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`, and click **Save**.
