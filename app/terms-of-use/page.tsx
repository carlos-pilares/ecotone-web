import type { Metadata } from 'next'

import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { LegalEntityIdentity } from '@/components/legal/LegalEntityIdentity'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { ECOTONE_LEGAL_ENTITY } from '@/lib/ecotoneLegalEntity'

import '../experiences/experience-surface.css'
import '../privacy-policy/privacy-surface.css'

const BOOKING_TERMS_PDF_URL =
  'https://cdn.sanity.io/files/xri8lfrx/production/2433ed6e02d045fac6ed2b9e975e07b64e5d5e2f.pdf'

export const metadata: Metadata = {
  title: 'Website Terms of Use | Ecotone',
  description:
    'Terms governing use of the Ecotone website and related digital services operated by ECOTONE S.A.C.',
}

export default function TermsOfUsePage() {
  return (
    <EcotoneV2Client solidMainNav>
      <div className="legal-page">
        <IsotipoDefs />
        <SiteHeader />
        <main className="legal-main">
          <div className="legal-inner">
            <header className="legal-header">
              <h1 className="legal-title">Website Terms of Use</h1>
              <p className="legal-updated">Last updated: 15 December 2026</p>
            </header>

            <section className="legal-section">
              <h2 className="legal-section-title">1. Introduction</h2>
              <p>
                These Website Terms of Use (&ldquo;Terms&rdquo;) govern your access to and use of{' '}
                <a
                  className="legal-link"
                  href={ECOTONE_LEGAL_ENTITY.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ecotone.eco
                </a>{' '}
                and related digital services operated by {ECOTONE_LEGAL_ENTITY.legalName} (trading as{' '}
                {ECOTONE_LEGAL_ENTITY.tradingName}; &ldquo;Ecotone&rdquo;, &ldquo;we&rdquo;,
                &ldquo;us&rdquo; or &ldquo;our&rdquo;), including programme information pages, enquiry
                forms and related online content.
              </p>
              <p>
                By using this website, you agree to these Terms. If you do not agree, please do not
                use the site.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">2. Who we are</h2>
              <LegalEntityIdentity roleLabel="Website operator" />
              <p>
                These Terms apply to use of the website and its digital services. They do not replace
                programme-specific booking conditions for tourism products.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">3. Use of the website</h2>
              <p>
                You may use this website for lawful purposes related to learning about Ecotone
                programmes, lodging and experiences, and submitting genuine enquiries. This includes
                legitimate professional and commercial use by travel agencies, tour operators,
                educational institutions and business partners acting in the ordinary course of their
                business relationship with Ecotone or their customers.
              </p>
              <p>
                You agree not to misuse the site, interfere with its operation, attempt unauthorised
                access to systems or data, or use the site to send harmful, deceptive or unlawful
                content.
              </p>
              <p>
                We may update, suspend or withdraw any part of the website without notice where
                reasonably necessary for maintenance, security, operational or legal reasons.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">4. Intellectual property</h2>
              <p>
                Unless otherwise stated, the website&apos;s text, branding, layout, photographs,
                graphics, logos, videos and other content are owned by Ecotone or used under licence.
                You may view and temporarily download materials for your own lawful use, including
                legitimate professional review in connection with a genuine enquiry or business
                relationship. You may not copy, modify, distribute, publicly display, sell or create
                derivative works from site content without our prior written permission, except where
                mandatory law allows.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">5. Acceptable use</h2>
              <p>You agree not to:</p>
              <ul className="legal-list">
                <li>use the website in any way that breaches applicable law or regulation;</li>
                <li>submit false, misleading or fraudulent enquiry or contact information;</li>
                <li>
                  attempt to scrape, harvest or systematically extract content or personal data from
                  the site without permission;
                </li>
                <li>
                  introduce malware or attempt to disrupt, overload or compromise the website or
                  related services; or
                </li>
                <li>
                  use the site to send unsolicited marketing or to impersonate another person or
                  organisation.
                </li>
              </ul>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">6. Accuracy and availability of information</h2>
              <p>
                We aim to keep programme descriptions, dates, prices and other information reasonably
                accurate and up to date. However, website content is provided for general information
                and may change. Availability, itineraries, inclusions and prices can vary and are
                confirmed through the applicable booking process.
              </p>
              <p>
                We do not warrant that the website will always be uninterrupted, error-free or free
                of harmful components, although we take reasonable steps to keep it secure and
                available.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">7. Third-party services and external links</h2>
              <p>
                The website may link to or integrate third-party services, including booking or
                payment platforms (such as WeTravel), communications tools, analytics providers and
                social or messaging platforms. Those services are governed by their own terms and
                privacy policies. Ecotone is not responsible for the content or practices of
                third-party websites or platforms that we do not control.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">8. Relationship with booking terms</h2>
              <p>
                These Website Terms of Use cover use of the Ecotone website and related digital
                services only. Tourism products, programme participation and bookings are subject to
                separate Booking Terms &amp; Conditions and any programme-specific terms provided at
                the time of booking.
              </p>
              <p>
                The current Booking Terms &amp; Conditions PDF is available here:{' '}
                <a
                  className="legal-link"
                  href={BOOKING_TERMS_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Booking Terms &amp; Conditions
                </a>
                . That document is not modified by these Website Terms of Use.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">9. Limitation of liability</h2>
              <p>
                To the fullest extent permitted by applicable law, Ecotone is not liable for any
                indirect, incidental, special, consequential or punitive loss arising from your use
                of, or inability to use, the website, including loss of data, business or profits,
                whether arising in contract, tort (including negligence) or otherwise.
              </p>
              <p>
                Nothing in these Terms excludes or limits liability that cannot be excluded or
                limited under applicable law, including mandatory consumer rights that apply to you
                and liability for death or personal injury caused by negligence where such limitation
                is prohibited.
              </p>
              <p>
                Website information does not constitute a booking confirmation. Any contractual
                rights relating to a booked programme are governed by the applicable booking terms
                and confirmation documents.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">10. Privacy</h2>
              <p>
                How we collect and use personal data is described in our{' '}
                <a className="legal-link" href="/privacy-policy">
                  Privacy &amp; Cookie Policy
                </a>
                . Data deletion instructions are available at{' '}
                <a className="legal-link" href="/data-deletion">
                  /data-deletion
                </a>
                .
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">11. Changes to these Terms</h2>
              <p>
                We may update these Terms from time to time. The &ldquo;Last updated&rdquo; date at
                the top of this page will change when updates are published. Continued use of the
                website after changes are posted constitutes acceptance of the revised Terms to the
                extent permitted by law.
              </p>
            </section>

            <section className="legal-section legal-contact">
              <h2 className="legal-section-title">12. Contact</h2>
              <p>Questions about these Website Terms of Use:</p>
              <LegalEntityIdentity roleLabel="Website operator" />
            </section>
          </div>
        </main>
        <SiteFooter />
      </div>
    </EcotoneV2Client>
  )
}
