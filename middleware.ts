import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import * as jose from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'super-secret-key-for-inter-iit');

// Role → allowed paths
const ROLE_ROUTES: Record<string, string[]> = {
  ADMIN:  ['/admin', '/contingent-portal', '/submission', '/ps-registrations', '/accommodation', '/admin-registration', '/contention'],
  JUDGE:  ['/judge-portal', '/contention'],
  CL:     ['/contingent-portal', '/submission', '/ps-registrations', '/accommodation', '/contention'],
  DCL:    ['/contingent-portal', '/submission', '/ps-registrations', '/accommodation', '/contention'],
};

// Routes that require a specific role only
const PROTECTED: Record<string, string[]> = {
  '/admin':            ['ADMIN'],
  '/judge-portal':     ['JUDGE'],
  '/contingent-portal':['CL', 'DCL', 'ADMIN'],
  '/submission':       ['CL', 'DCL'],
  '/ps-registrations': ['CL', 'DCL', 'ADMIN'],
  '/accommodation':    ['CL', 'DCL', 'ADMIN'],
  '/admin-registration':['ADMIN'],
  '/contention':       ['CL', 'DCL', 'ADMIN', 'JUDGE'],
  '/change-password':  ['CL', 'DCL', 'ADMIN', 'JUDGE'],
};

function getRoleHome(role: string): string {
  if (role === 'ADMIN')  return '/admin';
  if (role === 'JUDGE')  return '/judge-portal';
  return '/contingent-portal';
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('jwt')?.value;
  const path = req.nextUrl.pathname;

  // Find which protected route this matches
  const matchedRoute = Object.keys(PROTECTED).find(r => path === r || path.startsWith(r + '/'));
  if (!matchedRoute) return NextResponse.next();

  // No token → redirect to login
  if (!token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', path);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    const role = payload.role as string;
    const allowedRoles = PROTECTED[matchedRoute];

    // Role not allowed → show access-denied page (no flash!)
    if (!allowedRoles.includes(role)) {
      const deniedUrl = new URL('/access-denied', req.url);
      deniedUrl.searchParams.set('role', role);
      deniedUrl.searchParams.set('required', allowedRoles.join(','));
      deniedUrl.searchParams.set('home', getRoleHome(role));
      return NextResponse.redirect(deniedUrl);
    }

    return NextResponse.next();
  } catch {
    // Invalid / expired token
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/judge-portal/:path*',
    '/contingent-portal/:path*',
    '/submission/:path*',
    '/ps-registrations/:path*',
    '/accommodation/:path*',
    '/admin-registration/:path*',
    '/contention/:path*',
    '/change-password/:path*',
  ],
};
