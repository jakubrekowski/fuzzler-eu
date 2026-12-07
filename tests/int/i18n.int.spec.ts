import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'

import { docPath, routes, splitLocale, switchLocalePath } from '@/i18n/paths'
import { getDictionary } from '@/i18n/dictionaries'
import { proxy } from '@/proxy'

describe('i18n paths', () => {
  it('builds localized routes', () => {
    expect(routes.page('pl', 'home')).toBe('/pl')
    expect(routes.page('en', 'about')).toBe('/en/about')
    expect(routes.post('en', 'hello')).toBe('/en/posts/hello')
    expect(routes.postsPage('pl', 1)).toBe('/pl/posts')
    expect(routes.postsPage('pl', 3)).toBe('/pl/posts/page/3')
    expect(routes.seasonArchive('pl', 's1')).toBe('/pl/posts/archiwum/s1')
    expect(routes.seasonArchive('en', 's1')).toBe('/en/posts/archive/s1')
    expect(docPath('pl', 'posts', 'x')).toBe('/pl/posts/x')
    expect(docPath('en', 'pages', null)).toBeNull()
  })

  it('switches the language of a path', () => {
    expect(splitLocale('/en/posts/x')).toEqual({ locale: 'en', rest: '/posts/x' })
    expect(switchLocalePath('/pl', 'en')).toBe('/en')
    expect(switchLocalePath('/pl/posts/archiwum/s1', 'en')).toBe('/en/posts/archive/s1')
    expect(switchLocalePath('/en/posts/archive/s1', 'pl')).toBe('/pl/posts/archiwum/s1')
  })

  it('has plural forms per language', () => {
    expect(getDictionary('pl').posts.count(1)).toBe('1 wpis')
    expect(getDictionary('pl').posts.count(3)).toBe('3 wpisy')
    expect(getDictionary('pl').posts.count(5)).toBe('5 wpisów')
    expect(getDictionary('pl').posts.count(22)).toBe('22 wpisy')
    expect(getDictionary('en').posts.count(1)).toBe('1 post')
    expect(getDictionary('en').posts.count(2)).toBe('2 posts')
  })
})

describe('proxy', () => {
  const run = (path: string, headers: Record<string, string> = {}) =>
    proxy(new NextRequest(new URL(path, 'https://fuzzler.test'), { headers }))

  it('sends / to the preferred language', () => {
    expect(run('/', { 'accept-language': 'en-US,en;q=0.9' }).headers.get('location')).toBe(
      'https://fuzzler.test/en',
    )
    expect(run('/', { 'accept-language': 'de-DE' }).headers.get('location')).toBe('https://fuzzler.test/pl')
    expect(
      run('/', { 'accept-language': 'en', cookie: 'NEXT_LOCALE=pl' }).headers.get('location'),
    ).toBe('https://fuzzler.test/pl')
  })

  it('permanently redirects legacy URLs to Polish', () => {
    const response = run('/posts/hello?x=1')
    expect(response.status).toBe(308)
    expect(response.headers.get('location')).toBe('https://fuzzler.test/pl/posts/hello?x=1')
  })

  it('rewrites translated segments', () => {
    expect(run('/en/posts/archive/s1').headers.get('x-middleware-rewrite')).toBe(
      'https://fuzzler.test/en/posts/archiwum/s1',
    )
    expect(run('/pl/posts/hello').headers.get('x-middleware-rewrite')).toBeNull()
  })
})
