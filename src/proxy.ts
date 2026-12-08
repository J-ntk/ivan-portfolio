import { NextResponse, type NextRequest } from 'next/server';
import { projects } from '@/data/projects';

const slugs = new Set(projects.map((p) => p.slug));

/**
 * English pages live at the root (/, /projects); internally they're served from /en.
 * /ru/... and /el/... pass straight through. /en/... redirects to the root version
 * so each page has one English address.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // unknown project pages get a real 404 status
  const project = pathname.match(/^(?:\/(ru|el))?\/projects\/([^/]+)\/?$/);
  if (project && !slugs.has(project[2])) {
    const url = request.nextUrl.clone();
    url.pathname = `/${project[1] ?? 'en'}/not-found`;
    return NextResponse.rewrite(url);
  }
  if (/^\/(ru|el)(\/|$)/.test(pathname)) return NextResponse.next();
  if (/^\/en(\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }
  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === '/' ? '' : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  // skip API routes, Next internals and any file with an extension (images, icons, sitemap.xml...)
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
