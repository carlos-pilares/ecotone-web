import { Divider } from '@/components/ds/Divider'
import { EcotoneTextLink } from '@/components/ds/EcotoneTextLink'
import { MFC2027_CALENDLY_URL } from '@/app/manu-field-crew-2027/mfc2027-campaign'
import { DEFAULT_WHATSAPP_URL } from '@/data/cmsApproved/siteSettingsApprovedContent'

import './ds.css'

export function ConnectWithUs() {
  return (
    <section className="ds-connect">
      <h2 className="ds-connect__title">Let’s connect</h2>
      <p className="ds-connect__lede">Need help planning your journey? We’re here for you.</p>
      <div className="ds-connect__actions">
        <div className="ds-connect__row">
          <div>
            <p className="ds-connect__heading">Chat on WhatsApp</p>
            <p className="ds-connect__copy">Ask us a quick question.</p>
          </div>
          <EcotoneTextLink href={DEFAULT_WHATSAPP_URL}>Start a chat</EcotoneTextLink>
        </div>
        <Divider />
        <div className="ds-connect__row">
          <div>
            <p className="ds-connect__heading">Book a call</p>
            <p className="ds-connect__copy">Talk through your travel plans.</p>
          </div>
          <EcotoneTextLink href={MFC2027_CALENDLY_URL}>Find a time</EcotoneTextLink>
        </div>
      </div>
    </section>
  )
}
