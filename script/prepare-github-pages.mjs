// Prepare a project-site release for GitHub Pages without changing GOV.UH's
// canonical root-path build or the approved editorial corpus.
// The site is hosted at bravogov.github.io/govuk-content-publishing-guidance/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_PREFIX = '/govuk-content-publishing-guidance';
const DEFAULT_DIR = '_site';

function prefixed(url, prefix) {
  if (!url.startsWith('/') || url.startsWith('//') || url.startsWith(prefix + '/')) return url;
  return prefix + url;
}

export function rewriteHtml(html, prefix = DEFAULT_PREFIX) {
  // Limit changes to actual HTML tags, not code examples or ordinary prose.
  return html.replace(/<[^>]+>/g, tag => {
    let result = tag.replace(/\b(href|src|action|poster|content|xlink:href)(\s*=\s*)(["'])(\/[^"']*)\3/gi,
      (whole, attribute, equals, quote, url) =>
        attribute + equals + quote + prefixed(url, prefix) + quote);
    result = result.replace(/\bsrcset(\s*=\s*)(["'])([^"']*)\2/gi, (whole, equals, quote, sources) => {
      const changed = sources.replace(/(^|,)\s*(\/[^\s,]+)/g,
        (entry, separator, url) => separator + ' ' + prefixed(url, prefix));
      return 'srcset' + equals + quote + changed + quote;
    });
    return result;
  });
}

export function rewriteCss(css, prefix = DEFAULT_PREFIX) {
  return css.replace(/url\(\s*(["']?)(\/(?!\/)[^)'"]+)\1\s*\)/gi,
    (whole, quote, url) => 'url(' + quote + prefixed(url, prefix) + quote + ')');
}

export function preparePages(root = DEFAULT_DIR, prefix = DEFAULT_PREFIX) {
  const base = path.resolve(root);
  if (!fs.statSync(base).isDirectory()) throw Error('Missing built Eleventy site');
  let htmlFiles = 0;
  let cssFiles = 0;
  let modified = 0;
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { visit(full); continue; }
      if (!entry.isFile()) continue;
      const extension = path.extname(full);
      if (extension !== '.html' && extension !== '.css') continue;
      const before = fs.readFileSync(full, 'utf8');
      const after = extension === '.html' ? rewriteHtml(before, prefix) : rewriteCss(before, prefix);
      if (before !== after) { fs.writeFileSync(full, after); modified++; }
      if (extension === '.html') htmlFiles++; else cssFiles++;
    }
  }
  visit(base);
  const home = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
  const expected = prefix + '/assets/styles.css';
  if (!home.includes(expected) || !home.includes(prefix + '/assets/uh/gov-uh-site-identity-logo.svg')) {
    throw Error('Pages release missing the correctly prefixed approved assets');
  }
  // Verify the public stylesheet, branding and script paths actually exist in the site.
  for (const relative of ['assets/styles.css', 'assets/application.js',
    'assets/uh/gov-uh-site-identity-logo.svg', 'assets/uh/uh-crown-favicon.svg',
    'assets/uh/uh-government-coat-of-arms.webp', 'assets/uh/uh-header-crown-approved.png',
    'assets/uh/guidance-header.css']) {
    if (!fs.statSync(path.join(base, relative)).isFile()) {
      throw Error('Missing essential built asset: ' + relative);
    }
  }
  // Check that no root-relative href or src remains in generated HTML tags.
  let unprefixed = 0;
  for (const relative of ['index.html']) {
    const content = fs.readFileSync(path.join(base, relative), 'utf8');
    content.replace(/<[^>]+>/g, tag => {
      if (/\b(?:href|src)=["']\/(?!\/|govuk-content-publishing-guidance\/)/i.test(tag)) unprefixed++;
      return tag;
    });
  }
  if (unprefixed) throw Error('Root-relative URLs remain on the Pages homepage');
  console.log('GOVUH_GITHUB_PAGES_PREFIX_PASS', JSON.stringify({prefix, htmlFiles, cssFiles, modified}));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  preparePages(process.argv[2] || DEFAULT_DIR, process.argv[3] || DEFAULT_PREFIX);
}
