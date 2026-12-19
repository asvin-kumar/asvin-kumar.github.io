# asvinkumar.com

Personal site, built with [Astro](https://astro.build).

```
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/, plus the search index (Pagefind)
```

- Posts: `src/content/posts/*.md` (front matter: `title`, `date`, `tags`, private `lists`, `draft`)
- Papers: one Markdown file each in `src/content/papers/` (abstract is the body; `underReview: true` hides a paper from pages and search). Used by the home page, the CV and `/papers/<name>/`
- CV entries: `src/data/cv.json`
- Styles: `src/styles/global.css`

Content is placeholder for now.
