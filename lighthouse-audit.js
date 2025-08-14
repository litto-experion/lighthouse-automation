import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import fs from 'fs';


const url = 'https://experionglobal.com';


async function runLighthouse() {
  const chrome = await chromeLauncher.launch({
    headless: false
   });

  // Lighthouse options
  const options = {
    logLevel: 'info',
    output: 'html', // 'json' also works
    onlyCategories: ['performance','accessibility','best-practices','seo'],
    emulatedFormFactor: 'desktop',
    port: chrome.port,
  };

  
  const runnerResult = await lighthouse(url, options);

  const reportPath = `lighthouse-report-${options.emulatedFormFactor}.html`;
  fs.writeFileSync(reportPath, runnerResult.report);

  console.log(`Report saved`);
  console.log(`Scores (${options.emulatedFormFactor} mode):`);
  for (const category of options.onlyCategories) {
    console.log(`${category}: ${runnerResult.lhr.categories[category].score * 100}`);
  }

  await chrome.kill();
}

runLighthouse().catch(err => {
  console.error('Error running Lighthouse:', err);
});
