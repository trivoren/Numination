import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const tests = [
    { url: 'http://localhost:3000/status', expected: 404, desc: 'Main domain /status' },
    { url: 'http://localhost:3000/docs', expected: 404, desc: 'Main domain /docs' },
    { url: 'http://localhost:3000/chat', expected: 404, desc: 'Main domain /chat' },
    { url: 'http://localhost:3000/blog', expected: 404, desc: 'Main domain /blog' },
    { url: 'http://localhost:3000/', expected: 200, desc: 'Main domain landing' },
    { url: 'http://status.localhost:3000/', expected: 200, desc: 'Subdomain status' },
    { url: 'http://docs.localhost:3000/', expected: 200, desc: 'Subdomain docs' },
    { url: 'http://chat.localhost:3000/', expected: 200, desc: 'Subdomain chat' },
  ];

  const results = [];

  for (const test of tests) {
    try {
      const response = await page.goto(test.url, { waitUntil: 'networkidle', timeout: 15000 });
      const status = response?.status() || 'no response';
      const passed = status === test.expected;
      results.push({ desc: test.desc, url: test.url, expected: test.expected, actual: status, passed });
      console.log(`${passed ? '✅' : '❌'} ${test.desc}: ${status} (expected ${test.expected})`);
    } catch (e) {
      results.push({ desc: test.desc, url: test.url, expected: test.expected, actual: 'ERROR', passed: false, error: String(e) });
      console.log(`❌ ${test.desc}: ERROR - ${e}`);
    }
  }

  await browser.close();

  console.log('\n=== RESUMEN ===');
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  console.log(`${passed}/${total} tests passed`);

  return { results, passed, total };
}

run().catch(console.error);