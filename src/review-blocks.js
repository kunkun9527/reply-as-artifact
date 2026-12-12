import { COMPONENTS, RAW_LANGS } from './components/index.js';

const isReview = (block) => block.type === 'fence' && block.lang === 'review';
export const isCode = (block) => block.type === 'fence' && !COMPONENTS.has(block.lang) && !RAW_LANGS.has(block.lang);

// Pair the actual neighbors before a layout can move code or other blocks. Unpaired reviews keep their existing draft positions
// and report themselves in the renderer.
export function bindReviews(blocks) {
  if (!blocks.some(isReview)) return blocks;
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (isCode(block) && blocks[i + 1] && isReview(blocks[i + 1])) out.push({ ...block, review: blocks[++i] });
    else out.push(block);
  }
  return out;
}
