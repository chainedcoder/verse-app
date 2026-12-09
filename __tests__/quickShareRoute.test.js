import { POST } from '../app/api/quick-share/route'
import { createAnonShare, updateAnonShare } from '@/app/actions/poems'
import { saveQuickShare } from '../lib/quickShareClient'

jest.mock('next/server', () => ({
  NextResponse: {
    json: jest.fn().mockImplementation((data, options) => ({
      status: options?.status || 200,
      json: () => Promise.resolve(data),
    })),
  },
}))

jest.mock('@/app/actions/poems', () => ({
  createAnonShare: jest.fn(),
  updateAnonShare: jest.fn(),
}))

const post = (body) => POST({
  json: async () => (typeof body === 'string' ? JSON.parse(body) : body),
})

const piece = { title: 'Whispers', fullText: 'line one\nline two', customAuthorName: 'Ann' }

describe('POST /api/quick-share', () => {
  beforeEach(() => jest.clearAllMocks())

  it('creates a new piece when no poemId is given', async () => {
    createAnonShare.mockResolvedValue({ poemId: 'p1', updated: false })
    const res = await post(piece)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ poemId: 'p1', updated: false })
    expect(createAnonShare).toHaveBeenCalledWith(piece)
    expect(updateAnonShare).not.toHaveBeenCalled()
  })

  it('updates the existing piece instead of creating a duplicate', async () => {
    updateAnonShare.mockResolvedValue({ poemId: 'p1', updated: true })
    const res = await post({ ...piece, poemId: 'p1' })
    expect(await res.json()).toEqual({ poemId: 'p1', updated: true })
    expect(updateAnonShare).toHaveBeenCalledWith('p1', piece)
    expect(createAnonShare).not.toHaveBeenCalled()
  })

  it('falls back to creating a piece when the poemId is not the guest\'s', async () => {
    updateAnonShare.mockResolvedValue({ error: 'Unauthorized' })
    createAnonShare.mockResolvedValue({ poemId: 'p2', updated: false })
    const res = await post({ ...piece, poemId: 'someone-elses' })
    expect(await res.json()).toEqual({ poemId: 'p2', updated: false })
    expect(createAnonShare).toHaveBeenCalledWith(piece)
  })

  it('rejects missing text and malformed bodies', async () => {
    expect((await post({ title: ' ', fullText: 'x' })).status).toBe(400)
    expect((await post({ title: 'x' })).status).toBe(400)
    expect((await post('not json')).status).toBe(400)
    expect(createAnonShare).not.toHaveBeenCalled()
  })

  it('reports a server error when nothing could be saved', async () => {
    createAnonShare.mockResolvedValue({})
    const res = await post(piece)
    expect(res.status).toBe(500)
    expect((await res.json()).error).toBeTruthy()
  })
})

describe('saveQuickShare client helper', () => {
  afterEach(() => { delete global.fetch })

  it('posts the piece as JSON and returns the saved poem id', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ poemId: 'p1', updated: false }) })
    await expect(saveQuickShare({ ...piece, poemId: undefined })).resolves.toEqual({ poemId: 'p1', updated: false })
    const [url, init] = global.fetch.mock.calls[0]
    expect(url).toBe('/api/quick-share')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ poemId: null, ...piece })
  })

  it('returns a readable error on failure responses and network errors', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({ error: 'A title and poem are required.' }) })
    await expect(saveQuickShare(piece)).resolves.toEqual({ error: 'A title and poem are required.' })
    global.fetch = jest.fn().mockRejectedValue(new Error('offline'))
    await expect(saveQuickShare(piece)).resolves.toEqual({ error: expect.stringMatching(/still saved here/) })
  })
})
