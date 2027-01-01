/**
 * Prompt Workbench — Pure Template Parsing & Token Estimation Engine
 * Works in both ES Modules (Node tests) and browser environments.
 */

const VARIABLE_REGEX = /\{\{\s*([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ-]+)\s*\}\}/g;

/**
 * Extracts unique variable names in order of first appearance.
 * @param {string} template
 * @returns {string[]}
 */
export function extractVariables(template) {
  if (typeof template !== "string") return [];
  const seen = new Set();
  const ordered = [];
  for (const match of template.matchAll(VARIABLE_REGEX)) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      ordered.push(name);
    }
  }
  return ordered;
}

/**
 * Compiles a prompt template with provided variable values.
 * Missing or blank variables remain clearly marked as `{{name}}`.
 * @param {string} template
 * @param {Record<string, string>} values
 * @returns {{ output: string, missing: string[], filledCount: number, totalCount: number }}
 */
export function compileTemplate(template, values = {}) {
  const vars = extractVariables(template);
  const missing = [];
  let filledCount = 0;

  for (const v of vars) {
    const val = values[v];
    if (typeof val === "string" && val.trim().length > 0) {
      filledCount += 1;
    } else {
      missing.push(v);
    }
  }

  const output = String(template || "").replace(VARIABLE_REGEX, (raw, name) => {
    const val = values[name];
    return typeof val === "string" && val.trim().length > 0 ? val.trim() : raw;
  });

  return {
    output,
    missing,
    filledCount,
    totalCount: vars.length,
  };
}

/**
 * Provides lightweight character, word, and estimated LLM token metrics.
 * @param {string} text
 * @returns {{ chars: number, words: number, estimatedTokens: number }}
 */
export function estimateMetrics(text) {
  const normalized = String(text || "").trim();
  if (!normalized) {
    return { chars: 0, words: 0, estimatedTokens: 0 };
  }
  const chars = normalized.length;
  const words = normalized.split(/\s+/).filter(Boolean).length;
  // Practical heuristic for multilingual (TR/EN) subword tokenizers
  const estimatedTokens = Math.max(1, Math.ceil(chars / 3.8));
  return { chars, words, estimatedTokens };
}

/**
 * Formats a prompt record as portable Markdown.
 * @param {{ title: string, category: string, description?: string, template: string }} prompt
 * @param {Record<string, string>} values
 * @returns {string}
 */
export function exportPromptAsMarkdown(prompt, values = {}) {
  const { output } = compileTemplate(prompt.template, values);
  const lines = [
    `# ${prompt.title}`,
    "",
    `- **Category:** ${prompt.category}`,
    prompt.description ? `- **Description:** ${prompt.description}` : null,
    "",
    "## Compiled Prompt",
    "",
    "```text",
    output,
    "```",
    "",
  ].filter((line) => line !== null);
  return lines.join("\n");
}
