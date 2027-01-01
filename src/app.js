import {
  compileTemplate,
  estimateMetrics,
  exportPromptAsMarkdown,
  extractVariables,
} from "./template-engine.js";

const STORAGE_KEY = "byahmetcoskun_prompt_workbench_v1";

const STARTER_PROMPTS = [
  {
    id: "code-review-tr",
    title: "Kıdemli Kod İnceleme (TR)",
    category: "Engineering",
    description: "Pull request veya fonksiyon incelemesi için yapılandırılmış şablon.",
    template:
      "Kıdemli bir {{rol}} olarak aşağıdaki {{dil}} kodunu incele.\n\nOdak noktaları:\n1. Okunabilirlik ve bakım kolaylığı\n2. Performans veya kenar durum (edge-case) riskleri\n3. {{öncelik}} açısından somut iyileştirme önerileri\n\nÇıktıyı kısa maddeler ve düzeltilmiş kod örneğiyle paylaş:\n\n```{{dil}}\n{{kod}}\n```",
    sampleValues: {
      rol: "Frontend Mimarı",
      dil: "TypeScript",
      öncelik: "hata yönetimi ve erişilebilirlik",
      kod: "export const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);",
    },
  },
  {
    id: "linkedin-post-tr",
    title: "LinkedIn Proje Duyurusu (TR)",
    category: "Writing",
    description: "Açık kaynak veya ürün duyurusu için akıcı gönderi taslağı.",
    template:
      "{{hedef_kitle}} için {{proje_adı}} hakkında dikkat çekici bir LinkedIn paylaşımı yaz.\n\n- Ton: {{ton}}\n- Temel fayda: {{temel_fayda}}\n- Çağrı (CTA): Okuyucuları geri bildirim vermeye davet et.\n- Uzunluk: Maksimum 180 kelime, en fazla 5 etiket.",
    sampleValues: {
      hedef_kitle: "yazılım geliştiriciler ve ürün yöneticileri",
      proje_adı: "Prompt Workbench",
      ton: "samimi, teknik ama anlaşılır",
      temel_fayda: "prompt şablonlarını değişkenlerle hızlıca yönetip ekipçe paylaşabilmek",
    },
  },
  {
    id: "arch-design-en",
    title: "System Architecture Brief (EN)",
    category: "Engineering",
    description: "Structured architecture proposal with trade-offs and risks.",
    template:
      "Act as a Staff Systems Architect. Design a clean architecture for {{system_name}}.\n\nConstraints:\n- Expected scale: {{scale}}\n- Primary stack: {{stack}}\n- Key priority: {{priority}}\n\nProvide: (1) High-level components, (2) Data flow, (3) Top 3 trade-offs, and (4) Recommended MVP rollout plan.",
    sampleValues: {
      system_name: "Bilingual Documentation Search",
      scale: "50k monthly visitors",
      stack: "Static frontend + lightweight edge search",
      priority: "sub-100ms latency and low maintenance",
    },
  },
  {
    id: "doc-summary-en",
    title: "Executive Document Synthesizer (EN)",
    category: "Analysis",
    description: "Convert long notes or RFCs into clear decisions and action items.",
    template:
      "Summarize the following {{doc_type}} for {{audience}} in {{output_language}}.\n\nStructure your response as:\n- 3-sentence TL;DR\n- Key decisions\n- Open risks & next actions\n\nSource text:\n{{source_text}}",
    sampleValues: {
      doc_type: "engineering RFC",
      audience: "product and engineering leads",
      output_language: "English",
      source_text: "Paste meeting notes or RFC content here...",
    },
  },
];

