import { NextResponse, type NextRequest } from 'next/server';

// eco.addonproperties.com (and any eco.* host) opens on the AoP Eco landing.
// Every other path on that host is served as-is, so /ecoprops, /buy etc. keep working.
export function middleware(req: NextRequest) {
  const host = req.headers.get('host') ?? '';
  if (host.startsWith('eco.')) {
    const url = req.nextUrl.clone();
    url.pathname = '/eco';
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/'] };
