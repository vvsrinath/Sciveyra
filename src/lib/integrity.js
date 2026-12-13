/**
 * Source-file integrity helpers.
 *
 * The fingerprint covers the exact bytes the user imported. It is not a
 * scientific validation, a trusted timestamp or proof of authorship. All
 * functions here are local and deterministic for the same input bytes.
 */
import { nowIso, uid } from './util.js'

/** Keep in sync with package.json; a test asserts this value. */
export const APP_VERSION = '0.1.0'

/** Source bytes above this size are fingerprinted but not stored locally. */
export const MAX_SOURCE_BYTES = 32 * 1024 * 1024

export const HASH_ALGORITHM = 'SHA-256'
export const SOURCE_FILE_STORE = 'sourceFiles'

function toBytes(input) {
  if (Object.prototype.toString.call(input) === '[object ArrayBuffer]') return input
  if (ArrayBuffer.isView(input)) {
    return input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength)
  }
  throw new Error('SHA-256 expects an ArrayBuffer or a typed array.')
}

function resolveSubtle() {
  const subtle = globalThis.crypto && globalThis.crypto.subtle
  if (!subtle || typeof subtle.digest !== 'function') {
    throw new Error('SHA-256 is unavailable. Open SciVeyra over HTTPS or localhost in a modern browser.')
  }
  return subtle
}

/**
 * @param {ArrayBuffer|ArrayBufferView} input
 * @returns {Promise<string>} lowercase 64-character hex digest
 */
export async function sha256Hex(input) {
  const bytes = new Uint8Array(toBytes(input)).slice()
  const digest = await resolveSubtle().digest(HASH_ALGORITHM, bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Shorten a digest for display. Invalid values are returned unchanged so the
 * caller can decide whether to show an error or an empty state.
 */
export function formatDigest(value, { head = 12, tail = 8 } = {}) {
  const digest = String(value || '').toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(digest)) return digest || '—'
  return `${digest.slice(0, head)}…${digest.slice(-tail)}`
}

/**
 * Build the provenance record saved on a dataset. Bytes deliberately live in
 * the separate `sourceFiles` store so JSON backups and dataset reads stay slim.
 *
 * @param {{ name?: string, size: number, type?: string }} file
 * @param {string} sha256
 * @param {{ id?: string, importedAt?: string, appVersion?: string, bytesStored?: boolean }} [options]
 */
export function createSourceFileMeta(file, sha256, options = {}) {
  if (!file || typeof file !== 'object') throw new Error('A source file is required.')
  const size = Number(file.size)
  if (!Number.isFinite(size) || size < 0) throw new Error('The source file size is invalid.')
  const digest = String(sha256 || '').toLowerCase()
  if (!/^[0-9a-f]{64}$/.test(digest)) throw new Error('A valid SHA-256 fingerprint is required.')
  return {
    id: options.id || uid('src'),
    name: file.name || 'source-file',
    mime: file.type || 'application/octet-stream',
    size,
    sha256: digest,
    importedAt: options.importedAt || nowIso(),
    appVersion: options.appVersion || APP_VERSION,
    bytesStored: Boolean(options.bytesStored)
  }
}

/**
 * Plain-language limits for UI and reports. Callers should not shorten these
 * into claims such as "verified" or "certified".
 */
export const INTEGRITY_LIMITS = [
  'SHA-256 fingerprints show that two byte sequences match; they do not prove the measurement is correct.',
  'A fingerprint does not prove the instrument was calibrated or that the file was created at the recorded time.',
  'The import timestamp is the local device time, not a trusted timestamp.',
  'Editing a dataset after import does not change the fingerprint of the original source file.'
]
