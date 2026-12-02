#!/usr/bin/env node
// The weight of the context a run loaded: from the trace of each run (kept with --keep-temp),
// what every tool answered and how large, which answers of the Magma server were read, and the
// size of the context turn after turn. It measures whether the layers of Magma (design language,
// patterns, blocks, layouts, the usage files) reach the agent in pieces of the right size: the
// same choice made with fewer tokens read, or a choice lost when an answer is too large.
//
// Usage: node projects/claude-plugin/evals/_context.mjs <result.json>... [--out <dir>]
// Writes <dir>/context.json (one line per run) and <dir>/context.md, or prints the table.
//
// Sizes: characters of each tool result, and tokens estimated as characters / 4 (a rough rate
// for English prose and markup; the usage the model reports, where the trace carries it, is the
// exact count of the context, turn by turn).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
const out = outIndex >= 0 ? path.resolve(args[outIndex + 1]) : null;
const inputs = args.filter((_, i) => outIndex < 0 || (i !== outIndex && i !== outIndex + 1));

const textOf = (content) =>
  typeof content === 'string'
    ? content
    : Array.isArray(content)
      ? content.map((c) => (c.type === 'text' ? c.text : c.type === 'image' ? '[image]' : JSON.stringify(c))).join('\n')
      : JSON.stringify(content ?? '');

// What a call asked, in a few words: the id of the pattern and the values of its situation, the
// guide and its section, the tag. The situation is what tells a layout asked whole from one asked
// for a narrow window (room narrow, #1624).
function argOf(name, input = {}) {
  const keys = ['id', 'pattern', 'guide', 'section', 'tag', 'name', 'need', 'query', 'file_path', 'pattern_id'];
  const parts = keys.filter((k) => input[k] !== undefined).map((k) => `${k}=${String(input[k]).slice(0, 60)}`);
  if (input.situation && typeof input.situation === 'object')
    parts.push(`situation=${Object.entries(input.situation).map(([k, v]) => `${k}:${v}`).join(',')}`);
  return parts.join(' ') || Object.keys(input).slice(0, 3).join(',');
}

async function readTrace(file) {
  const calls = new Map();
  const results = [];
  const turns = [];
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    if (!line.trim()) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      continue;
    }
    const m = msg.message ?? msg;
    const content = Array.isArray(m.content) ? m.content : [];
    if ((msg.type ?? m.role) === 'assistant') {
      const u = m.usage;
      if (u) turns.push((u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0));
      for (const c of content) if (c.type === 'tool_use') calls.set(c.id, { name: c.name, input: c.input });
    }
    for (const c of content) {
      if (c.type !== 'tool_result') continue;
      const call = calls.get(c.tool_use_id) ?? { name: '?', input: {} };
      const chars = textOf(c.content).length;
      results.push({ tool: call.name.replace(/^mcp__plugin_magma_magma__/, 'magma:'), arg: argOf(call.name, call.input), chars });
    }
  }
  return { calls: calls.size, results, turns };
}

const rows = [];
for (const input of inputs) {
  const data = JSON.parse(await readFile(input, 'utf8'));
  for (const c of data.cases) {
    for (const [arm, runs] of Object.entries(c.arms)) {
      for (const [i, run] of runs.entries()) {
        if (!run.tracePath || !existsSync(run.tracePath)) {
          rows.push({ input: path.basename(input), case: c.name, arm, run: i + 1, missing: true });
          continue;
        }
        const t = await readTrace(run.tracePath);
        const byTool = {};
        for (const r of t.results) byTool[r.tool] = (byTool[r.tool] ?? 0) + r.chars;
        // Whether the layers were reached at all: the skill ui loaded, patterns and guides asked.
        const asked = (tool) => t.results.filter((r) => r.tool === tool).map((r) => r.arg);
        const total = t.results.reduce((s, r) => s + r.chars, 0);
        rows.push({
          input: path.basename(input),
          model: data.suite?.modelOverride ?? '',
          case: c.name,
          arm,
          run: i + 1,
          passed: run.passed,
          toolCalls: t.calls,
          resultChars: total,
          resultTokensEst: Math.round(total / 4),
          peakContext: t.turns.length ? Math.max(...t.turns) : null,
          lastContext: t.turns.at(-1) ?? null,
          byTool,
          skills: asked('Skill'),
          patterns: asked('magma:get_pattern'),
          guides: asked('magma:get_guide'),
          largest: [...t.results].sort((a, b) => b.chars - a.chars).slice(0, 8),
        });
      }
    }
  }
}

const k = (n) => (n == null ? '-' : `${Math.round(n / 100) / 10}k`);
const list = (xs) => (xs.length ? xs.map((x) => x.replace(/^(id|guide|skill|name|pattern)=/, '')).join(', ') : 'none');
const lines = [
  '| Result | Case | Run | Passed | Calls | Skill | get_pattern | get_guide | Tool results (est. tokens) | Peak context (tokens) | Magma answers, largest first |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows.map((r) =>
    r.missing
      ? `| ${r.input} | ${r.case} | ${r.run} | | | | | | no trace kept | | |`
      : `| ${r.input} | ${r.case} | ${r.run} | ${r.passed ? 'yes' : 'no'} | ${r.toolCalls} | ${list(r.skills)} | ${list(r.patterns)} | ${list(r.guides)} | ${k(r.resultTokensEst)} | ${k(r.peakContext)} | ${r.largest
          .filter((x) => x.tool.startsWith('magma:'))
          .slice(0, 4)
          .map((x) => `${x.tool.slice(6)} ${x.arg} ${k(x.chars / 4)}`)
          .join('; ')} |`,
  ),
];
const md = lines.join('\n') + '\n';
if (out) {
  await mkdir(out, { recursive: true });
  await writeFile(path.join(out, 'context.json'), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  await writeFile(path.join(out, 'context.md'), md);
}
console.log(md);
