import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { foodImages } from './foodImages'

type Props = {
  name: string
  alt?: string
  className?: string
  fallbackSrc?: string
}

export default function FoodImage({ name, alt, className = '', fallbackSrc }: Props) {
  const [failed, setFailed] = useState(false)
  const asset = foodImages[name]
  const src = asset?.src || (fallbackSrc ? `${fallbackSrc}?auto=format&fit=crop&w=800&q=80` : undefined)
  const accessibleName = alt || name

  if (!src || failed) {
    return (
      <span
        className={`flex h-full w-full flex-col items-center justify-center gap-1.5 bg-stone-100 text-xs font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 ${className}`}
        role="img"
        aria-label={`${accessibleName} image unavailable`}
      >
        <ImageOff size={22} />
        <span>{accessibleName}</span>
      </span>
    )
  }

  return (
    <img
      className={className}
      src={src}
      alt={accessibleName}
      title={asset ? `Photo: ${asset.credit}${asset.license ? ` · ${asset.license}` : ''} · Source: ${asset.source}` : accessibleName}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
