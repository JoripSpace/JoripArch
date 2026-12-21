import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/index.ts'
import { parseRange } from '../frontend/routes.ts'
import { ASSETS } from '../frontend/generated.ts'
import { memoryD1 } from './support/sqlite.ts'

test('구간 요청 해석: 시작·끝, 끝 생략, 뒤에서부터, 잘못된 값', () => {
  assert.equal(parseRange(undefined, 100), null)
  assert.deepEqual(parseRange('bytes=0-1', 100), [0, 1])
  assert.deepEqual(parseRange('bytes=10-', 100), [10, 99])
  assert.deepEqual(parseRange('bytes=90-500', 100), [90, 99])
  assert.deepEqual(parseRange('bytes=-20', 100), [80, 99])
  for (const bad of ['bytes=100-', 'bytes=5-2', 'bytes=-0', 'bytes=-', 'items=0-1', 'bytes=0-1,4-5']) assert.equal(parseRange(bad, 100), 'invalid', bad)
})

test('배경 음악은 사파리 재생에 필요한 구간 응답(206)을 지원한다', async () => {
  const { db, close } = memoryD1(true)
  const env = { DB: db, SESSION_HASH_SALT: 'salt', DATA_ENCRYPTION_KEY: 'wedding-data-encryption-key-0001' }
  try {
    const size = Buffer.from(ASSETS['/bgm.mp3'].data, 'base64').length
    assert.ok(size > 100_000 && size < 2_000_000, 'bgm size ' + size)
    const full = await worker.request('https://w.test/bgm.mp3', {}, env)
    assert.equal(full.status, 200)
    assert.equal(full.headers.get('Content-Type'), 'audio/mpeg')
    assert.equal(full.headers.get('Accept-Ranges'), 'bytes')
    assert.equal((await full.arrayBuffer()).byteLength, size)

    const head = await worker.request('https://w.test/bgm.mp3', { headers: { Range: 'bytes=0-1' } }, env)
    assert.equal(head.status, 206)
    assert.equal(head.headers.get('Content-Range'), `bytes 0-1/${size}`)
    assert.equal((await head.arrayBuffer()).byteLength, 2)

    const bad = await worker.request('https://w.test/bgm.mp3', { headers: { Range: `bytes=${size}-` } }, env)
    assert.equal(bad.status, 416)
    assert.equal(bad.headers.get('Content-Range'), `bytes */${size}`)
  } finally {
    close()
  }
})

test('연락하기 항목: 신랑·신부와 혼주 연락처가 공개 API에 실린다', async () => {
  const { db, close } = memoryD1(true)
  const env = { DB: db, SESSION_HASH_SALT: 'salt', DATA_ENCRYPTION_KEY: 'wedding-data-encryption-key-0001' }
  try {
    const res = await worker.request('https://w.test/api/cms/v1/boards/wedding/posts?pageSize=1', {}, env)
    const { data: [item] } = await res.json() as { data: { fields: Record<string, string> }[] }
    for (const key of ['groom_phone', 'bride_phone', 'groom_father_phone', 'groom_mother_phone', 'bride_father_phone', 'bride_mother_phone'])
      assert.equal(item.fields[key], '010-0000-0000', key)
    assert.equal(item.fields.phone, '02-000-0000')
  } finally {
    close()
  }
})
