'use client'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React, { useState, useEffect } from 'react'
import { useDebounce } from '@/utilities/useDebounce'
import { useRouter } from 'next/navigation'
import { useDictionary, useLocale } from '@/i18n/client'
import { routes } from '@/i18n/paths'

export const Search: React.FC = () => {
  const [value, setValue] = useState('')
  const router = useRouter()
  const locale = useLocale()
  const t = useDictionary()

  const debouncedValue = useDebounce(value)

  useEffect(() => {
    router.push(routes.search(locale, debouncedValue || undefined))
  }, [debouncedValue, router, locale])

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
        }}
      >
        <Label htmlFor="search" className="sr-only">
          {t.common.search}
        </Label>
        <Input
          id="search"
          onChange={(event) => {
            setValue(event.target.value)
          }}
          placeholder={t.search.placeholder}
          className="h-14 rounded-full border-veil/15 bg-graphite-dark px-6 text-lg text-cream placeholder:text-cream-dim/50 focus-visible:border-orange"
        />
        <button type="submit" className="sr-only">
          {t.common.search}
        </button>
      </form>
    </div>
  )
}
