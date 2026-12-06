// Tiny, safe markdown renderer (escapes all HTML first). No dependencies.
(function (g) {
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inline(s) {
    // s is already escaped
    const codes = [];
    s = s.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[+i] + '</code>');
    return s;
  }
  function table(lines) {
    const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
    let h = '<table><thead><tr>' + cells(lines[0]).map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>';
    for (const l of lines.slice(2)) h += '<tr>' + cells(l).map(c => '<td>' + c + '</td>').join('') + '</tr>';
    return h + '</tbody></table>';
  }
  function render(src) {
    if (!src) return '';
    const lines = esc(src.replace(/\r\n?/g, '\n')).split('\n');
    let out = '', i = 0, para = [];
    const flush = () => { if (para.length) { out += '<p dir="auto">' + inline(para.join('<br>')) + '</p>'; para = []; } };
    while (i < lines.length) {
      let l = lines[i];
      let m;
      if ((m = l.match(/^\s*```\s*([\w+-]*)/))) {
        flush();
        const buf = []; i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out += '<pre><code' + (m[1] ? ' data-lang="' + m[1] + '"' : '') + '>' + buf.join('\n') + '</code></pre>';
        continue;
      }
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { flush(); const n = Math.min(m[1].length + 1, 4); out += `<h${n} dir="auto">${inline(m[2])}</h${n}>`; i++; continue; }
      if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(l)) { flush(); out += '<hr>'; i++; continue; }
      if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        flush(); const t = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) t.push(lines[i++]);
        out += table(t); continue;
      }
      if (/^\s*&gt;\s?/.test(l)) {
        flush(); const q = [];
        while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) q.push(lines[i++].replace(/^\s*&gt;\s?/, ''));
        out += '<blockquote dir="auto">' + render(q.join('\n').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/&amp;/g, '&')) + '</blockquote>';
        continue;
      }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
        flush();
        const ordered = /^\s*\d+[.)]/.test(l);
        const items = [];
        while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
          let item = lines[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, '');
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) item += '<br>' + lines[i++].trim();
          items.push(item);
        }
        const tag = ordered ? 'ol' : 'ul';
        out += `<${tag} dir="auto">` + items.map(it => '<li>' + inline(it) + '</li>').join('') + `</${tag}>`;
        continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      para.push(l); i++;
    }
    flush();
    return out;
  }
  g.renderMarkdown = render;
})(typeof window !== 'undefined' ? window : globalThis);
