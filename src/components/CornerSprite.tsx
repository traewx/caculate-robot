import { useEffect, useMemo, useRef, useState } from 'react'

type CornerSpriteProps = {
  size?: number
  frameMs?: number
}

const frames = [
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%201%20of%2012%2C%20heartbeat%20animation%2C%20slightly%20compressed%20small%20heart%20shape&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%202%20of%2012%2C%20heartbeat%20animation%2C%20compressed%20and%20squashed%20wider&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%203%20of%2012%2C%20heartbeat%20animation%2C%20begin%20expanding%20slightly%20taller&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%204%20of%2012%2C%20heartbeat%20animation%2C%20expanding%20more%20volume&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%205%20of%2012%2C%20heartbeat%20animation%2C%20almost%20full%20expansion&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%206%20of%2012%2C%20heartbeat%20animation%2C%20maximum%20expansion%20puffed%20up&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%207%20of%2012%2C%20heartbeat%20animation%2C%20slightly%20relaxing%20from%20peak&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%208%20of%2012%2C%20heartbeat%20animation%2C%20shrinking%20toward%20normal&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%209%20of%2012%2C%20heartbeat%20animation%2C%20slightly%20smaller%20and%20denser&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%2010%20of%2012%2C%20heartbeat%20animation%2C%20compressing%20again%20wider&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%2011%20of%2012%2C%20heartbeat%20animation%2C%20small%20squash%20before%20loop&image_size=square',
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=pixel%20art%20sprite%2C%2064x64%2C%20cute%20jelly%20heart%20creature%2C%20transparent%20background%2C%20centered%2C%20clean%20outline%2C%20limited%20palette%20pink%20and%20red%2C%20soft%20highlight%2C%20no%20text%2C%20no%20border%2C%20frame%2012%20of%2012%2C%20heartbeat%20animation%2C%20return%20to%20slightly%20compressed%20small%20shape&image_size=square',
]

export function CornerSprite({ size = 64, frameMs = 70 }: CornerSpriteProps) {
  const [frame, setFrame] = useState(0)
  const reduceMotion = useRef(false)

  const style = useMemo(
    () => ({
      width: `${size}px`,
      height: `${size}px`,
    }),
    [size],
  )

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    reduceMotion.current = Boolean(media?.matches)
    if (media?.addEventListener) {
      const onChange = (e: MediaQueryListEvent) => {
        reduceMotion.current = e.matches
      }
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    }
    return
  }, [])

  useEffect(() => {
    const imgs = frames.map((src) => {
      const img = new Image()
      img.src = src
      return img
    })
    return () => {
      imgs.forEach((img) => {
        img.onload = null
        img.onerror = null
      })
    }
  }, [])

  useEffect(() => {
    if (reduceMotion.current) return
    const id = window.setInterval(() => {
      setFrame((f) => (f + 1) % frames.length)
    }, frameMs)
    return () => window.clearInterval(id)
  }, [frameMs])

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-4 z-20 select-none"
      style={style}
    >
      <img
        src={frames[frame]}
        alt="心跳精灵"
        className="h-full w-full object-contain opacity-90 drop-shadow-[0_0_18px_rgba(255,92,138,0.55)]"
        draggable={false}
        decoding="async"
        loading="eager"
      />
    </div>
  )
}

