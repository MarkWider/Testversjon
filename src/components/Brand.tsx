import type { CSSProperties } from 'react'

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

export function Logo() {
  return (
    <picture>
      <source media="(prefers-color-scheme: dark)" srcSet={asset('design/logo/logo-mork.svg')} />
      <img src={asset('design/logo/logo-lys.svg')} width="477" height="148" alt="" />
    </picture>
  )
}

/** White theme icon on a round button in the theme colour (design package). */
export function ThemeBadge({ icon, color }: { icon: string; color: string }) {
  const mask = `url(${asset(`design/temaikoner-lys/${icon}.svg`)}) center / contain no-repeat`
  return (
    <span className="theme-badge" style={{ background: `var(${color})` }} aria-hidden="true">
      <span style={{ WebkitMask: mask, mask } as CSSProperties} />
    </span>
  )
}
