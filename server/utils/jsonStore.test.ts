import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { promises as fs } from 'fs'
import { resolve } from 'path'
import { readJSON, writeJSON } from './jsonStore'

const TEST_FILE = '_test_jsonstore.json'
const TEST_PATH = resolve(process.cwd(), 'data', TEST_FILE)

describe('jsonStore', () => {
  afterEach(async () => {
    // Clean up test file after each test
    try {
      await fs.unlink(TEST_PATH)
    } catch {
      // File may not exist, ignore
    }
  })

  describe('readJSON', () => {
    it('reads and parses an existing JSON file', async () => {
      const users = await readJSON<unknown[]>('users.json')
      expect(Array.isArray(users)).toBe(true)
      expect(users.length).toBeGreaterThanOrEqual(1)
    })

    it('reads products.json correctly', async () => {
      const products = await readJSON<unknown[]>('products.json')
      expect(Array.isArray(products)).toBe(true)
      expect(products.length).toBeGreaterThanOrEqual(20)
    })

    it('reads support_tickets.json correctly', async () => {
      const tickets = await readJSON<unknown[]>('support_tickets.json')
      expect(Array.isArray(tickets)).toBe(true)
    })

    it('throws when file does not exist', async () => {
      await expect(readJSON('nonexistent_file.json')).rejects.toThrow()
    })
  })

  describe('writeJSON', () => {
    it('writes data to a JSON file', async () => {
      const data = { hello: 'world', count: 42 }
      await writeJSON(TEST_FILE, data)

      const raw = await fs.readFile(TEST_PATH, 'utf-8')
      const parsed = JSON.parse(raw)
      expect(parsed).toEqual(data)
    })

    it('writes an array to a JSON file', async () => {
      const data = [{ id: '1', name: 'Test' }, { id: '2', name: 'Test 2' }]
      await writeJSON(TEST_FILE, data)

      const raw = await fs.readFile(TEST_PATH, 'utf-8')
      const parsed = JSON.parse(raw)
      expect(parsed).toEqual(data)
    })

    it('overwrites existing file content', async () => {
      await writeJSON(TEST_FILE, { version: 1 })
      await writeJSON(TEST_FILE, { version: 2 })

      const result = await readJSON<{ version: number }>(TEST_FILE)
      expect(result.version).toBe(2)
    })
  })

  describe('round-trip (readJSON after writeJSON)', () => {
    it('preserves data through write-then-read cycle', async () => {
      const original = [
        { id: 'abc-123', name: 'Alice', email: 'alice@example.com', createdAt: '2024-01-01T00:00:00.000Z' },
        { id: 'def-456', name: 'Bob', email: 'bob@example.com', createdAt: '2024-01-02T00:00:00.000Z' }
      ]

      await writeJSON(TEST_FILE, original)
      const result = await readJSON<typeof original>(TEST_FILE)

      expect(result).toEqual(original)
    })

    it('preserves nested objects through round-trip', async () => {
      const original = {
        id: 'prod-001',
        name: 'Widget',
        category: 'Electronics',
        price: 29.99,
        stock: 100,
        description: 'A useful widget',
        createdAt: '2024-01-01T00:00:00.000Z'
      }

      await writeJSON(TEST_FILE, original)
      const result = await readJSON<typeof original>(TEST_FILE)

      expect(result).toEqual(original)
    })
  })
})
