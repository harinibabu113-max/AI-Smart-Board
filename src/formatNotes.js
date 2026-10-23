/**
 * Helper utilities for cleaning and rendering exam-friendly study notes.
 * Converts raw Markdown or unstructured text into clean study notes without raw symbols.
 */

/**
 * Strips raw Markdown symbols (#, ##, **, *, __, backticks) and standardizes
 * bullet points to Unicode '• ' for clean text storage and display.
 *
 * @param {string} raw
 * @returns {string}
 */
export function cleanStudyNotes(raw) {
  if (typeof raw !== 'string') return '';

  return raw
    // Convert CRLF to LF
    .replace(/\r\n/g, '\n')
    // Strip code blocks wrappers if any
    .replace(/```[a-z]*\n?/gi, '')
    // Strip markdown headings (e.g. '# Heading', '### Subheading')
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
    // Strip bold and bold-italic markdown markers: '***text***', '**text**', '___text___', '__text__'
    .replace(/\*{2,3}(.*?)\*{2,3}/g, '$1')
    .replace(/_{2,3}(.*?)_{2,3}/g, '$1')
    // Strip single italic markdown markers: '*text*', '_text_'
    .replace(/(^|[^\*])\*(?!\*)([^\*\n]+?)\*(?!\*)/g, '$1$2')
    .replace(/(^|[^_])_(?!_)([^_\n]+?)_(?!_)/g, '$1$2')
    // Convert markdown bullets (* item, - item, + item) to '• item'
    .replace(/^[ \t]*[\*\-\+][ \t]+/gm, '• ')
    // Ensure existing bullet points have consistent spacing
    .replace(/^[ \t]*•[ \t]*/gm, '• ')
    // Strip backticks
    .replace(/`+/g, '')
    // Strip horizontal rules
    .replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, '')
    // Collapse excess newlines to at most 2
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts cleaned study notes text into structured HTML elements with
 * headings, subheadings, paragraphs, and bullet lists for the green blackboard.
 *
 * @param {string} text
 * @returns {string} HTML string
 */
export function formatStudyNotesHtml(text) {
  if (!text || !text.trim()) return '';

  const cleaned = cleanStudyNotes(text);
  const lines = cleaned.split('\n');
  let html = '';
  let inList = false;

  const closeList = () => {
    if (inList) {
      html += '</ul>';
      inList = false;
    }
  };

  let isFirstLine = true;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      closeList();
      continue;
    }

    // Bullet point detection
    if (trimmed.startsWith('•') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) {
        html += '<ul class="board-text-list">';
        inList = true;
      }
      const itemText = trimmed.replace(/^[•\-\*]\s*/, '');
      html += `<li class="board-text-bullet">${escapeHtml(itemText)}</li>`;
      continue;
    }

    closeList();

    // First line heading / main title
    if (isFirstLine) {
      isFirstLine = false;
      if (trimmed.length <= 120) {
        html += `<h2 class="board-text-title">${escapeHtml(trimmed)}</h2>`;
        continue;
      }
    }

    // Section heading detection:
    // Short line, no sentence-ending punctuation (or ends with colon)
    const isHeading =
      trimmed.length <= 70 &&
      !trimmed.endsWith('.') &&
      !trimmed.endsWith(',') &&
      !trimmed.endsWith(';') &&
      !trimmed.endsWith('?') &&
      !trimmed.endsWith('!') &&
      (trimmed.endsWith(':') || /^[A-Z0-9][\w\s&/()'-]+$/.test(trimmed));

    if (isHeading) {
      const headingClean = trimmed.replace(/:$/, '');
      html += `<h3 class="board-text-heading">${escapeHtml(headingClean)}</h3>`;
    } else {
      html += `<p class="board-text-paragraph">${escapeHtml(trimmed)}</p>`;
    }
  }

  closeList();
  return html;
}
