import { defineEventHandler, readBody } from 'h3'
import { readJSON } from '~/server/utils/jsonStore'
import type { User, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<User>> => {
  const body = await readBody<{ email: string; password: string }>(event)

  const { email, password } = body ?? {}

  // Requirement 1.3: Validate that email and password are not empty
  if (!email || !password) {
    return {
      success: false,
      error: 'Email dan password wajib diisi',
    }
  }

  // Load users from JSON store
  const users = await readJSON<User[]>('users.json')

  // Requirement 1.4 & 1.5: Find user by email and compare password
  const user = users.find((u) => u.email === email)

  if (!user || user.password !== password) {
    return {
      success: false,
      error: 'Email atau password salah',
    }
  }

  // Requirement 1.6: Return full user object on success (omit password for security)
  const { password: _, ...userWithoutPassword } = user
  return {
    success: true,
    data: userWithoutPassword as User,
  }
})
