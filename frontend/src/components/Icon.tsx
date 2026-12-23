import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'

/** Thin wrapper so every icon is fixed-width and decorative by default. */
export function Icon({ icon, className, label, spin }: { icon: IconDefinition; className?: string; label?: string; spin?: boolean }) {
  return (
    <FontAwesomeIcon
      icon={icon}
      className={className}
      fixedWidth
      spin={spin}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      title={label}
    />
  )
}
