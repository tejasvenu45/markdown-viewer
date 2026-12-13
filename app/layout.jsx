import './syntax.css';
import './globals.css';
import { themeStorageKey } from './theme';

export const metadata = {
  title: 'Folio — Markdown Viewer',
  description: 'Read Markdown with a live preview, right in your browser.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const theme = localStorage.getItem(${JSON.stringify(themeStorageKey)});
            if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
          } catch {}
        ` }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
