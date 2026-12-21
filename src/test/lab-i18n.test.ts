import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { translate } from "@/lib/lab-i18n";
import { TRANSLATIONS } from "@/lib/lab-translations";

const labSources = [
  "src/lib/lab-content.ts",
  ...readdirSync("src/components/lab")
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => `src/components/lab/${name}`),
];

function collectSourceText() {
  const texts = new Set<string>();
  for (const path of labSources) {
    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest);
    const visit = (node: ts.Node) => {
      if (
        (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateLiteralToken(node)) &&
        /\p{Script=Cyrillic}/u.test(node.text)
      ) {
        texts.add(node.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return texts;
}

describe("Lab translations", () => {
  it("covers every Russian source string in Kazakh and English with matching placeholders", () => {
    const sourceText = collectSourceText();
    expect(Object.keys(TRANSLATIONS).sort()).toEqual([...sourceText].sort());
    const placeholders = (text: string) => text.match(/\{\w+\}/g)?.sort() ?? [];
    for (const [source, row] of Object.entries(TRANSLATIONS)) {
      expect(row.kk.trim(), source).not.toBe("");
      expect(row.en.trim(), source).not.toBe("");
      expect(row.en, source).not.toMatch(/\p{Script=Cyrillic}/u);
      expect(placeholders(row.kk), source).toEqual(placeholders(source));
      expect(placeholders(row.en), source).toEqual(placeholders(source));
    }
  });

  it.each(["kk", "en"] as const)("does not fall back to Russian for %s", (lang) => {
    expect(() => translate(lang, "Строка без перевода")).toThrow(/Missing/);
    expect(translate(lang, "G1/S")).toBe("G1/S");
    expect(translate(lang, "Этап {a} из {b}", { a: 3, b: 9 })).not.toMatch(/[{}]/);
  });
});
