import { expect, it } from 'vitest'
import { buildShareImageSvg } from './shareImage'

const svg = buildShareImageSvg({
  title: '投資タイムマシン',
  conditions: ['S&P 500／毎月30,000円'],
  period: '2020年1月〜2025年12月',
  rows: [{ label: '<評価額 "A">', value: '3,000,000円' }],
})

it('条件・期間・指標値を表示する', () => {
  expect(svg).toContain('毎月30,000円')
  expect(svg).toContain('2020年1月〜2025年12月')
  expect(svg).toContain('3,000,000円')
})

it('XMLの特殊文字をエスケープする', () => {
  expect(svg).toContain('S&amp;P 500')
  expect(svg).toContain('&lt;評価額 &quot;A&quot;&gt;')
  expect(svg).not.toContain('<評価額')
})

it('外部参照のない1200×630のSVGを生成する', () => {
  expect(svg).toMatch(/<svg[^>]*width="1200"[^>]*height="630"/)
  expect(svg).not.toMatch(/href\s*=|url\(|@import/i)
})
