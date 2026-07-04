const express = require('express');
const compression = require('compression');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable gzip compression for all responses
app.use(compression());

// Load mock data
const mockDataPath = path.join(__dirname, 'mockData.json');
let articles = [];

try {
  articles = JSON.parse(fs.readFileSync(mockDataPath, 'utf8'));
} catch (err) {
  console.error('Error reading mockData.json:', err);
}

// Serve static files from 'public' directory with cache headers
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1d',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.svg')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  }
}));

// Read the placeholder SVG and convert to data URI for inline embedding
// This eliminates separate image requests, ensuring images render with the document
const svgPath = path.join(__dirname, 'public', 'images', 'placeholder.svg');
let placeholderDataUri = '/images/placeholder.svg'; // fallback
try {
  const svgContent = fs.readFileSync(svgPath, 'utf8');
  const svgBase64 = Buffer.from(svgContent).toString('base64');
  placeholderDataUri = `data:image/svg+xml;base64,${svgBase64}`;
} catch (err) {
  console.warn('Could not load placeholder SVG for inlining:', err.message);
}

// Helper: Generate card HTML for articles
function generateArticleCard(article) {
  return `
    <article class="article-card" data-testid="article-card-${article.id}">
      <div class="article-card-image-wrapper">
        <img 
          src="${placeholderDataUri}" 
          alt="Thumbnail for ${article.title}" 
          class="article-card-image" 
          loading="lazy" 
          width="400" 
          height="225"
        >
      </div>
      <div class="article-card-content">
        <div class="article-card-meta">
          <span>By ${article.author}</span>
          <span>•</span>
          <span>${article.date}</span>
        </div>
        <h2 class="article-card-title" data-testid="article-title-${article.id}">${article.title}</h2>
        <p class="article-card-excerpt" data-testid="article-excerpt-${article.id}">${article.excerpt}</p>
        <a href="/article/${article.id}" class="article-card-link" data-testid="article-link-${article.id}">Read full article</a>
      </div>
    </article>
  `;
}

// Redirect root to /articles
app.get('/', (req, res) => {
  res.redirect('/articles');
});

// Articles listing route
app.get('/articles', (req, res) => {
  const templatePath = path.join(__dirname, 'public', 'articles.html');
  fs.readFile(templatePath, 'utf8', (err, html) => {
    if (err) {
      return res.status(500).send('Error loading template');
    }

    const cardsHtml = articles.map(generateArticleCard).join('');
    const renderedHtml = html.replace('<!-- ARTICLES_LIST_PLACEHOLDER -->', cardsHtml);
    res.send(renderedHtml);
  });
});

// Article detail route
app.get('/article/:id', (req, res) => {
  const articleId = parseInt(req.params.id, 10);
  const article = articles.find(a => a.id === articleId);

  if (!article) {
    return res.status(404).send('Article not found');
  }

  const templatePath = path.join(__dirname, 'public', 'article-detail.html');
  fs.readFile(templatePath, 'utf8', (err, html) => {
    if (err) {
      return res.status(500).send('Error loading template');
    }

    // Format content paragraphs
    const paragraphsHtml = article.content
      .split('\n\n')
      .map(p => `<p>${p.trim()}</p>`)
      .join('');

    let renderedHtml = html
      .replace(/{{title}}/g, article.title)
      .replace(/{{author}}/g, article.author)
      .replace(/{{date}}/g, article.date)
      .replace(/{{image}}/g, article.image)
      .replace(/{{excerpt}}/g, article.excerpt)
      .replace(/{{content}}/g, paragraphsHtml);

    res.send(renderedHtml);
  });
});

// Search route
app.get('/search', (req, res) => {
  const query = (req.query.q || '').trim();
  const templatePath = path.join(__dirname, 'public', 'search.html');

  fs.readFile(templatePath, 'utf8', (err, html) => {
    if (err) {
      return res.status(500).send('Error loading template');
    }

    // Filter articles based on query (case-insensitive title or content search)
    const matchingArticles = articles.filter(article => {
      const q = query.toLowerCase();
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.content.toLowerCase().includes(q)
      );
    });

    let resultsHtml = '';
    if (matchingArticles.length > 0) {
      resultsHtml = matchingArticles.map(generateArticleCard).join('');
    } else {
      resultsHtml = `
        <div class="no-results">
          <h3>No articles found</h3>
          <p>We couldn't find any articles matching "${query}". Try different search terms.</p>
        </div>
      `;
    }

    let renderedHtml = html
      .replace(/{{query}}/g, query)
      .replace(/{{count}}/g, matchingArticles.length)
      .replace('<!-- RESULTS_LIST_PLACEHOLDER -->', resultsHtml);

    res.send(renderedHtml);
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
