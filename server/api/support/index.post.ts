import { defineEventHandler, readBody } from 'h3'
import { readJSON, writeJSON } from '~/server/utils/jsonStore'
import type { SupportTicket, ApiResponse } from '~/types/index'

export default defineEventHandler(async (event): Promise<ApiResponse<SupportTicket>> => {
  const body = await readBody<{
    name: string
    email: string
    subject: string
    priority: 'low' | 'medium' | 'high'
    message: string
    userId?: string
  }>(event)

  const { name, email, subject, priority, message, userId } = body ?? {}

  // Requirement 7.3: Validate that all required fields are not empty
  if (!name || !email || !subject || !priority || !message) {
    return {
      success: false,
      error: 'Semua field wajib diisi',
    }
  }

  // Requirement 7.4: Reject messages shorter than 20 characters
  if (message.length < 20) {
    return {
      success: false,
      error: 'Pesan minimal 20 karakter',
    }
  }

  // Read existing support tickets from JSON store
  const tickets = await readJSON<SupportTicket[]>('support_tickets.json')

  // Requirement 7.5: Create new ticket with UUID and createdAt, append and write back
  const newTicket: SupportTicket = {
    id: crypto.randomUUID(),
    userId: userId ?? '',
    name,
    email,
    subject,
    priority,
    message,
    createdAt: new Date().toISOString(),
  }

  tickets.push(newTicket)
  await writeJSON<SupportTicket[]>('support_tickets.json', tickets)

  return {
    success: true,
    data: newTicket,
  }
})
