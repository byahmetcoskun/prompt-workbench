import assert from "node:assert/strict";
import test from "node:test";
import {
  compileTemplate,
  estimateMetrics,
  exportPromptAsMarkdown,
  extractVariables,
} from "../src/template-engine.js";

test("extractVariables returns unique ordered variable names including Turkish characters", () => {
  const tpl = "Merhaba {{isim}}, {{konu}} hakkında {{isim}} için {{çıktı_dili}} özet yaz.";
  assert.deepEqual(extractVariables(tpl), ["isim", "konu", "çıktı_dili"]);
});

test("compileTemplate substitutes provided values and tracks missing variables", () => {
  const tpl = "Act as a {{role}}. Review this {{language}} code focusing on {{focus}}.";
  const res = compileTemplate(tpl, {
    role: "Senior Engineer",
    language: "TypeScript",
    focus: "   ",
  });

  assert.equal(
    res.output,
    "Act as a Senior Engineer. Review this TypeScript code focusing on {{focus}}."
  );
  assert.deepEqual(res.missing, ["focus"]);
  assert.equal(res.filledCount, 2);
  assert.equal(res.totalCount, 3);
});

test("estimateMetrics calculates word, char, and token counts", () => {
  assert.deepEqual(estimateMetrics(""), { chars: 0, words: 0, estimatedTokens: 0 });
  const sample = "Clean architecture improves maintainability.";
  const m = estimateMetrics(sample);
  assert.equal(m.words, 4);
  assert.equal(m.chars, sample.length);
  assert.ok(m.estimatedTokens >= 10);
});

test("exportPromptAsMarkdown produces structured Markdown with compiled prompt", () => {
  const md = exportPromptAsMarkdown(
    {
      title: "Code Review",
      category: "Engineering",
      description: "Structured review checklist",
      template: "Review {{file}} for {{goal}}.",
    },
    { file: "app.js", goal: "readability" }
  );
  assert.match(md, /# Code Review/);
  assert.match(md, /Review app\.js for readability\./);
});
