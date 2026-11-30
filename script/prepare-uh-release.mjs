// Release packaging for the native upstream Eleventy build.
// Retains GOV.UK open-source implementation but never publishes UK identity assets.
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.resolve('_site');
const nationalArms = path.join(root, 'assets/uh/uh-government-coat-of-arms.webp');
const armsSHA = createHash('sha256').update(fs.readFileSync(nationalArms)).digest('hex');
if (armsSHA !== '66cd5d449026855d0eb6308e1f62787be6cf90748b22da3194b22d5734de5644') throw Error('Unverified UH national arms');
const wordmark = fs.readFileSync(path.join(root, 'assets/uh/gov-uh-site-identity-logo.svg'), 'utf8');
if (!wordmark.includes('href="data:image/png;base64,')) throw Error('Header crown must be embedded in the GOV.UH mark');
const cssPath = path.join(root, 'assets/styles.css');
const css = fs.readFileSync(cssPath, 'utf8');
const ukCrest = '/assets/images/govuk-crest.svg';
const occurrences = css.split(ukCrest).length - 1;
// The pinned GOV.UK Eleventy build emits three crest background references.
// Some pinned build environments duplicate those three rules (six total).
// Enforce only those two audited layouts so an unknown upstream change fails.
if (occurrences !== 3 && occurrences !== 6) throw Error('Unexpected upstream crest CSS: ' + occurrences);
// The pinned upstream stylesheet contains two non-reusable GOV.UK Transport
// font-face rules (four file references) and other Transport declarations.
// Remove the font declarations, use a system font and retain the exact crest gate.
const restrictedFaces = css.match(/@font-face\{[^}]*\}/g) || [];
// Arial output has no restricted font faces; a pinned legacy output may retain two.
// All other font-face layouts and any residual Transport/font asset links still fail.
if (restrictedFaces.length !== 0 && (restrictedFaces.length !== 2 ||
    !restrictedFaces.every(face => face.includes('GDS Transport') && face.includes('/assets/fonts/')))) {
  throw Error('Unexpected GOV.UK font declarations: ' + restrictedFaces.length);
}
const safeCss = css.replace(/@font-face\{[^}]*\}/g, '')
  .replaceAll('"GDS Transport"', 'Arial')
  .replaceAll("'GDS Transport'", 'Arial')
  .replaceAll(ukCrest, '/assets/uh/uh-header-crown-approved.png');
if (/GDS Transport|\/assets\/fonts\//.test(safeCss)) throw Error('Restricted font still referenced');
fs.writeFileSync(cssPath, safeCss);
const manifestPath = path.join(root, 'assets/manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify({
  name: 'GOV.UH content and publishing guidance',
  short_name: 'GOV.UH guidance',
  icons: [
    { src: 'uh/uh-header-crown-approved.png', type: 'image/png', sizes: 'any' },
    { src: 'uh/gov-uh-site-identity-logo.svg', type: 'image/svg+xml', sizes: 'any', purpose: 'monochrome' }
  ]
}, null, 2) + '\n');
const all = [];
function visit(dir) {
  for (const f of fs.readdirSync(dir, {withFileTypes:true})) {
    const p = path.join(dir,f.name);
    if (f.isDirectory()) visit(p);
    else all.push(p);
  }
}
visit(root);
for (const f of all.filter(f => f.endsWith('.html') || f.endsWith('.css') || f.endsWith('manifest.json'))) {
  const body = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.html') && body.includes('<footer') && !body.includes('/assets/uh/uh-government-coat-of-arms.webp')) throw Error('Approved footer arms missing from ' + f);
  if (body.includes('/assets/uh/uh-footer-coat-of-arms.webp')) throw Error('Lord Lieutenant footer asset must not appear in ' + f);
  if (/guidance\.publishing\.service\.gov\.uk|surveys\.publishing\.service\.gov\.uk|\/assets\/images\/govuk-crest\.svg|govuk-footer__crown[\s\S]{0,300}govuk-crest\.svg|GDS Transport/.test(body))
    throw Error('UK identity or service reference in ' + f);
}
fs.rmSync(path.join(root,'assets/uh/uh-footer-coat-of-arms.webp'),{force:true});
for (const item of ['images','fonts']) fs.rmSync(path.join(root,'assets',item),{recursive:true,force:true});
console.log('UH_RELEASE_ASSETS_PASS: original UK icons and restricted font files excluded; approved identity used');