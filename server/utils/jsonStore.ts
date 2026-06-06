import { promises as fs } from 'fs'
import { resolve } from 'path'

/**
 * Resolves the full path to a JSON file in the `data/` directory.
 * @param filename - Just the filename, e.g. 'users.json'
 */
function getFilePath(filename: string): string {
  return resolve(process.cwd(), 'data', filename)
}

/**
 * Reads and parses a JSON file from the `data/` directory.
 * @param filename - Just the filename, e.g. 'users.json'
 * @returns Parsed data typed as T
 */
export async function readJSON<T>(filename: string): Promise<T> {
  const filePath = getFilePath(filename)
  const raw = await fs.readFile(filePath, 'utf-8')
  return JSON.parse(raw) as T
}

/**
 * Serializes data and writes it to a JSON file in the `data/` directory.
 * @param filename - Just the filename, e.g. 'users.json'
 * @param data - The data to serialize and write
 */
export async function writeJSON<T>(filename: string, data: T): Promise<void> {
  const filePath = getFilePath(filename)
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
}
