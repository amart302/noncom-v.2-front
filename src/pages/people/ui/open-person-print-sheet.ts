import { createElement } from 'react';
import { createRoot } from 'react-dom/client';

import { PrintPage, type PrintSheet } from './person-print-sheet';
import sheetStylesUrl from './person-print-sheet.css?url&no-inline';

export const openPersonPrintSheet = (sheet: PrintSheet) => {
  const page = window.open('about:blank', '_blank');
  if (!page) return false;

  page.opener = null;
  const target = page.document;
  target.documentElement.lang = 'ru';
  target.title = sheet.title;
  const viewport = target.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  const stylesheet = target.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL(sheetStylesUrl, window.location.href).href;
  target.head.append(viewport, stylesheet);

  const root = createRoot(target.body);
  root.render(createElement(PrintPage, { sheet, onPrint: () => page.print() }));
  page.addEventListener('pagehide', (event) => {
    if (!event.persisted) root.unmount();
  });
  return true;
};
