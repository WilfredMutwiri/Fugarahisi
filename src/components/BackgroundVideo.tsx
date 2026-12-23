import { useEffect, useRef, useState } from 'react'
import { cx } from './ui'

interface NetworkInfo { saveData?: boolean; effectiveType?: string }

/**
 * Decide once, up front, whether a decorative video is worth downloading.
 * Skips it on data-saver, slow (2G/3G) links, reduced-motion, or when the
 * slot isn't on screen at this viewport size (`media`).
 */
function videoAllowed(media?: string) {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (media && !window.matchMedia(media).matches) return false
  const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection
  if (conn?.saveData) return false
  if (conn?.effectiveType && /(^|-)(2g|3g)$/.test(conn.effectiveType)) return false
  return true
}

/**
 * Progressive background: the poster image always renders first. Only after it
 * has loaded is the video element mounted, and the video stays invisible until
 * the browser reports it can play through without stalling — then it fades in.
 * On any failure the still image simply remains.
 */
export function BackgroundVideo({ poster, webm, mp4, media, className, position = 'center' }: {
  poster: string; webm: string; mp4: string; media?: string; className?: string
  /** CSS object-position for the image and video, e.g. '75% 60%'. */
  position?: string
}) {
  const [allowed] = useState(() => videoAllowed(media))
  const [posterLoaded, setPosterLoaded] = useState(false)
  const [ready, setReady] = useState(false)
  const ref = useRef<HTMLVideoElement>(null)

  // Pause while the tab is hidden to save battery and data.
  useEffect(() => {
    const onVis = () => {
      const v = ref.current
      if (!v) return
      if (document.hidden) v.pause()
      else v.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  return (
    <div className={cx('absolute inset-0 overflow-hidden', className)} aria-hidden>
      <img
        src={poster}
        alt=""
        onLoad={() => setPosterLoaded(true)}
        className="absolute inset-0 size-full object-cover"
        style={{ objectPosition: position }}
      />
      {allowed && posterLoaded && (
        <video
          ref={ref}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          poster={poster}
          onCanPlayThrough={(e) => {
            e.currentTarget.play().then(() => setReady(true)).catch(() => {})
          }}
          style={{ objectPosition: position }}
          className={cx('absolute inset-0 size-full object-cover transition-opacity duration-1000', ready ? 'opacity-100' : 'opacity-0')}
        >
          <source src={webm} type="video/webm" />
          <source src={mp4} type="video/mp4" />
        </video>
      )}
    </div>
  )
}
