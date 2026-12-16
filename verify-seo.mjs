import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const pages = [
  { slug: 'numination-que-es', name: '¿Qué es Numination?' },
  { slug: 'ia-para-programar', name: 'IA para programar' },
  { slug: 'ia-revisar-codigo', name: 'IA para revisar código' },
  { slug: 'ia-explicar-error', name: 'IA para explicar error' },
  { slug: 'ia-para-estudiar', name: 'IA para estudiar' },
  { slug: 'numination-proyectos', name: 'Proyectos con contexto' },
  { slug: 'numination-memoria', name: 'Memoria de la IA' },
  { slug: 'numination-creditos', name: 'Créditos' },
  { slug: 'numination-incognito', name: 'Modo incógnito' },
  { slug: 'numination-descargar', name: 'Descargar apps' },
];

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 667 },
];

async function run() {
  const browser = await chromium.launch();
  const results = [];

  for (const pageInfo of pages) {
    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();

      const consoleErrors = [];
      page.on('console', msg => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      page.on('pageerror', error => {
        consoleErrors.push(error.message);
      });

      const url = `http://localhost:3000/${pageInfo.slug}`;
      console.log(`\nChecking ${pageInfo.slug} at ${vp.name} (${vp.width}px)...`);

      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      } catch (e) {
        console.log(`  Failed to load: ${e.message}`);
        results.push({
          slug: pageInfo.slug,
          viewport: vp.name,
          error: e.message,
        });
        await context.close();
        continue;
      }

      // Wait for content to render
      await page.waitForTimeout(1000);

      // Check h1 count
      const h1Count = await page.locator('h1').count();

      // Get title
      const title = await page.title();

      // Get meta description
      const description = await page.getAttribute('meta[name="description"]', 'content') || '';

      // Get computed background color of body
      const bgColor = await page.evaluate(() => {
        return window.getComputedStyle(document.body).backgroundColor;
      });

      // Get word count of main content
      const wordCount = await page.evaluate(() => {
        const main = document.querySelector('main');
        if (!main) return 0;
        const text = main.innerText || '';
        return text.trim().split(/\s+/).filter(w => w.length > 0).length;
      });

      // Take screenshots for page 6 (numination-proyectos) and page 9 (numination-incognito)
      if ((pageInfo.slug === 'numination-proyectos' || pageInfo.slug === 'numination-incognito') && vp.name === 'desktop') {
        const screenshotDir = path.join(process.cwd(), 'seo-screenshots');
        if (!fs.existsSync(screenshotDir)) {
          fs.mkdirSync(screenshotDir, { recursive: true });
        }
        await page.screenshot({
          path: path.join(screenshotDir, `${pageInfo.slug}-${vp.name}.png`),
          fullPage: true,
        });
        console.log(`  Screenshot saved: ${pageInfo.slug}-${vp.name}.png`);
      }

      if ((pageInfo.slug === 'numination-proyectos' || pageInfo.slug === 'numination-incognito') && vp.name === 'mobile') {
        const screenshotDir = path.join(process.cwd(), 'seo-screenshots');
        await page.screenshot({
          path: path.join(screenshotDir, `${pageInfo.slug}-${vp.name}.png`),
          fullPage: true,
        });
        console.log(`  Screenshot saved: ${pageInfo.slug}-${vp.name}.png`);
      }

      const result = {
        slug: pageInfo.slug,
        viewport: vp.name,
        h1Count,
        title,
        titleLength: title.length,
        description,
        descriptionLength: description.length,
        wordCount,
        bgColor,
        consoleErrors: consoleErrors.length,
        errorDetails: consoleErrors,
      };

      results.push(result);

      console.log(`  h1 count: ${h1Count}`);
      console.log(`  title: "${title}" (${title.length} chars)`);
      console.log(`  description: "${description.substring(0, 80)}..." (${description.length} chars)`);
      console.log(`  word count: ${wordCount}`);
      console.log(`  bg color: ${bgColor}`);
      console.log(`  console errors: ${consoleErrors.length}`);

      await context.close();
    }
  }

  await browser.close();

  // Print summary table
  console.log('\n\n=== VERIFICATION SUMMARY ===\n');
  console.log('| Slug | Viewport | Words | Title Len | Desc Len | h1 | BG Color | Errors |');
  console.log('|------|----------|-------|-----------|----------|----|----------|--------|');
  for (const r of results) {
    const bgShort = r.bgColor || 'N/A';
    console.log(`| ${r.slug} | ${r.viewport} | ${r.wordCount} | ${r.titleLength} | ${r.descriptionLength} | ${r.h1Count} | ${bgShort} | ${r.consoleErrors} |`);
  }

  // Save results to JSON
  fs.writeFileSync(
    path.join(process.cwd(), 'seo-verification-results.json'),
    JSON.stringify(results, null, 2)
  );
  console.log('\nResults saved to seo-verification-results.json');
}

run().catch(console.error);