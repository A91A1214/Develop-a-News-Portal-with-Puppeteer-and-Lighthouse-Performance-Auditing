# Chronicle News Portal & Performance Audit Suite

A high-performance, responsive news portal built with Node.js, Express, and Vanilla HTML/CSS/JavaScript. It includes an automated performance testing suite using Puppeteer and Lighthouse to verify Core Web Vitals and accessibility budgets.

## Features

- **Articles Listing (`/articles`):** Renders a grid of 20+ news articles with lazy-loaded thumbnail images. Includes an interactive search bar.
- **Article Detail Page (`/article/:id`):** Renders the full details (500+ words, featured image, author, date) of a selected article with a navigation link back to the list.
- **Search Results (`/search`):** Displays filtered articles based on client/server-side search query matching.
- **Server-Side Rendered (SSR):** Optimized Express server serves pre-rendered HTML to eliminate client-side hydration latency.
- **Performance Optimized:** Uses local SVGs to prevent external HTTP delays, explicit image aspect-ratios to prevent Cumulative Layout Shift (CLS), and semantic clean markup for high accessibility scores.

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (v9 or higher)

### Setup & Run Server

To install dependencies and start the news portal server on `http://localhost:3000`, run:

```bash
npm install && npm start
```

Once started, the server will output `Server is running at http://localhost:3000`. You can visit:
- http://localhost:3000/articles (Listing page)
- http://localhost:3000/article/1 (Detail page)
- http://localhost:3000/search?q=quantum (Search page)

---

## Performance Testing

### Run Audits

Ensure the server is running in the background, then run the automated performance test suite in a new terminal:

```bash
npm run test:performance
```

This will launch a headless Chrome browser, run Lighthouse audits against the listing and detail pages, and output JSON reports to the `/performance-reports` directory:
- `performance-reports/articles-lighthouse.json`
- `performance-reports/article-detail-lighthouse.json`

### Budgets Documented & Met

- **Performance Score:** ≥ 85 (Targeting 100/100)
- **Accessibility Score:** ≥ 90 (Targeting 100/100)
- **Core Web Vitals:**
  - First Contentful Paint (FCP): ≤ 2.0s
  - Largest Contentful Paint (LCP): ≤ 2.5s
  - Cumulative Layout Shift (CLS): ≤ 0.1 (Guaranteed 0.0)
  - Total Blocking Time (TBT): ≤ 300ms (Guaranteed 0ms)
