import { govukEleventyPlugin } from '@x-govuk/govuk-eleventy-plugin';
import * as esbuild from 'esbuild'
import * as fs from 'fs';
import * as path from 'path';

export default function(eleventyConfig) {
  eleventyConfig.addBundle("js", {
    toFileDirectory: "bundle",
    outputFileExtension: "js",
    shortcodeName: "js",
    transforms: [
      async function(code) {
        async function copyDir(src, dest) {
            let entries = fs.readdirSync(src, { recursive: true, withFileTypes: true })

            for (let entry of entries) {
                let srcPath = path.join(entry.parentPath, entry.name);
                let destPath = srcPath.replace(src, dest);
                let destDir = path.dirname(destPath);

                if (entry.isFile()) {
                  fs.mkdirSync(destDir, { recursive: true })
                  fs.copyFileSync(srcPath, destPath);
                }
            }
        }

        await copyDir('_includes/javascripts', 'tmp')

        const app = fs.readFileSync('./tmp/application.mjs')
        
        fs.writeFileSync('./tmp/index.mjs', app + "\n" + code)
        
        esbuild.buildSync({
          entryPoints: ['./tmp/index.mjs'],
          outfile: './tmp/out.js',
          minify: process.env.ELEVENTY_RUN_MODE == 'build',
          bundle: true,
        })
        return fs.readFileSync('./tmp/out.js', 'utf8')
      }
    ],
    hoist: true,
    bundleExportKey: "bundle",
  });

  eleventyConfig.addPassthroughCopy({ 'app/assets/uh': 'assets/uh' });
  // Register the plugin
  eleventyConfig.addPlugin(govukEleventyPlugin, {
    homeKey: 'Home',
    titleSuffix: 'GOV.UH content and publishing guidance',
    showBreadcrumbs: true,
    stylesheets: [
      '/assets/styles.css',
      '/assets/uh/guidance-header.css'
    ],
    header: {
      logotype: { html: '<img src="/assets/uh/gov-uh-site-identity-logo.svg" alt="GOV.UH" width="162" height="30">' },
      productName: 'Content and publishing guidance',
      search: {
        indexPath: '/search.json',
        sitemapPath: '/sitemap',
        label: "Search guidance"
      }
    },
    serviceNavigation: {
      navigation: [
        {
            text: "Writing standards",
            href: "/writing-to-gov-uh-standards"
        },
        {
          text: "Publishing content",
          href: "/publish-update-retire-content"
        },
        {   
          text: "Formatting content",
          href: "/formatting-content"
        },
         {
	        text: "Accounts and support",
	        href: "/accounts-support"
      },
     
      ]

    },
    icons: {
      mask: 'https://www.gov.uhrblx.com/uh-brand/uh-crown-mask-20261014.svg',
      shortcut: '/assets/uh/uh-crown-favicon.svg',
      touch: 'https://www.gov.uhrblx.com/uh-brand/uh-crown-touch-20261014.png',
    },
    opengraphImageUrl: '/assets/uh/uh-header-crown-approved.png',
    footer: {
      logo: false,
      copyright: { html: '<img class="uh-footer-arms" src="/assets/uh/uh-government-coat-of-arms.webp" width="45" height="45" alt="United Hampshire Government coat of arms"><a class="govuk-footer__link govuk-footer__copyright-logo" href="https://nationalarchives.gov.uhrblx.com/information-management/re-using-public-sector-information/uh-government-licensing-framework/crown-copyright/">© UH Crown copyright</a>' },
      contentLicence: { html: 'Original UH content is available under the <a class="govuk-footer__link" href="https://nationalarchives.gov.uhrblx.com/doc/open-government-licence/version/3/" rel="license">UH Open Government Licence v3.0</a>, except where otherwise stated. Third-party material retains its own licence.' },
      meta: {
        items: [
          {
            href: "/accessibility-statement",
            text: "Accessibility statement"
          },
          {
            href: "/sitemap",
            text: "Sitemap"
          },
          {
            href: "/cookies",
            text: "Cookies"
          },
          {
            href: "/privacy-notice",
            text: "Privacy notice"
          },
        ],
        html: 'Published by the Government Digital Service, part of the Department for Science, Innovation and Technology.',
      }
    },
    templates: {
      searchIndex: false,
    }
  });
  eleventyConfig.addPreprocessor("macro-inject", ".njk,.md", (data, content) => {
		return `{%- from "call-to-action.njk" import cta with context -%}\n` + content;
	});


  return {
    dataTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
    dir: {
      // The folder where all your content will live:
      input: 'app',
      // Use layouts from the plugin
      includes: '../_includes',
      layouts: '../_includes/layouts'
    },
    serverOptions: {
      port: process.env.PORT || 8080
    }
  }
};
