import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/** Web-only root document. Opts out of browser "dark mode for websites" (Samsung Internet, Chrome force-dark) so every phone shows the same colours. */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en" style={{ colorScheme: 'only light' }}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="color-scheme" content="only light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="theme-color" content="#1F9AA3" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: 'html,body{background-color:#1F9AA3;color-scheme:only light;}' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
