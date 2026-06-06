// Composable for authentication state and operations.
// Manages currentUser state (shared via useState), session persistence
// in localStorage, and API calls to the auth endpoints.

import type { User } from '~/types'

interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmPassword: string
}

interface AuthSession {
  userId: string
  timestamp: number
}

const SESSION_KEY = 'auth_session'
const USER_KEY = 'auth_user'

export const useAuth = () => {
  // Shared reactive state across all component instances (Nuxt built-in)
  const currentUser = useState<User | null>('auth_current_user', () => null)

  // Derived computed: true when a user is set
  const isAuthenticated = computed(() => currentUser.value !== null)

  // ── Session helpers ──────────────────────────────────────────────────────

  /**
   * Persist session + full user object to localStorage so the composable
   * can restore state on page reload without a dedicated GET /user endpoint.
   */
  function saveSession(user: User): void {
    if (!process.client) return

    const session: AuthSession = {
      userId: user.id,
      timestamp: Date.now(),
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }

  /**
   * Remove session and user data from localStorage and clear reactive state.
   * Requirement 4.5
   */
  function clearSession(): void {
    if (!process.client) return

    localStorage.removeItem(SESSION_KEY)
    localStorage.removeItem(USER_KEY)
    currentUser.value = null
  }

  /**
   * On client-side, attempt to restore currentUser from localStorage.
   * Called once when the composable is first used.
   * Requirements: 1.6, 2.7
   */
  function restoreSession(): void {
    if (!process.client) return
    if (currentUser.value !== null) return // already restored

    try {
      const rawSession = localStorage.getItem(SESSION_KEY)
      const rawUser = localStorage.getItem(USER_KEY)

      if (rawSession && rawUser) {
        const session = JSON.parse(rawSession) as AuthSession
        const user = JSON.parse(rawUser) as User

        // Basic sanity check: stored userId must match the user object
        if (session.userId === user.id) {
          currentUser.value = user
        }
      }
    } catch {
      // Malformed data — clear everything and start fresh
      clearSession()
    }
  }

  // Restore session immediately when composable is initialised on the client
  restoreSession()

  // ── Auth operations ──────────────────────────────────────────────────────

  /**
   * POST /api/auth/login
   * On success: save session to localStorage and set currentUser.
   * Requirement 1.6
   */
  async function login(
    email: string,
    password: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await $fetch<{ success: boolean; data?: User; error?: string }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: { email, password },
        },
      )

      if (response.success && response.data) {
        currentUser.value = response.data
        saveSession(response.data)
        return { success: true }
      }

      return { success: false, error: response.error ?? 'Login gagal' }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi'
      return { success: false, error: message }
    }
  }

  /**
   * POST /api/auth/register
   * On success: save session to localStorage and set currentUser.
   * Requirement 2.7
   */
  async function register(
    data: RegisterPayload,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await $fetch<{ success: boolean; data?: User; error?: string }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: data,
        },
      )

      if (response.success && response.data) {
        currentUser.value = response.data
        saveSession(response.data)
        return { success: true }
      }

      return { success: false, error: response.error ?? 'Registrasi gagal' }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi'
      return { success: false, error: message }
    }
  }

  /**
   * POST /api/auth/forgot-password
   * No session changes — just returns success/error from the server.
   * Requirements: 3.3, 3.4
   */
  async function forgotPassword(
    email: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await $fetch<{ success: boolean; error?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: { email },
        },
      )

      if (response.success) {
        return { success: true }
      }

      return { success: false, error: response.error ?? 'Terjadi kesalahan' }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan, coba lagi'
      return { success: false, error: message }
    }
  }

  /**
   * Clear session from localStorage and reset currentUser to null.
   * Requirement 4.5
   */
  function logout(): void {
    clearSession()
  }

  return {
    currentUser,
    isAuthenticated,
    login,
    register,
    forgotPassword,
    logout,
  }
}
