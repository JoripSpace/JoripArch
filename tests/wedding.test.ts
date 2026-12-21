import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import worker from '../src/index.ts'
import { memoryD1 } from './support/sqlite.ts'

const origin = 'https://wedding.example.test'

function setup() {
  const { db, sqlite, close } = memoryD1(true)
  const env = { DB: db, SESSION_HASH_SALT: 'salt', DATA_ENCRYPTION_KEY: 'wedding-data-encryption-key-0001' }
  const call = (path: string, init: RequestInit = {}) => worker.request(origin + path, {
    ...init, headers: { Origin: origin, 'CF-Connecting-IP': '198.51.100.4', 'Content-Type': 'application/json', ...(init.headers as Record<string, string> ?? {}) },
  }, env)
  return { sqlite, close, call }
}

/** 문제 문자열에서 답을 계산한다. 실제 하객은 화면의 문제를 보고 직접 입력한다. */
const solve = (question: string) => String(question.match(/\d+/g)!.map(Number).reduce((a, b) => a + b, 0))

test('하객은 자동 입력 방지 문제를 풀고 방명록에 축하 메시지를 남긴다', async () => {
  const { sqlite, close, call } = setup()
  try {
    const before = await (await call('/api/cms/v1/boards/guestbook/posts?pageSize=10')).json()
    assert.equal(before.data.length, 2)
    assert.equal(before.data[0].title, '민호 선배')

    const captcha = await (await call('/api/boards/guestbook/captcha')).json()
    assert.match(captcha.question, /^\d \+ \d = \?$/)
    const wrong = await call('/boards/guestbook/write', { method: 'POST', body: JSON.stringify({ title: '수빈', guest_name: '수빈', body: '축하해요', excerpt: '축하해요', password: crypto.randomUUID(), captcha_token: captcha.token, captcha_answer: '99' }) })
    assert.equal(wrong.status, 400)

    const next = await (await call('/api/boards/guestbook/captcha')).json()
    const res = await call('/boards/guestbook/write', { method: 'POST', body: JSON.stringify({ title: '수빈', guest_name: '수빈', body: '두 분 결혼 축하드려요!', excerpt: '두 분 결혼 축하드려요!', password: crypto.randomUUID(), captcha_token: next.token, captcha_answer: solve(next.question) }) })
    assert.equal(res.status, 200)
    assert.equal((await res.json()).pending, false)

    const after = await (await call('/api/cms/v1/boards/guestbook/posts?pageSize=10')).json()
    assert.equal(after.data[0].title, '수빈')
    assert.equal(after.data[0].excerpt, '두 분 결혼 축하드려요!')
    const stored = sqlite.prepare("SELECT guest_email,guest_password_hash FROM posts WHERE title='수빈'").get() as { guest_email: string; guest_password_hash: string }
    assert.equal(stored.guest_email, '')
    assert.ok(stored.guest_password_hash)

    const foreign = await call('/boards/guestbook/write', { method: 'POST', headers: { Origin: 'https://evil.example' }, body: '{}' })
    assert.equal(foreign.status, 403)
  } finally { close() }
})

test('글 작성 권한이 관리자인 게시판에는 공개 글쓰기를 할 수 없다', async () => {
  const { close, call } = setup()
  try {
    assert.equal((await call('/api/boards/accounts/captcha')).status, 200)
    const res = await call('/boards/accounts/write', { method: 'POST', body: JSON.stringify({ title: '계좌', guest_name: '누군가', body: '바꿔치기', password: crypto.randomUUID() }) })
    assert.equal(res.status, 403)
    assert.equal((await call('/boards/guestbook')).status, 404)
  } finally { close() }
})

test('참석 여부는 암호화되어 저장된다', async () => {
  const { sqlite, close, call } = setup()
  try {
    const { data } = await (await call('/api/cms/v1/forms/rsvp')).json()
    assert.equal(data.state, 'open')
    const values = { name: '박하객', side: '신부측', attend: '참석합니다', guests: '2명', meal: '식사합니다' }
    const res = await call('/api/cms/v1/forms/rsvp/submissions', { method: 'POST', headers: { 'Idempotency-Key': createHash('sha256').update('rsvp').digest('hex').slice(0, 32) }, body: JSON.stringify({ version: data.version, consent: true, values }) })
    assert.equal(res.status, 201)
    const row = sqlite.prepare("SELECT payload_cipher FROM form_submissions WHERE form_id='rsvp'").get() as { payload_cipher: string }
    assert.doesNotMatch(row.payload_cipher, /박하객/)
  } finally { close() }
})

test('예식 정보와 계좌번호는 공개 API의 입력 항목으로 전달된다', async () => {
  const { close, call } = setup()
  try {
    const wedding = await (await call('/api/cms/v1/boards/wedding/posts?pageSize=1')).json()
    assert.equal(wedding.data[0].fields.date, '2027-05-15')
    assert.equal(wedding.data[0].fields.groom, '김도윤')
    const accounts = await (await call('/api/cms/v1/boards/accounts/posts?pageSize=20')).json()
    assert.equal(accounts.data.length, 4)
    assert.ok(accounts.data.every((item: { fields: Record<string, string> }) => item.fields.bank && item.fields.number))
  } finally { close() }
})
