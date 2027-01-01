# Prompt Workbench (`{{}}`)

**Sıfır bağımlılıklı, çift dilli (TR/EN) AI Prompt Stüdyosu** · **Zero-dependency, bilingual (TR/EN) AI Prompt Studio**

<p>
  <a href="https://byahmetcoskun.github.io/prompt-workbench/">
    <img src="https://img.shields.io/badge/Canlı%20Demo%20%2F%20Live%20Demo-GitHub%20Pages-BC4B2A?style=flat-square" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/Dependencies-0-1D5851?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/License-MIT-171614?style=flat-square" alt="MIT License" />
</p>

---

## 🇹🇷 Türkçe

**Prompt Workbench**, sık kullandığınız yapay zeka istemlerini (`prompt`) `{{değişken}}` sözdizimiyle şablonlaştırmanızı, değişkenleri canlı form üzerinden doldurmanızı, tahmini token sayısını görmenizi ve derlenmiş çıktıyı tek tıkla kopyalayıp **Markdown** veya **JSON** olarak dışa aktarmanızı sağlar.

### Özellikler
- **Otomatik `{{değişken}}` Algılama:** Türkçe karakterler dahil (`{{çıktı_dili}}`, `{{hedef_kitle}}`) tüm yer tutucuları algılar ve canlı giriş alanları oluşturur.
- **Canlı Önizleme & Token Tahmini:** Eksik değişkenleri vurgular; kelime, karakter ve tahmini LLM token sayısını anlık hesaplar.
- **TR / EN Arayüz + Açık / Koyu Tema:** Tarayıcı içinde kurulumsuz çalışır; şablonlarınızı `localStorage` üzerinde saklar.
- **Modüler & Testli Motor:** Saf ES modülü (`src/template-engine.js`) ve yerleşik Node.js birim testleri (`npm test`).

### Hızlı Başlangıç
```bash
git clone https://github.com/byahmetcoskun/prompt-workbench.git
cd prompt-workbench
npm test
# Herhangi bir statik sunucuyla açın / Serve locally:
python3 -m http.server 8080
```

---

## 🇬🇧 English

**Prompt Workbench** is a lightweight, zero-dependency studio for organizing reusable AI prompt templates with `{{variable}}` placeholders, filling variables through a live form, tracking estimated tokens, and exporting compiled prompts to **Markdown** or **JSON**.

### Highlights
- **Automatic `{{variable}}` Detection:** Parses placeholders (including Unicode/Turkish identifiers) in order and builds live input fields.
- **Real-Time Preview & Token Estimator:** Highlights unfilled variables and shows character, word, and estimated token counts.
- **Bilingual (TR/EN) & Theme-Aware UI:** Runs directly in the browser with local persistence—no build step required.
- **Pure Testable Engine:** Reusable ES module (`src/template-engine.js`) verified with Node's built-in test runner (`npm test`).

### Programmatic Usage
```js
import { compileTemplate, estimateMetrics } from "./src/template-engine.js";

const result = compileTemplate("Review {{file}} focusing on {{focus}}.", {
  file: "auth.ts",
  focus: "edge cases",
});

console.log(result.output);
console.log(estimateMetrics(result.output));
```
