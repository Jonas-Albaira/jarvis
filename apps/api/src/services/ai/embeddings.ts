import { openai } from './client'
import { env } from '../../config/env'

export async function createEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input: text.slice(0, 8191), // max token limit for embedding models
  })

  return response.data[0].embedding
}

export async function createEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input: texts.map((t) => t.slice(0, 8191)),
  })

  return response.data.map((d) => d.embedding)
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] ** 2
    normB += b[i] ** 2
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}
