/**
 * Links added to article text the first time a phrase appears. Each page is linked
 * once, never from a heading, a table heading, a sample document or another link.
 * Longer phrases come first, so "stay order" wins over "order".
 */
const PHRASES: [phrase: string, href: string][] = [
  ["case management software", "/features"],
  ["case management system", "/features"],
  ["law firm software", "/blog/best-law-firm-software-pakistan-odoo-mycase-netsuite"],
  ["practice management software", "/features/law-firm-management"],
  ["client portal", "/features/client-portal"],
  ["legal billing", "/features/legal-billing-pkr"],
  ["PKR invoices", "/features/legal-billing-pkr"],
  ["court hearings", "/features/court-hearing-diary"],
  ["hearing dates", "/features/court-hearing-diary"],
  ["cause list", "/blog/check-cause-list-online-pakistan-high-courts"],
  ["cause lists", "/blog/check-cause-list-online-pakistan-high-courts"],
  ["limitation period", "/blog/limitation-periods-pakistan-appeals-suits-table"],
  ["time limits", "/blog/limitation-periods-pakistan-appeals-suits-table"],
  ["fee agreement", "/blog/lawyer-fee-agreement-format-pakistan"],
  ["vakalatnama", "/blog/vakalatnama-pakistan-format-stamp-paper-common-mistakes"],
  ["e-filing", "/blog/e-filing-in-pakistan"],
  ["stay order", "/blog/stay-order-pakistan-temporary-injunction-procedure"],
  ["temporary injunction", "/blog/stay-order-pakistan-temporary-injunction-procedure"],
  ["legal notice", "/blog/legal-notice-pakistan-format-sample"],
  ["succession certificate", "/blog/succession-certificate-pakistan-nadra"],
  ["letter of administration", "/blog/succession-certificate-pakistan-nadra"],
  ["bounced cheque", "/blog/cheque-bounce-pakistan-489-f-procedure"],
  ["dishonoured cheque", "/blog/cheque-bounce-pakistan-489-f-procedure"],
  ["sale deed", "/blog/property-transfer-punjab-registry-mutation-tax"],
  ["registration of an FIR", "/blog/police-refuse-fir-pakistan-22-a-22-b"],
  ["register an FIR", "/blog/police-refuse-fir-pakistan-22-a-22-b"],
  ["power of attorney", "/overseas"],
  ["bail application", "/guides/criminal-bail-application-pakistan"],
  ["child custody", "/blog/child-custody-pakistan-mother-father-rights"],
  ["adopted child", "/blog/adopted-child-pakistan-law-shariah-end-relationship"],
  ["child maintenance", "/blog/maintenance-haq-mehr-pakistan-wife-children"],
  ["haq mehr", "/blog/maintenance-haq-mehr-pakistan-wife-children"],
  ["khula", "/blog/khula-pakistan-how-wife-can-file"],
  ["talaq", "/guides/how-to-file-divorce-pakistan"],
  ["company registration", "/secp-company-registration-pakistan"],
  ["bar council enrolment", "/blog/how-to-become-advocate-pakistan-bar-council-enrolment"],
];

const NO_LINKS = /^(?:a|h[1-6]|pre|th|summary|button)$/;

export function addArticleLinks(html: string, ownPath: string, maxLinks = 6): string {
  const open = PHRASES.filter(([, href]) => href !== ownPath && !html.includes(`href="${href}"`)).map(([phrase, href]) => ({
    href,
    test: new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"),
  }));
  const used = new Set<string>();
  let blocked = 0;

  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      const tag = /^<(\/?)([a-z][a-z0-9]*)\b/i.exec(part);
      if (tag) {
        if (NO_LINKS.test(tag[2].toLowerCase())) blocked += tag[1] ? -1 : 1;
        return part;
      }
      if (blocked > 0 || used.size >= maxLinks) return part;
      // One link for each stretch of text keeps paragraphs readable.
      const found = open.find(({ href, test }) => !used.has(href) && test.test(part));
      if (!found) return part;
      used.add(found.href);
      return part.replace(found.test, (match) => `<a href="${found.href}">${match}</a>`);
    })
    .join("");
}
