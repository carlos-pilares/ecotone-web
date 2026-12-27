'use client'

import { PhoneInput, PHONE_INPUT_CLASS_PRESETS } from '@/components/phone'
import type { PhoneFormValue } from '@/lib/phone/normalize'

import '@/components/ui/ecotone-forms.css'

export function InternationalPhoneField({
  value,
  onChange,
  label = 'WhatsApp / phone (optional)',
}: {
  value: PhoneFormValue
  onChange: (next: PhoneFormValue) => void
  label?: string
}) {
  return (
    <PhoneInput
      label={label}
      value={value}
      onChange={onChange}
      classNames={PHONE_INPUT_CLASS_PRESETS.ecotone}
    />
  )
}
