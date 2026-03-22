import { source } from '@/lib/source';

export const revalidate = false;

export async function GET() {
  const texts = await Promise.all(
    source.getPages().map(async (page) => {
      const content = await page.data.getText('processed');
      return `# ${page.data.title}\n\n${content}`;
    }),
  );

  return new Response(texts.join('\n\n'));
}
