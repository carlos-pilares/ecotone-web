type IconProps = {
  className?: string
  title?: string
}

function DsImg({
  src,
  className,
  title,
  size = 24,
}: IconProps & { src: string; size?: number }) {
  return (
    // Decorative brand glyphs exported from the Figma Design System.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={title ?? ''}
      width={size}
      height={size}
      className={['ds-icon', className].filter(Boolean).join(' ')}
      style={{ ['--ds-icon-size' as string]: `${size}px` }}
      aria-hidden={title ? undefined : true}
    />
  )
}

export function IconChevronRight(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-right.svg" size={16} {...props} />
}

export function IconChevronLeft(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-left.svg" size={16} {...props} />
}

export function IconChevronLeftWhite(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-left-white.svg" size={24} {...props} />
}

export function IconChevronRightWhite(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-right-white.svg" size={24} {...props} />
}

export function IconChevronLeftDark(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-left.svg" size={24} {...props} />
}

export function IconChevronRightDark(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-right.svg" size={24} {...props} />
}

export function IconExternal(props: IconProps) {
  return <DsImg src="/ds/icons/external-white.svg" size={24} {...props} />
}

export function IconExternalDark(props: IconProps) {
  return <DsImg src="/ds/icons/external-dark.svg" size={24} {...props} />
}

export function IconChevronRightBlue(props: IconProps) {
  return <DsImg src="/ds/icons/chevron-right-blue.svg" size={16} {...props} />
}

export function IconMenu({ tone = 'solid', ...props }: IconProps & { tone?: 'solid' | 'on-media' }) {
  return <DsImg src={tone === 'on-media' ? '/ds/icons/menu-on-media.svg' : '/ds/icons/menu-solid.svg'} {...props} />
}

export function IconClose(props: IconProps) {
  return <DsImg src="/ds/icons/close.svg" size={20} {...props} />
}

export function IconPlus({
  tone = 'dark',
  size = 20,
  ...props
}: IconProps & { tone?: 'dark' | 'light'; size?: number }) {
  return <DsImg src={tone === 'light' ? '/ds/icons/plus-white.svg' : '/ds/icons/plus.svg'} size={size} {...props} />
}

export function IconMinus(props: IconProps) {
  return <DsImg src="/ds/icons/minus.svg" size={20} {...props} />
}

export function IconStar({ surface = 'light', ...props }: IconProps & { surface?: 'light' | 'dark' }) {
  return <DsImg src={surface === 'dark' ? '/ds/icons/star-filled-dark.svg' : '/ds/icons/star-filled.svg'} size={14} {...props} />
}

export function IconClock(props: IconProps) {
  return <DsImg src="/ds/icons/clock.svg" size={18} {...props} />
}

export function IconLeaf(props: IconProps) {
  return <DsImg src="/ds/icons/leaf.svg" size={18} {...props} />
}

export function IconInformation(props: IconProps) {
  return <DsImg src="/ds/icons/information.svg" size={18} {...props} />
}

export function IconInstagram(props: IconProps) {
  return <DsImg src="/ds/icons/social-instagram.svg" size={40} {...props} />
}

export function IconFacebook(props: IconProps) {
  return <DsImg src="/ds/icons/social-facebook.svg" size={40} {...props} />
}

export function IconLinkedIn(props: IconProps) {
  return <DsImg src="/ds/icons/social-linkedin.svg" size={40} {...props} />
}

export function IconLeafFeature(props: IconProps) {
  return <DsImg src="/ds/icons/leaf-ecotone.svg" size={32} {...props} />
}
