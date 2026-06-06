import { defineEventHandler, readBody } from 'h3'
import { readJSON } from '~/server/utils/jsonStore'
import type { User, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<{ message: string }>> => {
  const body = await readBody<{ email: string }>(event)

  const { email } = body ?? {}

  // Requirement 3.2: Validate email is not empty and has valid format
  if (!email) {
    return {
      success: false,
      error: 'Format email tidak valid',
    }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return {
      success: false,
      error: 'Format email tidak valid',
    }
  }

  // Load users from JSON store (read-only — no write operations)
  const users = await readJSON<User[]>('users.json')

  // Requirement 3.3: Check if email exists in JSON store
  const user = users.find((u) => u.email === email)
  if (!user) {
    return {
      success: false,
      error: 'Email tidak ditemukan',
    }
  }

  // Requirement 3.4: Return success message without any write operations
  return {
    success: true,
    data: {
      message: 'Instruksi reset password telah dikirim ke email Anda',
    },
  }
})
