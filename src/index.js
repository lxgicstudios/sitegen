/**
 * sitegen - Static Site Generator
 * Build blogs, docs, portfolios from Markdown
 */

const fs = require('fs');
const path = require('path');

const TEMPLATES = {
  blog: {
    layout: '<!DOCTYPE html><html><head><title>{{title}}</title></head><body>{{content}}</body></html>',
    postTemplate: '---\ntitle: {{title}}\ndate: {{date}}\n---\n\n# {{title}}\n\nStart writing here...'
  },
  docs: {
    layout: '<!DOCTYPE html><html><head><title>{{title}} | Docs</title></head><body><nav>{{nav}}</nav>{{content}}</body></html>',
    postTemplate: '---\ntitle: {{title}}\norder: 1\n---\n\n# {{title}}\n\nDocumentation content...'
  },
  portfolio: {
    layout: '<!DOCTYPE html><html><head><title>{{title}}</title></head><body>{{content}}</body></html>',
    postTemplate: '---\ntitle: {{title}}\ndate: {{date}}\nimage: \n---\n\n# {{title}}\n\nProject description...'
  },
  minimal: {
    layout: '<!DOCTYPE html><html><head><title>{{title}}</title></head><body>{{content}}</body></html>',
    postTemplate: '---\ntitle: {{title}}\n---\n\n# {{title}}'
  }
};

function parseMarkdown(content) {
  let html = content;
  // Headers
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  // Bold and italic
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  // Paragraphs
  html = html.split('\n\n').map(p => p.trim() ? `<p>${p}</p>` : '').join('\n');
  return html;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: content };
  const meta = {};
  match[1].split('\n').forEach(line => {
    const [key, ...rest] = line.split(':');
    if (key && rest.length) meta[key.trim()] = rest.join(':').trim();
  });
  return { meta, body: match[2] };
}

async function init(name, options = {}) {
  const template = options.template || 'blog';
  const dir = path.resolve(name);
  
  fs.mkdirSync(path.join(dir, 'content', 'posts'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'content', 'pages'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'templates'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'static'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
  
  fs.writeFileSync(path.join(dir, 'site.config.js'), `module.exports = {
  title: '${name}',
  description: 'A ${template} built with sitegen',
  url: 'https://example.com',
  template: '${template}'
};`);

  fs.writeFileSync(path.join(dir, 'templates', 'default.html'), TEMPLATES[template].layout);
  
  return { success: true, path: dir };
}

async function build(options = {}) {
  const configPath = path.join(process.cwd(), 'site.config.js');
  const config = fs.existsSync(configPath) ? require(configPath) : {};
  
  const contentDir = path.join(process.cwd(), 'content');
  const distDir = path.join(process.cwd(), 'dist');
  
  if (!fs.existsSync(contentDir)) {
    throw new Error('No content directory found. Run sitegen init first.');
  }
  
  fs.mkdirSync(distDir, { recursive: true });
  
  const files = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(file => {
      const filePath = path.join(dir, file);
      if (fs.statSync(filePath).isDirectory()) walk(filePath);
      else if (file.endsWith('.md')) files.push(filePath);
    });
  };
  walk(contentDir);
  
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const { meta, body } = parseFrontmatter(content);
    const html = parseMarkdown(body);
    const title = meta.title || path.basename(file, '.md');
    
    const output = TEMPLATES[config.template || 'minimal'].layout
      .replace(/\{\{title\}\}/g, title)
      .replace(/\{\{content\}\}/g, html);
    
    const relativePath = path.relative(contentDir, file);
    const outPath = path.join(distDir, relativePath.replace('.md', '.html'));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output);
  }
  
  return { success: true, files: files.length };
}

async function newContent(type, title) {
  const template = type === 'page' ? 'pages' : 'posts';
  const dir = path.join(process.cwd(), 'content', template);
  fs.mkdirSync(dir, { recursive: true });
  
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const date = new Date().toISOString().split('T')[0];
  const content = TEMPLATES.blog.postTemplate
    .replace(/\{\{title\}\}/g, title)
    .replace(/\{\{date\}\}/g, date);
  
  const filePath = path.join(dir, `${slug}.md`);
  fs.writeFileSync(filePath, content);
  
  return { success: true, path: filePath };
}

async function serve(options = {}) {
  const http = require('http');
  const port = options.port || 3000;
  const distDir = path.join(process.cwd(), 'dist');
  
  const server = http.createServer((req, res) => {
    let filePath = path.join(distDir, req.url === '/' ? 'index.html' : req.url);
    if (!path.extname(filePath)) filePath += '.html';
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
      } else {
        res.writeHead(200);
        res.end(data);
      }
    });
  });
  
  server.listen(port);
  return { success: true, port };
}

module.exports = {
  init,
  build,
  newContent,
  serve,
  parseMarkdown,
  parseFrontmatter
};
