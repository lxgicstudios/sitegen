#!/usr/bin/env node

const { init, build, newContent, serve } = require('../src/index');

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  try {
    switch (command) {
      case 'init': {
        const name = args[1] || 'my-site';
        const templateIdx = args.indexOf('--template');
        const template = templateIdx >= 0 ? args[templateIdx + 1] : 'blog';
        const result = await init(name, { template });
        console.log(`✓ Created new ${template} site: ${result.path}`);
        console.log('\nNext steps:');
        console.log(`  cd ${name}`);
        console.log('  sitegen new post "My First Post"');
        console.log('  sitegen build');
        break;
      }
      
      case 'build': {
        const minify = args.includes('--minify');
        const result = await build({ minify });
        console.log(`✓ Built ${result.files} files to dist/`);
        break;
      }
      
      case 'new': {
        const type = args[1] || 'post';
        const title = args.slice(2).join(' ') || 'Untitled';
        const result = await newContent(type, title);
        console.log(`✓ Created new ${type}: ${result.path}`);
        break;
      }
      
      case 'serve':
      case 'dev': {
        const portIdx = args.indexOf('--port');
        const port = portIdx >= 0 ? parseInt(args[portIdx + 1]) : 3000;
        const result = await serve({ port });
        console.log(`✓ Server running at http://localhost:${result.port}`);
        break;
      }
      
      case 'help':
      case '--help':
      case '-h':
      default:
        console.log(`
sitegen - Static Site Generator CLI

Usage:
  sitegen init <name> [--template <type>]  Create new site
  sitegen build [--minify]                 Build site
  sitegen new <type> <title>               Create new content
  sitegen dev [--port <port>]              Dev server
  sitegen serve [--port <port>]            Production server

Templates: blog, docs, portfolio, minimal

Examples:
  sitegen init my-blog --template blog
  sitegen new post "Hello World"
  sitegen build --minify
  sitegen dev --port 8080
`);
    }
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();
