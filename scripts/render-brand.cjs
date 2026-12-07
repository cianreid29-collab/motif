// Build-time only. Uses Playwright and a local Chromium to rasterise the SVGs.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const directory = path.resolve(__dirname, '../assets/brand');

async function main() {
  const browser = await chromium.launch({
    ...(process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {}),
  });
  try {
    const page = await browser.newPage();
    const [logo, icon, symbol, animation] = await Promise.all(
      ['motif-logo.svg', 'motif-icon.svg', 'motif-symbol.svg', 'intro.css']
        .map(name => fs.readFile(path.join(directory, name), 'utf8'))
    );
    const selection = '<g id="selection" opacity="0"><path d="M226 501h572" stroke="#7739aa" stroke-width="3"/><rect x="287" y="371" width="450" height="260" rx="28" fill="#8225ce" fill-opacity=".29" stroke="#d678ff" stroke-width="4"/><path d="M287 415v173m450-173v173" stroke="#e8a4ff" stroke-width="7" stroke-linecap="round"/></g>';
    await fs.writeFile(path.join(directory, 'motif-intro.svg'), logo
      .replace('</defs>', '</defs>\n<style>' + animation + '</style>')
      .replace('<g id="bars" fill="#fff">', selection + '\n  <g id="bars" fill="#fff">'));
    const busy = '<style>path { transform-origin: center; animation: beat .8s ease-in-out infinite alternate; } @keyframes beat { from { transform: scaleY(.55) } to { transform: scaleY(1.05) } } @media (prefers-reduced-motion: reduce) { path { animation: none } }</style>';
    await fs.writeFile(path.join(directory, 'motif-busy.svg'), symbol.replace('</defs>', '</defs>' + busy));
    await fs.writeFile(path.join(directory, 'favicon.svg'), symbol);
    await fs.writeFile(path.join(directory, 'motif-brand.js'),
      '// Generated from motif-symbol.svg. Kept inline in exported HTML.\nwindow.motifSymbolURI = ' +
      JSON.stringify('data:image/svg+xml,' + encodeURIComponent(symbol)) + ';\n');
    const render = async (svg, size, name, css = '') => {
      await page.setViewportSize({width: size, height: size});
      await page.setContent('<style>html,body{margin:0;width:100%;height:100%}svg{display:block;width:100%;height:100%}' +
        css + '</style>' + svg);
      await page.screenshot({path: path.join(directory, name), omitBackground: true});
    };
    await render(logo, 4096, 'motif-logo.png');
    await render(icon, 4096, 'motif-icon.png');
    await render(icon, 192, 'pwa-192.png');
    await render(icon, 512, 'pwa-512.png');
    await render(icon, 512, 'pwa-maskable.png',
      'html{background:#19092e}svg{width:64%;height:64%;margin:18%}');
    await render(symbol, 256, 'symbol-256.png');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
