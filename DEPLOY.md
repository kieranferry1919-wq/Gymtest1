# Deploy Iron Forge Fitness to a Real Domain

The site is fully static (HTML/CSS/JS) and is packaged for **Netlify** and **Vercel**.
Follow the steps below to go live on your own domain.

> ⚠️ Before deploying, replace every `https://www.yourgym.com` occurrence with your real domain:
> - `index.html` → `canonical`, `og:url`, `og:image`
> - `robots.txt` → `Sitemap:` line
> - `sitemap.xml` → `<loc>`

---

## Option A — Netlify

### 1. Via Git (recommended, auto-deploys on every push)
1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. Go to **Netlify → Add new site → Import an existing project**.
3. Pick the repo. Build settings are read from `netlify.toml`:
   - **Build command:** _(empty)_
   - **Publish directory:** `.`
4. Click **Deploy**. You'll get a `*.netlify.app` URL.

### 2. One-click CLI deploy (no Git)
```bash
npm i -g netlify-cli
netlify login
netlify deploy --prod --dir .
```

### 3. Add your real domain
- **Site settings → Domain management → Add a domain**.
- Point DNS at Netlify:
  - **Apex (`yourgym.com`)** → A record `75.119.208.96`
  - **WWW (`www.yourgym.com`)** → CNAME `apex-loadbalancer.netlify.com`
- Enable **HTTPS** (free Let's Encrypt cert, auto-provisioned).
- Set the primary domain to `www.yourgym.com` and redirect apex → www.

---

## Option B — Vercel

### 1. Via Git
1. Push this folder to a Git repo.
2. **Vercel → Add New → Project**, import the repo.
3. Settings are read from `vercel.json` — Framework Preset: **Other**, Output: `.`.
4. **Deploy**. You'll get a `*.vercel.app` URL.

### 2. One-click CLI deploy
```bash
npm i -g vercel
vercel login
vercel --prod
```

### 3. Add your real domain
- **Project → Settings → Domains → Add**.
- Vercel gives exact DNS records (usually a CNAME to `cname.vercel-dns.com` for www,
  and A `76.76.21.21` for apex).
- SSL is automatic.

---

## Files in this package

| File | Purpose |
|------|---------|
| `index.html` | Main page (edit copy/branding here) |
| `style.css` | Theme & layout (change `--accent` for brand color) |
| `script.js` | Nav toggle, form handler, footer year |
| `404.html` | Custom not-found page |
| `robots.txt` | Search engine rules (set sitemap URL) |
| `sitemap.xml` | SEO sitemap (set your domain) |
| `netlify.toml` | Netlify build + headers + redirects |
| `vercel.json` | Vercel build + headers |
| `package.json` | `npm run dev` / deploy scripts |

---

## Local preview
```bash
python3 -m http.server 8080      # then open http://localhost:8080
# or
npm run dev
```

## Checklist before launch
- [ ] Replace `yourgym.com` in `index.html`, `robots.txt`, `sitemap.xml`
- [ ] Swap Unsplash placeholder images for real gym photos (or generate with AI)
- [ ] Add a real `og-image.jpg` (1200×630) for social shares
- [ ] Connect the trial form to email/backend (Formspree, Netlify Forms, or API)
- [ ] Add Google Analytics / Meta Pixel (optional)
- [ ] Verify HTTPS + www-redirect works
