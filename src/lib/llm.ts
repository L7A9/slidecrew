import { z } from 'zod'
import { useStore } from '../store/useStore'

interface LLMResponse {
  content: string
  latencyMs: number
}

interface StreamCallbacks {
  onToken: (token: string) => void
  onComplete: (full: string) => void
  onError: (err: Error) => void
}

const cache = new Map<string, { data: string; timestamp: number }>()
const CACHE_TTL = 1000 * 60 * 60

function getCacheKey(messages: any[], model: string): string {
  return model + ':' + JSON.stringify(messages)
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = 3,
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options)
      if (res.ok) return res
      if (res.status === 429 || res.status >= 500) {
        const delay = Math.min(1000 * Math.pow(2, i) + Math.random() * 1000, 16000)
        await sleep(delay)
        continue
      }
      throw new Error(`LLM error: ${res.status} ${res.statusText}`)
    } catch (err) {
      if (i === retries - 1) throw err
      const delay = Math.min(1000 * Math.pow(2, i) + Math.random() * 1000, 16000)
      await sleep(delay)
    }
  }
  throw new Error('Max retries exceeded')
}

export async function callLLM(
  systemPrompt: string,
  userMessage: string,
  options?: { temperature?: number; maxTokens?: number; streamCallbacks?: StreamCallbacks },
): Promise<string> {
  const { settings } = useStore.getState()
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ]

  const cacheKey = getCacheKey(messages, settings.model)
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data
  }

  const temp = options?.temperature ?? settings.temperature
  const maxTokens = options?.maxTokens ?? settings.maxTokens

  if (options?.streamCallbacks) {
    return callLLMStream(messages, settings, temp, maxTokens, options.streamCallbacks)
  }

  const body = JSON.stringify({
    model: settings.model,
    messages,
    temperature: temp,
    max_tokens: maxTokens,
    stream: false,
  })

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (settings.apiKey) {
    headers['Authorization'] = `Bearer ${settings.apiKey}`
  }

  const start = performance.now()
  const res = await fetchWithRetry(`${settings.baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body,
  })
  const json = await res.json()
  const content = json.choices?.[0]?.message?.content || ''
  const latency = performance.now() - start

  cache.set(cacheKey, { data: content, timestamp: Date.now() })
  return content
}

async function callLLMStream(
  messages: any[],
  settings: any,
  temperature: number,
  maxTokens: number,
  callbacks: StreamCallbacks,
): Promise<string> {
  const body = JSON.stringify({
    model: settings.model,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream: true,
  })

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (settings.apiKey) {
    headers['Authorization'] = `Bearer ${settings.apiKey}`
  }

  try {
    const res = await fetch(`${settings.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body,
    })

    if (!res.ok) {
      throw new Error(`LLM error: ${res.status}`)
    }

    const reader = res.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let fullContent = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue
        const data = trimmed.slice(6)
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          const token = parsed.choices?.[0]?.delta?.content || ''
          if (token) {
            fullContent += token
            callbacks.onToken(token)
          }
        } catch {
          // skip parse errors in stream
        }
      }
    }

    callbacks.onComplete(fullContent)
    const cacheKey = getCacheKey(messages, settings.model)
    cache.set(cacheKey, { data: fullContent, timestamp: Date.now() })
    return fullContent
  } catch (err) {
    callbacks.onError(err instanceof Error ? err : new Error(String(err)))
    throw err
  }
}

export async function callJSON<T>(
  systemPrompt: string,
  userMessage: string,
  schema: z.ZodSchema<T>,
  options?: { temperature?: number },
): Promise<T> {
  const jsonPrompt = `${systemPrompt}\n\nYou MUST respond with valid JSON only. No markdown, no code fences, no explanation.`
  const result = await callLLM(jsonPrompt, userMessage, options)

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const cleaned = result.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
      const parsed = JSON.parse(cleaned)
      return schema.parse(parsed)
    } catch (err) {
      if (attempt === 2) throw err
      const fixPrompt = `Your previous response was not valid JSON. Return ONLY valid JSON matching this schema. Previous error: ${err instanceof Error ? err.message : 'Parse error'}`
      const retry = await callLLM(fixPrompt, userMessage, { temperature: 0.1 })
      return callJSON(systemPrompt, retry, schema)
    }
  }
  throw new Error('Failed to parse LLM response as JSON')
}

export function isLLMConnected(): Promise<boolean> {
  const { settings } = useStore.getState()
  return fetch(`${settings.baseUrl}/models`, {
    method: 'GET',
    headers: settings.apiKey ? { Authorization: `Bearer ${settings.apiKey}` } : {},
  })
    .then((r) => r.ok)
    .catch(() => false)
}
