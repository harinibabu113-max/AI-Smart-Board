/**
 * exportBoardDocumentToPdf — exports all pages of the board document to PDF.
 * Uses browser's print engine in an isolated iframe with CSS page-break rules.
 * Each board page is printed on a separate page in the correct order.
 */
export function exportBoardDocumentToPdf(pages = [], documentTitle = 'AI Smart Board Session') {
  if (!pages || pages.length === 0) return;

  const title = documentTitle || 'AI Smart Board Session';
  const nowStr = new Date().toLocaleDateString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const pagesHtml = pages.map((page, idx) => {
    const pageNum = idx + 1;
    const totalPages = pages.length;
    const textContent = (page.text || '').trim();
    const hasCanvas = Boolean(page.canvasData && page.canvasData.length > 50);

    return `
      <section class="pdf-page">
        <header class="pdf-page__header">
          <div class="pdf-page__brand">
            <span class="pdf-page__logo">AI Smart Board</span>
            <span class="pdf-page__title">${escapeHtml(title)}</span>
          </div>
          <div class="pdf-page__meta">
            <span class="pdf-page__badge">Page ${pageNum} of ${totalPages}</span>
            <span class="pdf-page__date">${nowStr}</span>
          </div>
        </header>

        <div class="pdf-page__board">
          ${hasCanvas ? `<img class="pdf-page__canvas" src="${page.canvasData}" alt="Page ${pageNum} Drawing" />` : ''}
          ${textContent ? `<div class="pdf-page__text">${escapeHtml(textContent)}</div>` : (!hasCanvas ? '<div class="pdf-page__blank">(Blank Board Page)</div>' : '')}
        </div>

        <footer class="pdf-page__footer">
          <span>AI Smart Board Document · Page ${pageNum} of ${totalPages}</span>
          <span>Web Speech & Blackboard Education Suite</span>
        </footer>
      </section>
    `;
  }).join('');

  // Create isolated hidden iframe for printing
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  const printHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <title>${escapeHtml(title)} - PDF Export</title>
      <style>
        @page {
          size: A4 landscape;
          margin: 12mm;
        }
        @media print {
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          background: #ffffff;
          color: #1a1a1a;
        }
        .pdf-page {
          page-break-after: always;
          break-after: page;
          min-height: 92vh;
          display: flex;
          flex-direction: column;
          padding: 8px;
          box-sizing: border-box;
        }
        .pdf-page:last-child {
          page-break-after: auto;
          break-after: auto;
        }
        .pdf-page__header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 10px;
          border-bottom: 2px solid #2d5a3f;
          margin-bottom: 14px;
        }
        .pdf-page__brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .pdf-page__logo {
          font-weight: 800;
          font-size: 16px;
          color: #1b4d2e;
          letter-spacing: -0.02em;
        }
        .pdf-page__title {
          font-size: 13px;
          color: #4b6b55;
          font-weight: 500;
        }
        .pdf-page__meta {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .pdf-page__badge {
          background: #eaf3ed;
          color: #1b4d2e;
          font-weight: 700;
          font-size: 12px;
          padding: 4px 10px;
          border-radius: 9999px;
          border: 1px solid #b8dac5;
        }
        .pdf-page__date {
          font-size: 11px;
          color: #6b7280;
        }
        .pdf-page__board {
          flex: 1;
          background: #18231a;
          border: 3px solid #283e2d;
          border-radius: 8px;
          padding: 24px;
          color: #ffffff;
          display: flex;
          flex-direction: column;
          position: relative;
          min-height: 480px;
        }
        .pdf-page__canvas {
          max-width: 100%;
          max-height: 380px;
          object-fit: contain;
          margin-bottom: 16px;
          border-radius: 4px;
        }
        .pdf-page__text {
          font-family: "Caveat", "Comic Sans MS", "Chalkboard", cursive, sans-serif;
          font-size: 22px;
          line-height: 1.7;
          white-space: pre-wrap;
          word-break: break-word;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(0,0,0,0.4);
        }
        .pdf-page__blank {
          font-style: italic;
          color: #8da494;
          font-size: 15px;
          margin: auto;
        }
        .pdf-page__footer {
          display: flex;
          justify-content: space-between;
          padding-top: 10px;
          margin-top: 10px;
          font-size: 10px;
          color: #9ca3af;
          border-top: 1px solid #e5e7eb;
        }
      </style>
    </head>
    <body>
      ${pagesHtml}
    </body>
    </html>
  `;

  doc.open();
  doc.write(printHtml);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      console.warn('Iframe print error, falling back to window.print', e);
      window.print();
    } finally {
      setTimeout(() => {
        try {
          document.body.removeChild(iframe);
        } catch {}
      }, 60000);
    }
  }, 350);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
