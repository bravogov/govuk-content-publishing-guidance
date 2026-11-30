import test from 'node:test';
import assert from 'node:assert/strict';
import { rewriteHtml, rewriteCss } from '../script/prepare-github-pages.mjs';

const prefix = '/govuk-content-publishing-guidance';

test('Prefixes generated HTML asset and navigation attributes without changing approved text', () => {
  const original = '<link href="/assets/styles.css"><script src="/assets/application.js"></script>' +
    '<img src="/assets/uh/gov-uh-site-identity-logo.svg" alt="GOV.UH">' +
    '<a href="/writing-to-gov-uh-standards/">Writing standards</a>';
  const expected = '<link href="' + prefix + '/assets/styles.css"><script src="' +
    prefix + '/assets/application.js"></script><img src="' + prefix +
    '/assets/uh/gov-uh-site-identity-logo.svg" alt="GOV.UH"><a href="' +
    prefix + '/writing-to-gov-uh-standards/">Writing standards</a>';
  assert.equal(rewriteHtml(original), expected);
});

test('Preserves external URLs, fragments and already prefixed paths', () => {
  const input = '<a href="https://nationalarchives.gov.uhrblx.com/">National Archives</a>' +
    '<a href="#contents">Contents</a><a href="//example.org/path">Example</a>' +
    '<link href="' + prefix + '/assets/styles.css">';
  assert.equal(rewriteHtml(input), input);
});

test('Does not alter code examples or legislative source text', () => {
  const input = '<code>&lt;a href="/example"&gt;</code><p>Section 6A is preserved.</p>' +
    '<pre>href="/legal-example"</pre>';
  assert.equal(rewriteHtml(input), input);
});

test('Prefixes CSS asset URLs, preserving data and external images', () => {
  const input = 'a{background:url("/assets/uh/uh-header-crown-approved.png")}' +
    'b{background:url(data:image/png;base64,abc)}c{background:url(https://example.org/x.svg)}';
  const expected = input.replace('url("/assets/uh', 'url("' + prefix + '/assets/uh');
  assert.equal(rewriteCss(input), expected);
});

test('Rewriting twice is idempotent', () => {
  const html = '<link rel="stylesheet" href="/assets/styles.css">';
  const css = 'a{background:url(/assets/image.png)}';
  assert.equal(rewriteHtml(rewriteHtml(html)), rewriteHtml(html));
  assert.equal(rewriteCss(rewriteCss(css)), rewriteCss(css));
});

test('Rewrites source-set candidates without disturbing density descriptors', () => {
  assert.equal(
    rewriteHtml('<img srcset="/assets/a.png 1x, /assets/b.png 2x">'),
    '<img srcset=" ' + prefix + '/assets/a.png 1x, ' + prefix + '/assets/b.png 2x">'
  );
});
