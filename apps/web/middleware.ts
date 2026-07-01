import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
])

// NEXT_PUBLIC_SKIP_AUTH=true bypasses Clerk entirely so the UI is accessible
// without real keys (dev without a Clerk account). Clerk's own middleware wrapper
// intercepts before our callback, so we must export a plain function, not
// clerkMiddleware(), when skipping.
const skipAuth = process.env.NEXT_PUBLIC_SKIP_AUTH === 'true'

function passthroughMiddleware(_request: NextRequest) {
  return NextResponse.next()
}

const clerkAuth = clerkMiddleware((auth, request) => {
  if (!isPublicRoute(request)) {
    auth().protect()
  }
})

export default skipAuth ? passthroughMiddleware : clerkAuth

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
