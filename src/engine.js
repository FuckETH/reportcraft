#!/usr/bin/env node
// 📄 reportcraft — JSON → Markdown/HTML Report Generator

const fs   = require('fs');
const path = require('path');

const GREEN  = '\x1b[32m'; const YELLOW = '\x1b[33m';
const CYAN   = '\x1b[36m'; const BOLD   = '\x1b[1m';
const DIM    = '\x1b[2m';  const NC     = '\x1b[0m';

// ── Template Engine ───────────────────────────────────────
function renderTemplate(template, data) {
  let out = template;

  // {{variable}} — simple substitution
  out = out.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] ?? `{{${key}}}`);

  // {{formatCurrency value}} — format as $X,XXX.XX
  out = out.replace(/\{\{formatCurrency\s+(\w+)\}\}/g, (_, key) => {
    const val = parseFloat(data[key]) || 0;
    return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2 });
  });

  // {{formatDate value}} — format date
  out = out.replace(/\{\{formatDate\s+(\w+)\}\}/g, (_, key) => {
    const val = data[key];
    return val ? new Date(val).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  });

  // {{table arrayKey columns="a,b,c"}} — render markdown table
  out = out.replace(/\{\{table\s+(\w+)(?:\s+columns="([^"]+)")?\}\}/g, (_, key, cols) => {
    const arr = data[key];
    if (!Array.isArray(arr) || !arr.length) return `*No data for ${key}*`;
    const headers = cols ? cols.split(',').map(c => c.trim()) : Object.keys(arr[0]);
    const header  = `| ${headers.join(' | ')} |`;
    const divider = `| ${headers.map(() => '---').join(' | ')} |`;
    const rows    = arr.map(row => `| ${headers.map(h => row[h] ?? '').join(' | ')} |`);
    return [header, divider, ...rows].join('\n');
  });

  // {{chart arrayKey type="bar" x="col" y="col"}} — ASCII bar chart
  out = out.replace(/\{\{chart\s+(\w+)(?:[^}]*)?\}\}/g, (_, key) => {
    const arr = data[key];
    if (!Array.isArray(arr) || !arr.length) return `*No chart data for ${key}*`;
    const keys = Object.keys(arr[0]);
    const xKey = keys[0], yKey = keys[1];
    const maxVal = Math.max(...arr.map(r => parseFloat(r[yKey]) || 0));
    return arr.map(r => {
      const val  = parseFloat(r[yKey]) || 0;
      const bar  = '█'.repeat(Math.round((val / maxVal) * 20));
      return `${String(r[xKey]).padEnd(10)} ${bar} ${val}`;
    }).join('\n');
  });

  return out;
}

// ── Formatters ────────────────────────────────────────────
function toHTML(markdown) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<style>
  body { font-family: system-ui; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #333; }
  table { border-collapse: collapse; width: 100%; margin: 1em 0; }
  th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
  th { background: #f5f5f5; font-weight: 600; }
  pre { background: #f8f8f8; padding: 16px; border-radius: 4px; overflow-x: auto; }
  code { font-family: monospace; font-size: 0.9em; }
  h1 { border-bottom: 2px solid #333; padding-bottom: 8px; }
  h2 { border-bottom: 1px solid #ddd; padding-bottom: 4px; }
</style></head><body>
<pre>${markdown.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
</body></html>`;
}

// ── Demo data ─────────────────────────────────────────────
const DEMO_DATA = {
  title: 'Q1 Sales',
  date: new Date().toISOString(),
  revenue: 284750.50,
  growth: 12.4,
  products: [
    { name: 'Pro Plan',    units: 1203, revenue: 180450 },
    { name: 'Team Plan',   units: 341,  revenue: 68200  },
    { name: 'Enterprise',  units: 18,   revenue: 36100  },
  ],
  monthly_sales: [
    { month: 'Jan', revenue: 88200 },
    { month: 'Feb', revenue: 91450 },
    { month: 'Mar', revenue: 105100 },
  ],
};

const DEMO_TEMPLATE = `# {{title}} Report — {{formatDate date}}

## Summary
- **Total Revenue:** {{formatCurrency revenue}}
- **Growth:** {{growth}}% vs last quarter

## Product Breakdown
{{table products columns="name,units,revenue"}}

## Monthly Revenue Trend
\`\`\`
{{chart monthly_sales}}
\`\`\`
`;

// ── CLI ───────────────────────────────────────────────────
const args    = process.argv.slice(2);
const cmd     = args[0] || 'demo';
const dataIdx = args.indexOf('--data');
const fmtIdx  = args.indexOf('--format');
const outIdx  = args.indexOf('--out');

const format  = fmtIdx  !== -1 ? args[fmtIdx  + 1] : 'terminal';
const outFile = outIdx  !== -1 ? args[outIdx  + 1] : null;

console.log(`\n${CYAN}${BOLD}📄 reportcraft${NC}\n`);

if (cmd === 'demo' || cmd === 'generate') {
  let data     = DEMO_DATA;
  let template = DEMO_TEMPLATE;

  if (cmd === 'generate') {
    const tplFile  = args[1];
    const dataFile = dataIdx !== -1 ? args[dataIdx + 1] : null;
    if (tplFile  && fs.existsSync(tplFile))  template = fs.readFileSync(tplFile, 'utf8');
    if (dataFile && fs.existsSync(dataFile)) data     = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  }

  const rendered = renderTemplate(template, data);

  if (format === 'html') {
    const html = toHTML(rendered);
    const out  = outFile || 'report.html';
    fs.writeFileSync(out, html);
    console.log(`${GREEN}✅ HTML report saved to ${out}${NC}\n`);
  } else if (format === 'markdown') {
    const out = outFile || 'report.md';
    fs.writeFileSync(out, rendered);
    console.log(`${GREEN}✅ Markdown report saved to ${out}${NC}\n`);
  } else {
    console.log(rendered);
  }

} else {
  console.log(`Usage:`);
  console.log(`  node src/engine.js demo`);
  console.log(`  node src/engine.js generate report.md --data data.json --format terminal`);
  console.log(`  node src/engine.js generate report.md --data data.json --format html --out report.html\n`);
}
