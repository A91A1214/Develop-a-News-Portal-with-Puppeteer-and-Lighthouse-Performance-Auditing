const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const appUrl = 'http://localhost:3000/article/1';

  // Dynamically import Lighthouse (ES Module compatibility in CommonJS)
  const lighthouse = (await import('lighthouse')).default;

  console.log(`Starting Lighthouse audit for: ${appUrl}`);
  const { lhr } = await lighthouse(appUrl, {
    port: (new URL(browser.wsEndpoint())).port,
    output: 'json',
    logLevel: 'info',
  });

  // Ensure reports directory exists
  const reportsDir = path.join(__dirname, '..', '..', 'performance-reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  // Save report
  fs.writeFileSync(
    path.join(reportsDir, 'article-detail-lighthouse.json'),
    JSON.stringify(lhr, null, 2)
  );

  const score = lhr.categories.performance.score * 100;
  const accScore = lhr.categories.accessibility.score * 100;
  console.log(`Lighthouse scores for ${appUrl}:`);
  console.log(`- Performance: ${score}`);
  console.log(`- Accessibility: ${accScore}`);

  await browser.close();
  process.exit(0);
})().catch(err => {
  console.error('Error running detail performance audit:', err);
  process.exit(1);
});
