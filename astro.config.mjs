import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://asvinkumar.com',
  markdown: {
    // Astro 7's default Markdown processor (Sätteri) has no math support, so use the
    // remark/rehype one. $inline$ and $$display$$ math is rendered to HTML at build time.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
});
