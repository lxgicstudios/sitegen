# sitegen

Static site generator CLI. Build blogs, docs, portfolios from Markdown. Zero config, deploy anywhere.

## Installation

```bash
npm install -g @lxgicstudios/sitegen
```

Or use directly:

```bash
npx @lxgicstudios/sitegen init my-blog
```

## Quick Start

```bash
# Create new site
sitegen init my-blog

# Build site
sitegen build

# Dev server with hot reload
sitegen dev
```

## Templates

| Template | Best For |
|----------|----------|
| `blog` | Personal blog |
| `docs` | Documentation |
| `portfolio` | Personal site |
| `minimal` | Bare bones |

## Commands

```bash
# Init with template
sitegen init my-site --template docs

# Add new post
sitegen new post "My First Post"

# Add new page
sitegen new page about

# Build for production
sitegen build --minify

# Preview production build
sitegen serve

# Deploy to Netlify
sitegen deploy netlify
```

## Directory Structure

```
my-site/
├── content/
│   ├── posts/
│   └── pages/
├── templates/
├── static/
└── site.config.js
```

## Features

- Markdown with frontmatter
- Syntax highlighting
- Auto-generated sitemap
- RSS feed
- SEO meta tags
- Fast builds
- Zero JavaScript by default

## Config Example

```js
// site.config.js
module.exports = {
  title: 'My Blog',
  description: 'A blog about stuff',
  url: 'https://myblog.com',
  author: 'Your Name'
}
```

## Programmatic Usage

```javascript
const { build, init, serve } = require('@lxgicstudios/sitegen');

// Initialize new site
await init('my-site', { template: 'blog' });

// Build to output directory
await build({ minify: true });

// Start dev server
await serve({ port: 3000 });
```

## Why sitegen?

- **Zero config** - Works out of the box
- **Fast builds** - Only rebuilds what changed
- **SEO ready** - Meta tags, sitemap, RSS
- **Deploy anywhere** - Static HTML output

---

**Built by [LXGIC Studios](https://lxgicstudios.com)**

🔗 [GitHub](https://github.com/lxgicstudios/sitegen) · [Twitter](https://x.com/lxgicstudios)
