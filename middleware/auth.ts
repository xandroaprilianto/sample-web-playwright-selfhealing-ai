// Nuxt route middleware for authentication guard
// Protects routes that require an active session and redirects
// already-authenticated users away from auth pages.

interface AuthSession {
  userId: string
  timestamp: number
}

const PROTECTED_ROUTES = ['/', '/dashboard', '/products', '/support']
const AUTH_ROUTES = ['/login', '/register']
const SESSION_KEY = 'auth_session'

export default defineNuxtRouteMiddleware((to) => {
  // Skip on SSR — localStorage is only available in the browser
  if (!process.client) {
    return
  }

  // Read and parse the session from localStorage
  let session: AuthSession | null = null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) {
      session = JSON.parse(raw) as AuthSession
    }
  } catch {
    // Malformed JSON — treat as no session
    session = null
  }

  const path = to.path

  // If the user is already logged in and tries to access an auth page,
  // redirect them to the dashboard (Requirement 1.8)
  if (AUTH_ROUTES.includes(path)) {
    if (session) {
      return navigateTo('/dashboard')
    }
    return
  }

  // If the route is protected and there is no active session,
  // redirect to login (Requirements 1.2, 4.1, 5.1, 7.1)
  if (PROTECTED_ROUTES.includes(path)) {
    if (!session) {
      return navigateTo('/login')
    }
  }
})
