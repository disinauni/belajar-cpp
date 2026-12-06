import { describe, it, expect, vi, afterEach } from 'vitest'
import { RunCodeError, runCodeViaProxy, serviceUnavailableMessage } from '@/lib/code-runner'

// ============================================================
// runCodeViaProxy() — galat dari /api/run-code
// ============================================================

const jawab = (status: number, body: string, type = 'application/json') =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status, headers: { 'Content-Type': type } })))

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('runCodeViaProxy()', () => {
  it('melempar RunCodeError dengan kode server saat layanan eksekusi gangguan', async () => {
    jawab(503, JSON.stringify({ error: 'Code execution service is temporarily unavailable', code: 'SERVICE_UNAVAILABLE' }))
    const err = await runCodeViaProxy({ code: 'x' }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(RunCodeError)
    expect((err as RunCodeError).status).toBe(503)
    expect((err as RunCodeError).code).toBe('SERVICE_UNAVAILABLE')
  })

  it('tetap melempar RunCodeError kalau badan galat bukan JSON', async () => {
    jawab(502, 'error code: 502', 'text/plain')
    const err = await runCodeViaProxy({ code: 'x' }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(RunCodeError)
    expect((err as RunCodeError).status).toBe(502)
    expect((err as RunCodeError).code).toBeUndefined()
    expect((err as RunCodeError).message).toContain('error code: 502')
  })
})

// ============================================================
// serviceUnavailableMessage() — pesan dwibahasa
// ============================================================

describe('serviceUnavailableMessage()', () => {
  it('memberi pesan ID dan EN untuk layanan yang gangguan', () => {
    const err = new RunCodeError(503, 'SERVICE_UNAVAILABLE')
    expect(serviceUnavailableMessage(err, 'id')).toContain('bukan kesalahan kodemu')
    expect(serviceUnavailableMessage(err, 'en')).toContain('not a mistake in your code')
  })

  it('mengembalikan null untuk galat lain', () => {
    expect(serviceUnavailableMessage(new RunCodeError(429), 'id')).toBeNull()
    expect(serviceUnavailableMessage(new RunCodeError(408), 'en')).toBeNull()
    expect(serviceUnavailableMessage(new TypeError('Failed to fetch'), 'id')).toBeNull()
  })
})
