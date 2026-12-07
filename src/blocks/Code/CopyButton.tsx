'use client'
import { Button } from '@/components/ui/button'
import { CopyIcon } from '@payloadcms/ui/icons/Copy'
import { useState } from 'react'
import { useDictionary } from '@/i18n/client'

export function CopyButton({ code }: { code: string }) {
  const t = useDictionary().code
  const [copied, setCopied] = useState(false)

  function updateCopyStatus() {
    if (!copied) {
      setCopied(true)
      setTimeout(() => {
        setCopied(false)
      }, 1000)
    }
  }

  return (
    <div className="flex justify-end align-middle">
      <Button
        className="flex gap-1"
        variant={'secondary'}
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          updateCopyStatus()
        }}
      >
        <p>{copied ? t.copied : t.copy}</p>
        <CopyIcon />
      </Button>
    </div>
  )
}
