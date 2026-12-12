'use client'

import Link from 'next/link'
import { useEffect, type MutableRefObject } from 'react'

import { PRIVACY_NOTICE_TEXT } from '@/lib/privacyNotice'

type Props = {
  className?: string
  linkClassName?: string
  /** Receives the ISO time the notice was first rendered (`privacyNoticeShownAt`). */
  shownAtRef: MutableRefObject<string | null>
}

/** Standard privacy notice for website enquiry forms; styling comes from the host form. */
export function EnquiryPrivacyNotice({ className, linkClassName, shownAtRef }: Props) {
  useEffect(() => {
    shownAtRef.current ??= new Date().toISOString()
  }, [shownAtRef])

  return (
    <p className={className}>
      {PRIVACY_NOTICE_TEXT}{' '}
      <Link href="/privacy-policy" className={linkClassName}>
        Privacy Policy
      </Link>
      .
    </p>
  )
}
