import { webcrypto } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  APP_VERSION, MAX_SOURCE_BYTES, createSourceFileMeta, formatDigest, sha256Hex
} from '../src/lib/integrity.js'

const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'))
const encoder = new TextEncoder()

const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
const ABC_SHA256 = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'

beforeEach(() => {
  // jsdom does not implement SubtleCrypto; use Node's Web Crypto for the tests.
  vi.stubGlobal('crypto', webcrypto)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SHA-256 fingerprints', () => {
  it('matches published reference vectors', async () => {
    expect(await sha256Hex(encoder.encode(''))).toBe(EMPTY_SHA256)
    expect(await sha256Hex(encoder.encode('abc'))).toBe(ABC_SHA256)
  })

  it('accepts ArrayBuffer and typed-array views', async () => {
    const bytes = encoder.encode('abc')
    const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    expect(await sha256Hex(arrayBuffer)).toBe(ABC_SHA256)
    expect(await sha256Hex(bytes)).toBe(ABC_SHA256)
    expect(await sha256Hex(new Uint8Array([0, 1, 2]))).toHaveLength(64)
  })

  it('changes when one byte changes', async () => {
    const original = encoder.encode('measurement,1.00')
    const tampered = encoder.encode('measurement,1.01')
    const first = await sha256Hex(original)
    expect(await sha256Hex(original)).toBe(first)
    expect(await sha256Hex(tampered)).not.toBe(first)
  })

  it('rejects unsupported input and reports a missing Web Crypto API', async () => {
    await expect(sha256Hex('not bytes')).rejects.toThrow(/ArrayBuffer/)
    vi.stubGlobal('crypto', {})
    await expect(sha256Hex(encoder.encode('abc'))).rejects.toThrow(/unavailable/)
  })
})

describe('digest display', () => {
  it('shortens valid digests without changing invalid values', () => {
    expect(formatDigest(ABC_SHA256)).toBe('ba7816bf8f01…f20015ad')
    expect(formatDigest(ABC_SHA256, { head: 6, tail: 6 })).toBe('ba7816…0015ad')
    expect(formatDigest('not-a-digest')).toBe('not-a-digest')
    expect(formatDigest('')).toBe('—')
  })
})

describe('source metadata', () => {
  it('records name, size, fingerprint, local timestamp and app version', () => {
    const file = new File([encoder.encode('abc')], 'sample.csv', { type: 'text/csv' })
    const meta = createSourceFileMeta(file, ABC_SHA256, {
      id: 'src_1',
      importedAt: '2026-01-01T00:00:00.000Z',
      appVersion: '0.1.0',
      bytesStored: true
    })
    expect(meta).toEqual({
      id: 'src_1',
      name: 'sample.csv',
      mime: 'text/csv',
      size: 3,
      sha256: ABC_SHA256,
      importedAt: '2026-01-01T00:00:00.000Z',
      appVersion: '0.1.0',
      bytesStored: true
    })
  })

  it('rejects invalid fingerprints and sizes', () => {
    const file = { name: 'sample.csv', size: 3, type: 'text/csv' }
    expect(() => createSourceFileMeta(file, 'abc')).toThrow(/fingerprint/)
    expect(() => createSourceFileMeta({ ...file, size: -1 }, ABC_SHA256)).toThrow(/size/)
  })

  it('keeps the version label and size cap in sync with the app', () => {
    expect(APP_VERSION).toBe(pkg.version)
    expect(MAX_SOURCE_BYTES).toBe(32 * 1024 * 1024)
  })
})
