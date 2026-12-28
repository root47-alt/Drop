/**
 * One picture of any page. It needs the development server (npm run dev):
 *
 *   node tools/shot.mjs <picture.png> "?table=7&visit=1" [width height] [milliseconds to wait]
 *   node tools/shot.mjs <picture.png> "lab.html?hands=chin"
 */
import { BASE, listen, openBrowser, ready } from './browser.mjs';

const [picture, address, width = '1920', height = '1080', wait = '0'] = process.argv.slice(2);

const browser = await openBrowser();
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });
listen(page, console.log);
await page.goto(`${BASE}/${address}`, { waitUntil: 'load' });
await ready(page);
await page.waitForTimeout(Number(wait));
await page.screenshot({ path: picture });
await browser.close();
