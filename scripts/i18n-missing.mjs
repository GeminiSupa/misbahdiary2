// Lists the English texts that have no Urdu yet: node scripts/i18n-missing.mjs [--json]
import fs from "node:fs";
import ts from "typescript";

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(path);
    else if (/\.tsx?$/.test(path) && !/database\.types|blog-posts|lib\/(ai|pdf|email|supabase|audit|i18n|server\/(notification-email|client-portal-auth))|user-manual\/page|llms/.test(path)) files.push(path);
  }
};
["app", "components", "lib", "hooks"].forEach((dir) => fs.existsSync(dir) && walk(dir));

const VISIBLE = new Set(["title", "label", "text", "description", "question", "answer", "hint", "subtitle", "message", "heading", "note", "detail", "reason", "any", "when", "desc", "category", "error", "caption", "empty", "alt", "summary", "body", "inText", "name", "city", "court", "missionName", "ahead", "fivePm", "absolute", "intro", "short", "cta", "crumb", "seoTitle", "screenAlt", "stepsTitle", "limitsTitle"]);
const isText = (text) => /[A-Za-z]{2}/.test(text) && !/^(https?:|\/|#|mailto:|@|\.)/.test(text);
const looksWritten = (text) => /^[A-Z“"]/.test(text) && !/[<>{}=]|^[A-Z_]+$|^[A-Z][a-z]+[A-Z]/.test(text);

const found = new Map();
const add = (text, file, client) => {
  if (!isText(text)) return;
  const entry = found.get(text) ?? { file, client: false, sure: false };
  entry.client ||= client;
  found.set(text, entry);
  return entry;
};

for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  // Text in lib/ can reach the browser through errors, labels and options.
  const publicPage = /\[locale\]\/(guides|features|immigration-lawyers|terms|privacy|security|overseas|secp|services|zakat|for-lawyers|\[city\]|lawyers-in|page\.tsx|contact|blog)|components\/(landing|marketing|legal|blog|seo)|CityDirectory|lib\/immigration\/guide|components\/immigration\/lawyer-search|lib\/(features|overseas|city|seo|blog)/.test(file);
  const client = /^\s*["']use client["']/.test(source) || !publicPage;
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isTypeNode(node)) return;
    if (ts.isCallExpression(node) && /^(t|tr)(\.rich|\.msg)?$/.test(node.expression.getText(tree)) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
      const entry = add(node.arguments[0].text, file, client);
      if (entry) entry.sure = true;
    } else if (ts.isStringLiteralLike(node)) {
      const parent = node.parent;
      const property = ts.isPropertyAssignment(parent) ? parent.name.getText(tree).replace(/["']/g, "") : null;
      const inList = ts.isArrayLiteralExpression(parent) && looksWritten(node.text) && !/\.(tsx)$/.test(file);
      const attribute = ts.isJsxAttribute(parent) ? parent.name.getText(tree) : null;
      if (attribute ? VISIBLE.has(attribute) : property ? VISIBLE.has(property) : inList || (looksWritten(node.text) && /\s/.test(node.text))) add(node.text, file, client);
    } else if (ts.isTemplateExpression(node) && !ts.isTaggedTemplateExpression(node.parent)) {
      const text = node.head.text + node.templateSpans.map((span, index) => `{${index}}${span.literal.text}`).join("");
      if (/^[A-Z{]/.test(text) && /[a-z]{2,} [a-z{]/.test(text) && !/[<>=]|\n/.test(text)) add(text, file, client);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
}

const load = (name) => JSON.parse(fs.readFileSync(`lib/i18n/ur/${name}.json`, "utf8"));
const ui = load("ui");
const pages = load("pages");
const missing = [...found].filter(([text, entry]) => !(text in ui) && (entry.client || !(text in pages)));
if (process.argv.includes("--json")) console.log(JSON.stringify(missing.map(([text, entry]) => ({ text, ...entry }))));
else {
  for (const [text, entry] of missing) console.log(`${entry.client ? "ui   " : "pages"} ${entry.file}: ${text}`);
  console.log(`${found.size} texts, ${missing.length} without Urdu`);
}
