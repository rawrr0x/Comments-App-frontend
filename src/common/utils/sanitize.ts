import DOMPurify, { type Config } from 'dompurify';
import { ALLOWED_TAGS, ALLOWED_ATTRS } from '../constants';

const PURIFY_CONFIG: Config = {
  ALLOWED_TAGS: [...ALLOWED_TAGS],
  ALLOWED_ATTR: Object.values(ALLOWED_ATTRS).flat(),
  FORBID_ATTR: ['style', 'class', 'onclick', 'onload', 'onerror'],
};

export function sanitizeHtml(html: string) {
  return DOMPurify.sanitize(html, PURIFY_CONFIG) as string;
}

export function stripHtml(html: string) {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }) as string;
}

export function validateTagsClosed(html: string) {
  const selfClosingTags = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)[^>]*\/?>/g;
  const stack: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(html)) !== null) {
    const fullTag = match[0];
    const tagName = match[1].toLowerCase();

    if (selfClosingTags.has(tagName) || fullTag.endsWith('/>')) {
      continue;
    }

    if (fullTag.startsWith('</')) {
      if (stack.length === 0 || stack[stack.length - 1] !== tagName) {
        return false;
      }
      stack.pop();
    } else {
      stack.push(tagName);
    }
  }

  return stack.length === 0;
}
