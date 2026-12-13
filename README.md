# Folio

Folio is a frontend-only Markdown viewer built with Next.js. Paste Markdown into the editor, open a local Markdown file, or drop one on the editor. Switch between editor, split, and preview views and download the edited source when you are done.

The preview supports GitHub-flavored Markdown, including tables, task lists, strikethrough, and autolinks, plus syntax highlighting for fenced code. The browser reads files locally and skips raw HTML in Markdown. Images referenced by URL load from their respective hosts.

## Run locally

Requires Node.js 20.9 or later.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy

```sh
npm run build
```

Publish the generated `out/` directory to a static host at the site's root. The exported app needs no backend or runtime environment variables.
