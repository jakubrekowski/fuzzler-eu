import React from 'react'
import { CMSLink } from '@/components/Link'

interface ActionButtonProps {
  link: any // CMS Link data
  className?: string
  size?: 'default' | 'lg' | 'sm'
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  link,
  className,
  size = 'default',
  onClick,
}) => {
  if (!link) return null

  const appearance =
    link.appearance === 'disabled'
      ? 'disabled'
      : link.appearance === 'outline'
        ? 'outline'
        : 'default'

  return (
    <CMSLink
      {...link}
      appearance={appearance}
      size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'}
      className={className}
      onClick={onClick}
    />
  )
}
