import { afterEach, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { newId } from './id'

afterEach(() => vi.unstubAllGlobals())

it('makes a UUID', () => {
  expect(z.uuidv4().safeParse(newId()).success).toBe(true)
})

it('also makes UUIDs on plain HTTP, where crypto.randomUUID does not exist', () => {
  vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) })
  const ids = Array.from({ length: 200 }, newId)
  expect(ids.every((id) => z.uuidv4().safeParse(id).success)).toBe(true)
  expect(new Set(ids).size).toBe(200)
})
