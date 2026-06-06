export interface User {
  id: string           // UUID
  name: string
  email: string
  password: string     // plain text (for practice only)
  createdAt: string    // ISO 8601
}

export interface Product {
  id: string           // UUID
  name: string
  category: string
  price: number        // >= 0
  stock: number        // >= 0
  description?: string
  createdAt: string    // ISO 8601
}

export interface SupportTicket {
  id: string
  userId: string
  name: string
  email: string
  subject: string
  priority: 'low' | 'medium' | 'high'
  message: string
  createdAt: string    // ISO 8601
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
