export type Source = { title?: string; source_type: string; content: string; fetched_at?: string }
export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: Source[]
  meta?: { model?: string; generation_ms?: number; used_cache?: boolean; locality_matched?: boolean }
}
