# 📄 reportcraft

> Generates PDF and Markdown reports from JSON data using flexible templates.

[![CI](https://img.shields.io/github/actions/workflow/status/yourusername/reportcraft/ci.yml?style=for-the-badge)](https://github.com/yourusername/reportcraft/actions)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](./LICENSE)
[![Codespace Ready](https://img.shields.io/badge/Codespace-Ready-green?style=for-the-badge&logo=github)](https://codespaces.new/yourusername/reportcraft)

---

## 🚀 What is reportcraft?

`reportcraft` turns JSON data and Markdown templates into polished reports — Markdown for docs, HTML for sharing, or terminal output for quick reads. No heavy dependencies, no PDF renderer needed.

```bash
reportcraft generate report.template.md --data data.json
reportcraft generate --data metrics.json --format html --out report.html
reportcraft generate --data sales.json --format terminal
reportcraft list-templates
reportcraft demo
```

## ✨ Features
- 📋 Handlebars-style template engine
- 📊 Auto-generates tables from JSON arrays
- 📈 Inline ASCII charts from numeric data
- 📄 Markdown, HTML, and terminal output
- 🗂️ Template library with starter templates
- 🔢 Built-in formatters: currency, dates, percentages
- 🎨 Syntax-highlighted code blocks in HTML output

## 📋 Template Example
```markdown
# {{title}} Report — {{date}}

## Summary
Total Revenue: **{{formatCurrency revenue}}**
Growth: {{growth}}% vs last period

## Top Products
{{table products columns="name,units,revenue"}}

## Monthly Trend
{{chart monthly_sales type="bar" x="month" y="revenue"}}
```

## 🏆 Achievement Scripts
```bash
bash scripts/setup.sh && bash scripts/unlock-all.sh
```

## 🤝 Contributing
See [CONTRIBUTING.md](./CONTRIBUTING.md)
