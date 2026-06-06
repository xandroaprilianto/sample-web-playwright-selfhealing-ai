import { defineEventHandler, readBody } from 'h3'
import { readJSON, writeJSON } from '~/server/utils/jsonStore'
import type { User, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<User>> => {
  const body = await readBody<{
    name: string
    email: string
    password: string
    confirmPassword: string
  }>(event)

  const { name, email, password, confirmPassword } = body ?? {}

  // Requirement 2.2: Validate all fields are not empty
  if (!name || !email || !password || !confirmPassword) {
    return {
      success: false,
      error: 'Semua field wajib diisi',
    }
  }

  // Requirement 2.3: Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return {
      success: false,
      error: 'Format email tidak valid',
    }
  }

  // Requirement 2.4: Validate password length >= 8
  if (password.length < 8) {
    return {
      success: false,
      error: 'Password minimal 8 karakter',
    }
  }

  // Requirement 2.5: Validate password matches confirmPassword
  if (password !== confirmPassword) {
    return {
      success: false,
      error: 'Konfirmasi password tidak cocok',
    }
  }

  // Load users from JSON store
  const users = await readJSON<User[]>('users.json')

  // Requirement 2.6: Check for duplicate email
  const existingUser = users.find((u) => u.email === email)
  if (existingUser) {
    return {
      success: false,
      error: 'Email sudah terdaftar',
    }
  }

  // Requirement 2.7: Create new user with UUID and createdAt
  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    createdAt: new Date().toISOString(),
  }

  // Append new user and write back to JSON store
  users.push(newUser)
  await writeJSON<User[]>('users.json', users)

  // Requirement 2.7: Return user object on success (omit password for security)
  const { password: _, ...userWithoutPassword } = newUser
  return {
    success: true,
    data: userWithoutPassword as User,
  }
})
