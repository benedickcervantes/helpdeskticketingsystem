import Parser from 'rss-parser';

export const revalidate = 900;

const parser = new Parser({ timeout: 5000 });

function isSafeHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

// Technology, gadgets, and gaming RSS feed
const TECH_FEEDS = [
  {
    url: 'https://data.gmanetwork.com/gno/rss/scitech/technology/feed.xml',
    source: 'Technology & SciTech',
  },
];

const MAX_ITEMS = 12;

const fallbackNews = [
  {
    title: 'AI-Powered Development Tools Transform Software Engineering',
    link: '#',
    pubDate: new Date().toISOString(),
    source: 'Tech News',
    description:
      'Revolutionary AI tools are changing how developers write code, with automated testing and intelligent debugging capabilities.',
    image: null,
  },
  {
    title: 'Next.js 15 Introduces Revolutionary Server Components',
    link: '#',
    pubDate: new Date().toISOString(),
    source: 'Tech News',
    description:
      'The latest version of Next.js brings unprecedented performance improvements and new server-side rendering capabilities.',
    image: null,
  },
  {
    title: 'Quantum Computing Breakthrough Achieves 99.9% Accuracy',
    link: '#',
    pubDate: new Date().toISOString(),
    source: 'Tech News',
    description:
      'Scientists achieve a major milestone in quantum computing reliability, bringing practical applications closer to reality.',
    image: null,
  },
];

function extractImageFromContent(content: string | undefined) {
  if (!content) return null;
  const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
  return imgMatch ? imgMatch[1] : null;
}

function plainText(value: string | undefined) {
  if (!value) return '';
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function readFeeds(feeds: { url: string; source: string }[]) {
  const stories: Array<{
    title: string;
    link: string;
    pubDate: string | undefined;
    source: string;
    description: string;
    image: string | null;
  }> = [];

  for (const feedConfig of feeds) {
    try {
      const feed = await parser.parseURL(feedConfig.url);
      for (const item of feed.items) {
        const encoded = item['content:encoded'] as string | undefined;
        const title = plainText(item.title);
        const link = isSafeHttpsUrl(item.link);
        if (!title || !link) continue;
        const rawImage =
          extractImageFromContent(item.content) ||
          extractImageFromContent(encoded) ||
          extractImageFromContent(item.description);
        stories.push({
          title,
          link,
          pubDate: item.pubDate || item.isoDate,
          source: feedConfig.source,
          description: plainText(item.contentSnippet || item.description).slice(0, 280),
          image: isSafeHttpsUrl(rawImage),
        });
      }
    } catch (error) {
      console.error(`Error fetching RSS feed ${feedConfig.source}:`, error);
    }
  }

  stories.sort(
    (a, b) => new Date(b.pubDate || 0).getTime() - new Date(a.pubDate || 0).getTime(),
  );

  const seen = new Set<string>();
  return stories.filter((item) => {
    if (seen.has(item.link)) return false;
    seen.add(item.link);
    return true;
  });
}

export async function GET() {
  const tech = await readFeeds(TECH_FEEDS);
  const items = tech.slice(0, MAX_ITEMS);

  if (items.length === 0) {
    return Response.json(fallbackNews, {
      headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300' },
    });
  }

  return Response.json(items, {
    headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800' },
  });
}
