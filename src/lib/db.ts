import Database from '@tauri-apps/plugin-sql'
import type { LLMSettings } from '../store/useStore'

let db: Database | null = null

async function getDb(): Promise<Database> {
  if (db) return db
  db = await Database.load('sqlite:slidecrew.db')
  await initTables()
  return db
}

async function initTables() {
  await db!.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `)
  await db!.execute(`
    CREATE TABLE IF NOT EXISTS presentations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `)
}

function set(key: string, value: any): Promise<any> {
  return getDb().then((d) =>
    d.execute(
      'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ($1, $2, datetime("now"))',
      [key, JSON.stringify(value)],
    ),
  )
}

function get<T>(key: string): Promise<T | null> {
  return getDb()
    .then((d) => d.select<{ value: string }[]>('SELECT value FROM settings WHERE key = $1', [key]))
    .then((rows) => (rows.length > 0 ? (JSON.parse(rows[0].value) as T) : null))
}

function remove(key: string): Promise<any> {
  return getDb().then((d) => d.execute('DELETE FROM settings WHERE key = $1', [key]))
}

export const dbSettings = {
  async saveLLMSettings(s: LLMSettings) {
    await set('llm_settings', s)
  },
  async loadLLMSettings(): Promise<LLMSettings | null> {
    return get<LLMSettings>('llm_settings')
  },

  async savePresentationDefaults(d: any) {
    await set('presentation_defaults', d)
  },
  async loadPresentationDefaults(): Promise<any | null> {
    return get<any>('presentation_defaults')
  },

  async saveAdvanced(a: any) {
    await set('advanced', a)
  },
  async loadAdvanced(): Promise<any | null> {
    return get<any>('advanced')
  },

  async savePresentation(name: string, data: any) {
    const d = await getDb()
    const existing = await d.select<{ id: number }[]>(
      'SELECT id FROM presentations WHERE name = $1 ORDER BY updated_at DESC LIMIT 1',
      [name],
    )
    if (existing.length > 0) {
      await d.execute(
        'UPDATE presentations SET data = $1, updated_at = datetime("now") WHERE id = $2',
        [JSON.stringify(data), existing[0].id],
      )
    } else {
      await d.execute(
        'INSERT INTO presentations (name, data) VALUES ($1, $2)',
        [name, JSON.stringify(data)],
      )
    }
  },

  async loadPresentations(): Promise<{ id: number; name: string; updated_at: string }[]> {
    const d = await getDb()
    return d.select('SELECT id, name, updated_at FROM presentations ORDER BY updated_at DESC')
  },

  async loadPresentationData(id: number): Promise<any | null> {
    const d = await getDb()
    const rows = await d.select<{ data: string }[]>(
      'SELECT data FROM presentations WHERE id = $1',
      [id],
    )
    return rows.length > 0 ? JSON.parse(rows[0].data) : null
  },

  async deletePresentation(id: number) {
    const d = await getDb()
    await d.execute('DELETE FROM presentations WHERE id = $1', [id])
  },

  async clearAll() {
    const d = await getDb()
    await d.execute('DELETE FROM settings')
  },
}
