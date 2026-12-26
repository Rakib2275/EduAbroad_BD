import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ROLE_DASHBOARD: Record<string, string> = {
  STUDENT: '/student/dashboard',
  AGENCY: '/agency/dashboard',
  ADMIN: '/admin/dashboard',
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = request.cookies.get('eduabroad_auth')?.value === '1';
  const role = request.cookies.get('eduabroad_role')?.value;

  const isStudentRoute = pathname.startsWith('/student');
  const isAgencyRoute = pathname.startsWith('/agency');
  const isAdminRoute = pathname.startsWith('/admin');
  const isProtected = isStudentRoute || isAgencyRoute || isAdminRoute;

  if (isProtected && (!isAuthenticated || !role)) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isStudentRoute && role !== 'STUDENT') {
    return NextResponse.redirect(new URL(ROLE_DASHBOARD[role!] || '/', request.url));
  }

  if (isAgencyRoute && role !== 'AGENCY') {
    return NextResponse.redirect(new URL(ROLE_DASHBOARD[role!] || '/', request.url));
  }

  if (isAdminRoute && role !== 'ADMIN') {
    return NextResponse.redirect(new URL(ROLE_DASHBOARD[role!] || '/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/student/:path*', '/agency/:path*', '/admin/:path*'],
};
