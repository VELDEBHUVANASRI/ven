import { NextResponse } from 'next/server';

// Minimal middleware that passes requests through.
// If you don't need middleware, keep this simple implementation.
export function middleware(request) {
	return NextResponse.next();
}

export const config = {
	matcher: '/api/:path*',
};
