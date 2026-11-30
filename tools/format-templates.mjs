import fs from 'node:fs';
import path from 'node:path';
import {HtmlParser} from '@angular/compiler';
const parser = new HtmlParser();
const voidTags = new Set(['input','br','hr','img','meta','link','area','base','col','embed','param','source','track','wbr']);
function format(node, depth) {
  const indent = '  '.repeat(depth);
  const kind = node.constructor.name;
  if (kind === 'Text') {
    const text = node.sourceSpan.toString().trim();
    return text ? [indent + text] : [];
  }
  if (kind === 'Comment') return [indent + node.sourceSpan.toString()];
  if (kind === 'Element') {
    const open = node.startSourceSpan.toString().trim();
    if (voidTags.has(node.name) || open.endsWith('/>')) return [indent + open];
    const close = node.endSourceSpan?.toString().trim() || `</${node.name}>`;
    if (node.children.every(child => child.constructor.name === 'Text')) {
      const text = node.children.map(child => child.sourceSpan.toString().trim()).join(' ');
      return [indent + open + text + close];
    }
    return [indent + open, ...node.children.flatMap(child => format(child, depth + 1)), indent + close];
  }
  if (kind === 'Block') return [indent + node.startSourceSpan.toString().trim(), ...node.children.flatMap(child => format(child, depth + 1)), indent + '}'];
  // Preserve any uncommon syntax verbatim instead of guessing its serialization.
  return [indent + node.sourceSpan.toString().trim()];
}
function walk(directory) {
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (file.endsWith('.html')) {
      const result = parser.parse(fs.readFileSync(file, 'utf8'), file, {tokenizeBlocks: true});
      if (result.errors.length) throw Error(file + ': ' + result.errors.join('\n'));
      fs.writeFileSync(file, result.rootNodes.flatMap(node => format(node, 0)).join('\n') + '\n');
    }
  }
}
walk('frontend/src/app');