const UI_COPY = {
  tr: {
    brandSub: "TR/EN AI Prompt Stüdyosu · byahmetcoskun",
    library: "Şablon Kütüphanesi",
    newBtn: "Yeni",
    searchPlaceholder: "Şablon ara...",
    exportJson: "JSON Kütüphanesi İndir",
    editor: "Şablon Düzenleyici",
    duplicate: "Çoğalt",
    del: "Sil",
    title: "Başlık",
    category: "Kategori",
    template: "Prompt Şablonu",
    varHint: "İpucu: Dinamik alan oluşturmak için {{değişken_adı}} sözdizimini kullanın.",
    variables: "Algılanan Değişkenler",
    clearVars: "Değerleri Temizle",
    noVars: "Bu şablonda henüz {{değişken}} bulunmuyor. Metin içine {{konu}} gibi bir alan ekleyin.",
    preview: "Canlı Çıktı",
    tokens: "~Token",
    words: "Kelime",
    chars: "Karakter",
    copy: "Promptu Kopyala",
    exportMd: ".md İndir",
    themeLight: "Açık Tema",
    themeDark: "Koyu Tema",
    copied: "Derlenmiş prompt panoya kopyalandı!",
    exported: "Dosya indirildi!",
    newTitle: "Yeni Prompt Şablonu",
    newBody: "{{rol}} olarak {{konu}} hakkında kısa ve yapılandırılmış bir rehber hazırla.",
    varsUnit: "değişken",
    readyLabel: "Hazır",
    missingLabel: "eksik",
    cannotDeleteLast: "En az bir şablon kalmalıdır.",
  },
  en: {
    brandSub: "TR/EN AI Prompt Studio · byahmetcoskun",
    library: "Template Library",
    newBtn: "New",
    searchPlaceholder: "Search templates...",
    exportJson: "Export JSON Library",
    editor: "Template Editor",
    duplicate: "Duplicate",
    del: "Delete",
    title: "Title",
    category: "Category",
    template: "Prompt Template",
    varHint: "Tip: Use {{variable_name}} syntax anywhere to create live input fields.",
    variables: "Detected Variables",
    clearVars: "Clear Values",
    noVars: "No {{variables}} detected yet. Add placeholders like {{topic}} in the template.",
    preview: "Compiled Output",
    tokens: "~Tokens",
    words: "Words",
    chars: "Chars",
    copy: "Copy Prompt",
    exportMd: "Export .md",
    themeLight: "Light Theme",
    themeDark: "Dark Theme",
    copied: "Compiled prompt copied to clipboard!",
    exported: "File downloaded!",
    newTitle: "Untitled Prompt Template",
    newBody: "Act as a {{role}} and write a concise guide about {{topic}}.",
    varsUnit: "vars",
    readyLabel: "Ready",
    missingLabel: "missing",
    cannotDeleteLast: "Keep at least one template in the library.",
  },
};

const state = {
  lang: "tr",
  theme: "light",
  prompts: loadPrompts(),
  activeId: null,
  search: "",
  valuesByPrompt: {},
};

state.activeId = state.prompts[0].id;
for (const p of state.prompts) {
  state.valuesByPrompt[p.id] = { ...(p.sampleValues || {}) };
}

function loadPrompts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to defaults
  }
  return structuredClone(STARTER_PROMPTS);
}

function savePrompts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prompts));
  } catch {
    // Ignore private mode errors
  }
}

const $ = (id) => document.getElementById(id);

let toastTimer;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
}

