# 3bridges — FTL site redesign

A static redesign of [3bridges.org.uk](https://www.3bridges.org.uk/) (FTL — For Truth & Life). Plain HTML/CSS/JS, no build step.

## Pages
- `index.html` — homepage
- `works.html` — Our Works; filter with `?c=watch|stories|books|health|growth|…` and search with `?q=`
- `post.html?p=<slug>` — article / video page
- `reading.html` — Online Reading Together (session dates are calculated weekly in UK time)
- `membership.html` — plans

Shared header, footer and helpers live in `site.js`; styles in `styles.css` (homepage) and `pages.css` (inner pages).

## Run locally
```bash
python3 -m http.server 4173
```

## Refresh post data
`data.js` is a snapshot of posts from the live site (first page of each blog category). To refresh it:
```bash
python3 -I scripts/scrape.py data.js
```
Then rebuild the sitemap, which lists the public pages and every post in `data.js`:
```bash
npm run sitemap
```
Images and videos are still loaded from Wix.
