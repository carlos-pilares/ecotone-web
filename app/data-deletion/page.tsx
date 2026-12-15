import type { Metadata } from 'next'

import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { LegalEntityIdentity } from '@/components/legal/LegalEntityIdentity'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { ECOTONE_LEGAL_ENTITY } from '@/lib/ecotoneLegalEntity'

import '../experiences/experience-surface.css'
import '../privacy-policy/privacy-surface.css'

export const metadata: Metadata = {
  title: 'Data Deletion Instructions | Ecotone',
  description:
    'How to request deletion of personal data held by ECOTONE S.A.C. (Ecotone), including data received through Meta messaging platforms.',
}

export default function DataDeletionPage() {
  return (
    <EcotoneV2Client solidMainNav>
      <div className="legal-page">
        <IsotipoDefs />
        <SiteHeader />
        <main className="legal-main">
          <div className="legal-inner">
            <header className="legal-header">
              <h1 className="legal-title">Data Deletion Instructions</h1>
              <p className="legal-updated">Last updated: 15 December 2026</p>
            </header>

            <section className="legal-section">
              <h2 className="legal-section-title">1. Overview</h2>
              <p>
                This page explains how you can ask {ECOTONE_LEGAL_ENTITY.legalName} (trading as{' '}
                {ECOTONE_LEGAL_ENTITY.tradingName}; &ldquo;Ecotone&rdquo;, &ldquo;we&rdquo;,
                &ldquo;us&rdquo; or &ldquo;our&rdquo;) to delete personal data we hold about you. It
                covers data collected through{' '}
                <a
                  className="legal-link"
                  href={ECOTONE_LEGAL_ENTITY.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ecotone.eco
                </a>
                , programme enquiries, email and phone, and data received through Meta platforms
                such as WhatsApp Business, Instagram messaging and Facebook Messenger.
              </p>
              <p>
                These instructions are provided so that users can request deletion of their data in
                line with applicable privacy law and Meta&apos;s Platform Terms requirements for user
                data deletion instructions. They should be read together with our{' '}
                <a className="legal-link" href="/privacy-policy">
                  Privacy &amp; Cookie Policy
                </a>
                .
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">2. Who we are</h2>
              <LegalEntityIdentity roleLabel="Data controller" emailSubject="Data deletion request" />
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">3. How to submit a deletion request</h2>
              <p>
                To request deletion of your personal data, email{' '}
                <a
                  className="legal-link"
                  href={`mailto:${ECOTONE_LEGAL_ENTITY.email}?subject=Data%20deletion%20request`}
                >
                  {ECOTONE_LEGAL_ENTITY.email}
                </a>{' '}
                with the subject line <strong>Data deletion request</strong>.
              </p>
              <p>Please include:</p>
              <ul className="legal-list">
                <li>your full name;</li>
                <li>the email address and/or phone number you used to contact Ecotone;</li>
                <li>
                  the messaging channel involved, if relevant (for example WhatsApp, Instagram,
                  Messenger or a website form);
                </li>
                <li>
                  any username, profile name or other detail that helps us locate your conversation
                  or enquiry; and
                </li>
                <li>a brief description of the data you want deleted.</li>
              </ul>
              <p>
                You do not need a website account with Ecotone to make this request. Privacy and data
                deletion requests sent to{' '}
                <a className="legal-link" href={`mailto:${ECOTONE_LEGAL_ENTITY.email}`}>
                  {ECOTONE_LEGAL_ENTITY.email}
                </a>{' '}
                are handled by Ecotone. If Meta or another platform notifies us of a user deletion
                request relating to Platform Data we hold, we will assess that request under the same
                process.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">4. Identity verification</h2>
              <p>
                We may ask for additional information to verify that the request comes from the
                person whose data is concerned, or from someone authorised to act on their behalf.
                This may include confirming control of the email address, phone number or messaging
                account used in the original conversation.
              </p>
              <p>
                We ask only for information reasonably needed to locate the relevant records and
                prevent unauthorised deletion of another person&apos;s data.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">5. How we assess and process requests</h2>
              <p>After we receive a complete request, we will:</p>
              <ul className="legal-list">
                <li>confirm receipt where practicable;</li>
                <li>verify identity where necessary;</li>
                <li>
                  search systems that may hold your personal data for the stated purpose, including
                  enquiry records and messaging or CRM records where applicable;
                </li>
                <li>
                  delete or de-identify personal data we no longer need to keep, including data
                  received through Meta platforms where deletion is required; and
                </li>
                <li>
                  tell you if we are unable to delete some information because a valid legal basis
                  for continued retention applies.
                </li>
              </ul>
              <p>
                We aim to handle deletion requests promptly. Timing can vary depending on the
                complexity of the request, the systems involved and any verification steps required.
                Where a specific response period is fixed by applicable law, we will follow that
                period.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">6. What we may retain</h2>
              <p>
                We may refuse or limit deletion only where a valid legal basis requires continued
                retention. That may include, for example:
              </p>
              <ul className="legal-list">
                <li>
                  compliance with a legal obligation, such as accounting, tax or regulatory
                  record-keeping requirements;
                </li>
                <li>
                  the establishment, exercise or defence of legal claims, including dispute
                  resolution; or
                </li>
                <li>
                  retention expressly required or permitted under applicable law, or under Meta
                  Platform Terms where those terms allow retention because of an applicable legal or
                  regulatory requirement.
                </li>
              </ul>
              <p>
                Information that has been aggregated or de-identified so that it can no longer
                reasonably be linked to you may also be retained. If we refuse or limit deletion, we
                will explain the legal basis for that decision as far as we reasonably can.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">7. Meta platform data</h2>
              <p>
                If you interacted with Ecotone through WhatsApp, Instagram or Facebook Messenger, we
                may hold message content and related metadata received through those channels. You
                may request deletion of that Ecotone-held data using the email process above.
              </p>
              <p>
                Deleting data from Ecotone&apos;s systems does not automatically delete content that
                remains in your own Meta account, nor does it control Meta&apos;s independent
                processing as a platform provider. You may also use Meta&apos;s own account and
                privacy settings for platform-side controls.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">8. Other privacy rights</h2>
              <p>
                Deletion is one of several privacy rights that may apply depending on your location.
                For access, correction and other requests, see our{' '}
                <a className="legal-link" href="/privacy-policy">
                  Privacy &amp; Cookie Policy
                </a>{' '}
                or email{' '}
                <a
                  className="legal-link"
                  href={`mailto:${ECOTONE_LEGAL_ENTITY.email}?subject=Privacy%20request`}
                >
                  {ECOTONE_LEGAL_ENTITY.email}
                </a>{' '}
                with the subject line &ldquo;Privacy request&rdquo;. Where applicable, you also have
                the right to lodge a complaint with the relevant data protection authority.
              </p>
            </section>

            <section className="legal-section legal-contact">
              <h2 className="legal-section-title">9. Contact</h2>
              <p>Data deletion and privacy requests:</p>
              <LegalEntityIdentity roleLabel="Data controller" emailSubject="Data deletion request" />
            </section>
          </div>
        </main>
        <SiteFooter />
      </div>
    </EcotoneV2Client>
  )
}
