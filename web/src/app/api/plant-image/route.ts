
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const FALLBACK = '/plant-placeholder.svg';

export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get('name')?.trim() || '';

  if (!name || name.length > 120) {
    return NextResponse.redirect(new URL(FALLBACK, req.url));
  }

  try {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      prop: 'pageimages',
      piprop: 'thumbnail',
      pithumbsize: '900',
      redirects: '1',
      titles: name,
    });

    const response = await fetch(
      `https://en.wikipedia.org/w/api.php?${params}`,
      {
        headers: {
          'User-Agent': 'IntelliGarden/1.0 (educational plant application)',
          Accept: 'application/json',
        },
        next: { revalidate: 86400 },
      }
    );

    if (!response.ok) throw new Error('Image lookup failed');

    const data = await response.json();
    const pages = Object.values(data.query?.pages || {}) as any[];
    const image = pages.find((page) =>
      page.thumbnail?.source?.startsWith('https://')
    )?.thumbnail?.source;

    if (image) {
      return NextResponse.redirect(image);
    }
  } catch (error) {
    console.error('Plant image lookup:', error);
  }

  return NextResponse.redirect(new URL(FALLBACK, req.url));
}
