import { MediaBlock } from '@/blocks/MediaBlock/Component'
import {
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedLinkNode,
  type DefaultTypedEditorState,
} from '@payloadcms/richtext-lexical'
import {
  JSXConvertersFunction,
  LinkJSXConverter,
  RichText as ConvertRichText,
} from '@payloadcms/richtext-lexical/react'

import { CodeBlock, CodeBlockProps } from '@/blocks/Code/Component'

import type {
  BannerBlock as BannerBlockProps,
  CallToActionBlock as CTABlockProps,
  GalleryBlock as GalleryBlockProps,
  MediaBlock as MediaBlockProps,
} from '@/payload-types'
import { BannerBlock } from '@/blocks/Banner/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { GalleryBlock } from '@/blocks/Gallery/Component'
import { cn } from '@/utilities/ui'
import { highlightedTextJSXConverter } from '@/components/RichText/highlightedTextConverter'
import type { Locale } from '@/i18n/config'
import { docPath } from '@/i18n/paths'
import { getRequestLocale } from '@/i18n/server'

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<
      CTABlockProps | MediaBlockProps | GalleryBlockProps | BannerBlockProps | CodeBlockProps
    >

const internalDocToHref =
  (locale: Locale) =>
  ({ linkNode }: { linkNode: SerializedLinkNode }) => {
    const { value, relationTo } = linkNode.fields.doc!
    if (typeof value !== 'object') {
      throw new Error('Expected value to be an object')
    }
    return docPath(locale, relationTo, value.slug as string | null | undefined) ?? `/${locale}`
  }

const makeConverters =
  (locale: Locale): JSXConvertersFunction<NodeTypes> =>
  ({ defaultConverters }) => ({
  ...defaultConverters,
  ...highlightedTextJSXConverter,
  ...LinkJSXConverter({ internalDocToHref: internalDocToHref(locale) }),
  blocks: {
    banner: ({ node }) => <BannerBlock className="col-start-2 mb-4" {...node.fields} />,
    mediaBlock: ({ node }) => (
      <MediaBlock
        className="col-start-1 col-span-3"
        imgClassName="m-0"
        {...node.fields}
        captionClassName="mx-auto max-w-[48rem]"
        enableGutter={false}
        disableInnerContainer={true}
      />
    ),
    gallery: ({ node }) => (
      <GalleryBlock
        className="col-start-1 col-span-3 my-4"
        disableInnerContainer={true}
        {...node.fields}
      />
    ),
    code: ({ node }) => <CodeBlock className="col-start-2" {...node.fields} />,
    cta: ({ node }) => <CallToActionBlock {...node.fields} />,
  },
})

/** The editor leaves empty paragraphs after the last block; they would only add a gap at the end. */
const trimEnd = (data: DefaultTypedEditorState): DefaultTypedEditorState => {
  const children = data?.root?.children
  if (!children?.length) return data
  let end = children.length
  while (end > 0) {
    const node = children[end - 1] as { type: string; children?: unknown[] }
    if (node.type !== 'paragraph' || node.children?.length) break
    end--
  }
  return end === children.length
    ? data
    : { ...data, root: { ...data.root, children: children.slice(0, end) } }
}

type Props = {
  data: DefaultTypedEditorState
  enableGutter?: boolean
  enableProse?: boolean
  /**
   * Locale for internal links. Server components can omit it (read from the request); client
   * components must pass `useLocale()`.
   */
  locale?: Locale
} & React.HTMLAttributes<HTMLDivElement>

export default function RichText(props: Props) {
  const { className, enableProse = true, enableGutter = true, locale, data, ...rest } = props
  return (
    <ConvertRichText
      data={trimEnd(data)}
      converters={makeConverters(locale ?? getRequestLocale())}
      className={cn(
        'payload-richtext',
        {
          container: enableGutter,
          'max-w-none': !enableGutter,
          'mx-auto prose md:prose-md dark:prose-invert': enableProse,
        },
        className,
      )}
      {...rest}
    />
  )
}
