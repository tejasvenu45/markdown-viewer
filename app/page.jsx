'use client';

import { memo, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ArrowDownToLine, Columns2, Eye, FileCode2, FileUp, PenLine } from 'lucide-react';
import { example } from './example';
import { themeStorageKey } from './theme';

const views = [
  ['edit', 'Editor', PenLine],
  ['split', 'Split', Columns2],
  ['preview', 'Preview', Eye],
];
const remarkPlugins = [remarkGfm];
const rehypePlugins = [rehypeHighlight];

function ThemePicker() {
  const [theme, setTheme] = useState('system');

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme ?? 'system');
  }, []);

  function changeTheme(event) {
    const nextTheme = event.target.value;
    setTheme(nextTheme);
    if (nextTheme === 'system') {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = nextTheme;
    }
    try {
      if (nextTheme === 'system') localStorage.removeItem(themeStorageKey);
      else localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // The current page can still change themes when storage is unavailable.
    }
  }

  return (
    <select className="theme-picker" aria-label="Color theme" value={theme} onChange={changeTheme}>
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}

const Preview = memo(function Preview({ source }) {
  if (!source.trim()) return <p className="empty">Your preview will appear here.</p>;
  return <Markdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} skipHtml>{source}</Markdown>;
});

export default function Home() {
  const [source, setSource] = useState(example);
  const [name, setName] = useState('example.md');
  const [view, setView] = useState('split');
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const readVersion = useRef(0);
  const words = source.trim() ? source.trim().split(/\s+/u).length : 0;

  async function openFile(file) {
    if (!file) return;
    const version = ++readVersion.current;
    setError('');
    if (!/\.(md|markdown|mdown|mkd|mkdn|mdx|txt)$/i.test(file.name)) {
      setError('Choose a Markdown or plain text file.');
      return;
    }
    try {
      const content = await file.text();
      if (version !== readVersion.current) return;
      setSource(content);
      setName(file.name);
    } catch {
      if (version === readVersion.current) setError('Could not read that file. Try opening it again.');
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name.replace(/\.[^.]+$/, '') + '.md';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <header className="top">
        <div className="top-inner">
          <div className="brand"><span className="mark"><FileCode2 size={22} aria-hidden="true" /></span>Folio<span className="brand-description">Markdown viewer</span></div>
          <div className="actions">
            <ThemePicker />
            <input ref={fileInput} type="file" hidden accept=".md,.markdown,.mdown,.mkd,.mkdn,.mdx,.txt"
              onChange={(event) => { openFile(event.target.files[0]); event.target.value = ''; }} />
            <button onClick={download}><ArrowDownToLine size={17} aria-hidden="true" /> Download</button>
            <button className="primary" onClick={() => fileInput.current.click()}><FileUp size={17} aria-hidden="true" /> Open file</button>
          </div>
        </div>
      </header>
      <main>
        <div className="intro">
          <h1>Markdown viewer</h1>
          <p>Paste Markdown into the editor, or open a file to see it formatted instantly.</p>
        </div>
        <section className="workspace" aria-label="Markdown workspace">
          <div className="toolbar">
            <div className="filename" title={name}><FileCode2 size={17} aria-hidden="true" /><span>{name}</span></div>
            <div className="views" role="group" aria-label="Workspace view">
              {views.map(([id, label, Icon]) => (
                <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>
                  <Icon size={15} aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className={`panels ${view}`}>
            {view !== 'preview' && (
              <section className="panel" aria-labelledby="source-label"
                onDragOver={(event) => { if (event.dataTransfer.types.includes('Files')) event.preventDefault(); }}
                onDrop={(event) => {
                  if (!event.dataTransfer.files.length) return;
                  event.preventDefault();
                  openFile(event.dataTransfer.files[0]);
                }}>
                <div className="panel-bar"><h2 id="source-label">Markdown</h2><span>Drag a file here</span></div>
                <textarea aria-labelledby="source-label" value={source} spellCheck={false}
                  onChange={(event) => { ++readVersion.current; setSource(event.target.value); }}
                  onPaste={(event) => {
                    if (name !== 'example.md' || source !== example || !event.clipboardData.getData('text/plain')) return;
                    event.preventDefault();
                    ++readVersion.current;
                    setSource(event.clipboardData.getData('text/plain'));
                    setName('untitled.md');
                  }}
                  placeholder="Write or paste Markdown here…" />
              </section>
            )}
            {view !== 'edit' && (
              <section className="panel" aria-labelledby="preview-label">
                <div className="panel-bar"><h2 id="preview-label">Preview</h2></div>
                <div className="preview" tabIndex={0} aria-label="Rendered Markdown">
                  <article><Preview source={source} /></article>
                </div>
              </section>
            )}
          </div>
          <footer className="status"><span>{words.toLocaleString('en-US')} {words === 1 ? 'word' : 'words'}</span><span>Files are read in your browser</span></footer>
        </section>
      </main>
    </>
  );
}
