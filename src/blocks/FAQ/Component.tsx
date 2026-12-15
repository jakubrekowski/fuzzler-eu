'use client'

import React, { useState } from 'react'
import type { FAQBlock as FAQBlockProps } from '@/payload-types'
import { SectionHeader } from '@/components/SectionHeader'
import { HighlightedText } from '@/components/HighlightedText'
import { cn } from '@/utilities/ui'
import { Plus } from 'lucide-react'

export const FAQBlockComponent: React.FC<FAQBlockProps> = (props) => {
  const { tagline, title, description, questions, anchor } = props
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="container py-24" id={anchor || undefined}>
      {(tagline || title || description) && (
        <SectionHeader tagline={tagline} title={title || ''} description={description} />
      )}

      {/* A plain divided list — no card per question */}
      <div className="fz-faq max-w-4xl divide-y divide-veil/10 border-y border-veil/10">
        {questions?.map((item, index) => {
          const isOpen = openIndex === index
          return (
            <div className="fz-faq-item" key={index}>
              <h3>
                <button
                  type="button"
                  id={`faq-q-${index}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${index}`}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                >
                  <span className="font-rajdhani text-lg font-bold uppercase leading-tight tracking-[0.04em] text-cream transition-colors group-hover:text-orange sm:text-xl">
                    <HighlightedText>{item.question}</HighlightedText>
                  </span>
                  <Plus
                    aria-hidden
                    size={22}
                    strokeWidth={2}
                    className={cn(
                      'shrink-0 text-orange transition-transform duration-200',
                      isOpen && 'rotate-45',
                    )}
                  />
                </button>
              </h3>

              <div
                id={`faq-a-${index}`}
                role="region"
                aria-labelledby={`faq-q-${index}`}
                className={cn(
                  'grid transition-[grid-template-rows] duration-200 ease-out',
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div className="overflow-hidden">
                  <p className="max-w-3xl pb-6 text-[17px] leading-relaxed text-cream-dim sm:text-lg">
                    <HighlightedText>{item.answer}</HighlightedText>
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
