import 'highlight.js/styles/github.css';
import './globals.css';

export const metadata = {
  title: 'Folio — Markdown Viewer',
  description: 'Read Markdown with a live preview, right in your browser.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
