import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'fs';
import desktopConfig from 'lighthouse/core/config/lr-desktop-config.js';

const sites = [
  'https://experionglobal.com',
  'https://wikipedia.org',
];

// Run Lighthouse with a given config and label
async function runLighthouse(url, config, label) {
  const chrome = await chromeLauncher.launch({
    headless:false
  });

  const options = {
    logLevel: 'info',
    output: ['html', 'json'],
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    port: chrome.port,
  };

  const runnerResult = await lighthouse(url, options, config);


  const safeName = url.replace(/(^\w+:|^)\/\//, '').replace(/[^a-zA-Z0-9.-]/g, '_');

  // Save reports
  const htmlReport = runnerResult.report[0];
  const jsonReport = runnerResult.report[1];

  fs.writeFileSync(`${safeName}-${label}.html`, htmlReport);
  fs.writeFileSync(`${safeName}-${label}.json`, jsonReport);

  console.log(`✅ ${label} reports saved for ${url}: ${safeName}-${label}.html & ${safeName}-${label}.json`);

  await chrome.kill();

  // Return scores
  const scores = {};
  for (const cat of options.onlyCategories) {
    scores[cat] = runnerResult.lhr.categories[cat].score * 100;
  }
  return scores;
}

(async () => {
  const results = {};

  for (const site of sites) {
    console.log(`\n🔎 Auditing ${site} ...`);

    // Mobile audit
    const mobileScores = await runLighthouse(site, null, 'mobile');

    // Desktop audit
    const desktopScores = await runLighthouse(site, desktopConfig, 'desktop');

    // Store results
    results[site] = {
      Performance: { Mobile: mobileScores.performance, Desktop: desktopScores.performance },
      Accessibility: { Mobile: mobileScores.accessibility, Desktop: desktopScores.accessibility },
      'Best Practices': { Mobile: mobileScores['best-practices'], Desktop: desktopScores['best-practices'] },
      SEO: { Mobile: mobileScores.seo, Desktop: desktopScores.seo },
    };
  }

  // Print comparison
  console.log('\n📊 Summary Comparison (Mobile vs Desktop)\n');
  for (const site of Object.keys(results)) {
    console.log(`\n🌐 ${site}`);
    console.table(results[site]);
  }
})();