function getActivePrompt() {
  return state.prompts.find((p) => p.id === state.activeId) || state.prompts[0];
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderChrome() {
  const t = UI_COPY[state.lang];
  document.documentElement.lang = state.lang;
  document.documentElement.setAttribute("data-theme", state.theme);

  $("lang-tr").classList.toggle("is-active", state.lang === "tr");
  $("lang-en").classList.toggle("is-active", state.lang === "en");
  $("theme-label").textContent = state.theme === "dark" ? t.themeLight : t.themeDark;

  $("brand-sub").textContent = t.brandSub;
  $("lbl-library").textContent = t.library;
  $("lbl-new").textContent = t.newBtn;
  $("library-search").placeholder = t.searchPlaceholder;
  $("lbl-export-json").textContent = t.exportJson;
  $("lbl-editor").textContent = t.editor;
  $("duplicate-btn").textContent = t.duplicate;
  $("delete-btn").textContent = t.del;
  $("lbl-title").textContent = t.title;
  $("lbl-category").textContent = t.category;
  $("lbl-template").textContent = t.template;
  $("lbl-var-hint").textContent = t.varHint;
  $("lbl-variables").textContent = t.variables;
  $("clear-vars-btn").textContent = t.clearVars;
  $("lbl-preview").textContent = t.preview;
  $("lbl-tokens").textContent = t.tokens;
  $("lbl-words").textContent = t.words;
  $("lbl-chars").textContent = t.chars;
  $("lbl-copy").textContent = t.copy;
  $("lbl-export-md").textContent = t.exportMd;
}

function renderLibrary() {
  const list = $("template-list");
  const t = UI_COPY[state.lang];
  const q = state.search.trim().toLowerCase();

  const visible = state.prompts.filter((p) => {
    if (!q) return true;
    return `${p.title} ${p.category} ${p.template}`.toLowerCase().includes(q);
  });

  list.innerHTML = visible
    .map((p) => {
      const vars = extractVariables(p.template);
      return `
        <button type="button" class="template-item ${p.id === state.activeId ? "is-active" : ""}" data-id="${escapeHtml(p.id)}">
          <span class="template-item-title">${escapeHtml(p.title)}</span>
          <span class="template-item-meta">
            <span>${escapeHtml(p.category)}</span>
            <span>${vars.length} ${escapeHtml(t.varsUnit)}</span>
          </span>
        </button>
      `;
    })
    .join("");
}

function renderEditor() {
  const active = getActivePrompt();
  $("input-title").value = active.title;
  $("input-category").value = active.category;
  $("input-template").value = active.template;
  renderVariablesForm();
  renderCompiledPreview();
}

function renderVariablesForm() {
  const active = getActivePrompt();
  const vars = extractVariables(active.template);
  const values = state.valuesByPrompt[active.id] || {};
  const form = $("variables-form");
  const t = UI_COPY[state.lang];

  if (vars.length === 0) {
    form.innerHTML = `<p class="hint-text" style="grid-column: 1 / -1;">${escapeHtml(t.noVars)}</p>`;
    return;
  }

  form.innerHTML = vars
    .map(
      (name) => `
      <div>
        <label class="field-label" for="var-${escapeHtml(name)}">
          <span class="var-badge">{{${escapeHtml(name)}}}</span>
        </label>
        <input
          type="text"
          id="var-${escapeHtml(name)}"
          class="field-input"
          data-var-name="${escapeHtml(name)}"
          value="${escapeHtml(values[name] || "")}"
          placeholder="${escapeHtml(name)}..."
        />
      </div>
    `
    )
    .join("");
}

function renderCompiledPreview() {
  const active = getActivePrompt();
  const values = state.valuesByPrompt[active.id] || {};
  const compiled = compileTemplate(active.template, values);
  const metrics = estimateMetrics(compiled.output);
  const t = UI_COPY[state.lang];

  $("metric-tokens").textContent = String(metrics.estimatedTokens);
  $("metric-words").textContent = String(metrics.words);
  $("metric-chars").textContent = String(metrics.chars);

  const pill = $("completion-pill");
  if (compiled.missing.length === 0) {
    pill.textContent = `${compiled.filledCount}/${compiled.totalCount} · ${t.readyLabel}`;
    pill.classList.remove("is-pending");
  } else {
    pill.textContent = `${compiled.missing.length} ${t.missingLabel}`;
    pill.classList.add("is-pending");
  }

  // Highlight any remaining unfilled {{var}} tokens
  const safeHtml = escapeHtml(compiled.output).replace(
    /\{\{\s*([a-zA-Z0-9_çğıöşüÇĞİÖŞÜ-]+)\s*\}\}/g,
    '<span class="missing-token">{{$1}}</span>'
  );
  $("compiled-preview").innerHTML = safeHtml;
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function bindEvents() {
  $("lang-tr").addEventListener("click", () => {
    state.lang = "tr";
    renderChrome();
    renderLibrary();
    renderVariablesForm();
    renderCompiledPreview();
  });

  $("lang-en").addEventListener("click", () => {
    state.lang = "en";
    renderChrome();
    renderLibrary();
    renderVariablesForm();
    renderCompiledPreview();
  });

  $("theme-btn").addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    renderChrome();
  });

  $("library-search").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderLibrary();
  });

  $("template-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-id]");
    if (!btn) return;
    state.activeId = btn.dataset.id;
    renderLibrary();
    renderEditor();
  });

  $("input-title").addEventListener("input", (e) => {
    const active = getActivePrompt();
    active.title = e.target.value;
    savePrompts();
    renderLibrary();
  });

  $("input-category").addEventListener("change", (e) => {
    const active = getActivePrompt();
    active.category = e.target.value;
    savePrompts();
    renderLibrary();
  });

  $("input-template").addEventListener("input", (e) => {
    const active = getActivePrompt();
    active.template = e.target.value;
    savePrompts();
    renderLibrary();
    renderVariablesForm();
    renderCompiledPreview();
  });

  $("variables-form").addEventListener("input", (e) => {
    const input = e.target.closest("[data-var-name]");
    if (!input) return;
    const active = getActivePrompt();
    state.valuesByPrompt[active.id] = state.valuesByPrompt[active.id] || {};
    state.valuesByPrompt[active.id][input.dataset.varName] = input.value;
    renderCompiledPreview();
  });

  $("clear-vars-btn").addEventListener("click", () => {
    const active = getActivePrompt();
    state.valuesByPrompt[active.id] = {};
    renderVariablesForm();
    renderCompiledPreview();
  });

  $("new-prompt-btn").addEventListener("click", () => {
    const t = UI_COPY[state.lang];
    const id = `prompt-${Date.now()}`;
    state.prompts.unshift({
      id,
      title: t.newTitle,
      category: "Engineering",
      description: "",
      template: t.newBody,
      sampleValues: {},
    });
    state.valuesByPrompt[id] = {};
    state.activeId = id;
    savePrompts();
    renderLibrary();
    renderEditor();
  });

  $("duplicate-btn").addEventListener("click", () => {
    const active = getActivePrompt();
    const id = `prompt-${Date.now()}`;
    const copy = structuredClone(active);
    copy.id = id;
    copy.title = `${active.title} (Copy)`;
    state.prompts.unshift(copy);
    state.valuesByPrompt[id] = { ...(state.valuesByPrompt[active.id] || {}) };
    state.activeId = id;
    savePrompts();
    renderLibrary();
    renderEditor();
  });

  $("delete-btn").addEventListener("click", () => {
    if (state.prompts.length <= 1) {
      showToast(UI_COPY[state.lang].cannotDeleteLast);
      return;
    }
    state.prompts = state.prompts.filter((p) => p.id !== state.activeId);
    state.activeId = state.prompts[0].id;
    savePrompts();
    renderLibrary();
    renderEditor();
  });

  $("copy-compiled-btn").addEventListener("click", async () => {
    const active = getActivePrompt();
    const { output } = compileTemplate(active.template, state.valuesByPrompt[active.id] || {});
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = output;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    showToast(UI_COPY[state.lang].copied);
  });

  $("export-md-btn").addEventListener("click", () => {
    const active = getActivePrompt();
    const md = exportPromptAsMarkdown(active, state.valuesByPrompt[active.id] || {});
    const slug = active.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "prompt";
    downloadFile(`${slug}.md`, md, "text/markdown;charset=utf-8");
    showToast(UI_COPY[state.lang].exported);
  });

  $("export-json-btn").addEventListener("click", () => {
    const json = JSON.stringify(state.prompts, null, 2);
    downloadFile("prompt-workbench-library.json", json, "application/json;charset=utf-8");
    showToast(UI_COPY[state.lang].exported);
  });
}

renderChrome();
renderLibrary();
renderEditor();
bindEvents();
