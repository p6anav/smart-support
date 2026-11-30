const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function files(directory) {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? files(file) : [file];
  });
}

// Extract component resources using the TypeScript syntax tree, not string parsing.
for (const file of files('frontend/src/app').filter(file => file.endsWith('.ts') && !file.endsWith('.spec.ts'))) {
  let source = fs.readFileSync(file, 'utf8');
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const edits = [];
  function visit(node) {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) {
      const name = node.name.text;
      if (name === 'template' && ts.isNoSubstitutionTemplateLiteral(node.initializer)) {
        const target = file.replace(/\.ts$/, '.html');
        fs.writeFileSync(target, node.initializer.text.trim() + '\n');
        edits.push({start: node.getStart(ast), end: node.end, value: `templateUrl: './${path.basename(target)}'`});
      }
      if (name === 'styles' && ts.isArrayLiteralExpression(node.initializer) && node.initializer.elements.every(ts.isStringLiteral)) {
        const target = file.replace(/\.ts$/, '.css');
        fs.writeFileSync(target, node.initializer.elements.map(value => value.text).join('\n') + '\n');
        edits.push({start: node.getStart(ast), end: node.end, value: `styleUrl: './${path.basename(target)}'`});
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  for (const edit of edits.sort((a, b) => b.start - a.start)) source = source.slice(0, edit.start) + edit.value + source.slice(edit.end);
  fs.writeFileSync(file, source);
}

const printer = ts.createPrinter({newLine: ts.NewLineKind.LineFeed});
for (const file of [...files('frontend/src'), ...files('backend/src'), ...files('backend/tests'), ...files('backend/prisma')]) {
  if (file.endsWith('.ts')) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    fs.writeFileSync(file, printer.printFile(source));
  }
}

for (const file of files('frontend/src').filter(file => file.endsWith('.css'))) {
  const source = fs.readFileSync(file, 'utf8');
  const tokens = source.match(/[^{}]+|[{}]/g) || [];
  let depth = 0; const lines = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].trim(); if (!token) continue;
    if (token === '}') { depth--; lines.push('  '.repeat(depth) + '}'); }
    else if (tokens[i + 1] === '{') {
      const indent = '  '.repeat(depth);
      if (tokens[i + 3] === '}' && !token.startsWith('@')) {
        const declarations = tokens[i + 2].trim().split(';').filter(Boolean).map(value => value.trim());
        if (declarations.length <= 4) lines.push(indent + token + ' { ' + declarations.join('; ') + '; }');
        else { lines.push(indent + token + ' {'); for (const declaration of declarations) lines.push(indent + '  ' + declaration + ';'); lines.push(indent + '}'); }
        i += 3;
      } else { lines.push(indent + token + ' {'); depth++; i++; }
    }
  }
  fs.writeFileSync(file, lines.join('\n') + '\n');
}

for (const file of files('frontend/src').filter(file => file.endsWith('.html') && !file.endsWith('index.html'))) {
  const source = fs.readFileSync(file, 'utf8');
  const lines = source.replace(/>\s*</g, '>\n<').replace(/}\s*(@(?:if|for|else|empty))/g, '}\n$1').replace(/}\s*<\//g, '}\n</').split('\n');
  let depth = 0;
  const formatted = lines.map(raw => {
    const line = raw.trim(); if (!line) return '';
    if (/^<\//.test(line)) depth = Math.max(0, depth - 1);
    const output = '  '.repeat(Math.min(depth, 6)) + line;
    const opens = (line.match(/<(?!\/|!)(?:div|section|aside|nav|header|footer|main|form|table|thead|tbody|tr|ul|ol|dialog|details)\b/g) || []).length;
    const closes = (line.match(/<\/(?:div|section|aside|nav|header|footer|main|form|table|thead|tbody|tr|ul|ol|dialog|details)>/g) || []).length;
    depth = Math.max(0, depth + opens - closes + (/^<\//.test(line) ? 1 : 0));
    return output;
  });
  fs.writeFileSync(file, formatted.join('\n').trim() + '\n');
}
console.log('Formatted TypeScript and extracted readable component resources.');
