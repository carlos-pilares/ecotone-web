import type { Metadata } from 'next'

import { EcotoneV2Client } from '@/components/EcotoneV2Client'
import { IsotipoDefs } from '@/components/IsotipoDefs'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'

import '../experiences/experience-surface.css'
import './privacy-surface.css'

export const metadata: Metadata = {
  title: 'Privacy & Cookie Policy | Ecotone',
  description:
    'Learn how Ecotone S.A.C. collects, uses and protects personal data, including programme enquiries, messaging channels, cookies, analytics and advertising consent.',
}

export default function PrivacyPolicyPage() {
  return (
    <EcotoneV2Client solidMainNav>
      <div className="legal-page">
        <IsotipoDefs />
        <SiteHeader />
        <main className="legal-main">
          <div className="legal-inner">
            <header className="legal-header">
              <h1 className="legal-title">Privacy &amp; Cookie Policy</h1>
              <p className="legal-updated">Last updated: 15 December 2026</p>
            </header>

            <section className="legal-section">
              <h2 className="legal-section-title">1. Introduction</h2>
              <p>
                This Privacy &amp; Cookie Policy explains how Ecotone S.A.C. (&ldquo;Ecotone&rdquo;,
                &ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;) collects, uses, stores and
                protects personal information when you visit{' '}
                <a className="legal-link" href="https://www.ecotone.eco" target="_blank" rel="noopener noreferrer">
                  ecotone.eco
                </a>
                , enquire about a programme or experience, submit an application or booking enquiry,
                contact us by email, phone or messaging channels, or interact with our advertising
                and analytics tools.
              </p>
              <p>
                Ecotone S.A.C. operates ecotone.eco and provides conservation, experiential learning
                and nature-based programmes in Peru. For privacy-related questions or requests,
                contact us at{' '}
                <a className="legal-link" href="mailto:info@ecotone.eco">
                  info@ecotone.eco
                </a>
                . Instructions for requesting deletion of personal data are also available on our{' '}
                <a className="legal-link" href="/data-deletion">
                  Data Deletion Instructions
                </a>{' '}
                page.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">2. Who we are</h2>
              <p>
                <span className="legal-meta-label">Data controller:</span> Ecotone S.A.C.
                <br />
                Website:{' '}
                <a className="legal-link" href="https://www.ecotone.eco" target="_blank" rel="noopener noreferrer">
                  https://www.ecotone.eco
                </a>
                <br />
                Privacy contact:{' '}
                <a className="legal-link" href="mailto:info@ecotone.eco">
                  info@ecotone.eco
                </a>
              </p>
              <p>
                Under Peruvian data protection law (Ley N° 29733 and its regulations), the controller
                identification provided to individuals should ordinarily include the legal entity
                name, tax identification number (RUC) and a physical domicile. This website currently
                publishes the legal entity name and privacy email contact above. Ecotone&apos;s RUC
                and registered business domicile are not published on this page at present and should
                be confirmed before relying on this section as a complete controller notice for
                Peruvian law purposes. For privacy-related correspondence, please use{' '}
                <a className="legal-link" href="mailto:info@ecotone.eco">
                  info@ecotone.eco
                </a>
                .
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">3. Information we collect</h2>
              <p>
                The information we collect depends on how you interact with Ecotone. We may collect
                the following categories:
              </p>
              <ul className="legal-list">
                <li>
                  <strong>Contact and identity details</strong>, such as full name, email address,
                  and phone or WhatsApp number when you provide them.
                </li>
                <li>
                  <strong>Programme and enquiry details</strong>, such as preferred programme dates
                  or travel period, group size, programme or experience of interest, messages or
                  questions you submit, and alternative dates or options you ask about.
                </li>
                <li>
                  <strong>Application, booking and enquiry administration data</strong>, such as
                  booking or enquiry status, internal notes, and a lead or enquiry identifier created
                  when you submit a form or otherwise contact us about a programme.
                </li>
                <li>
                  <strong>Messaging and social communications data</strong>, including the content of
                  messages you send to Ecotone and our replies, together with related metadata
                  available through Meta messaging products (such as WhatsApp Business, Instagram
                  messaging or Facebook Messenger). Depending on the channel and your interaction,
                  this may include your name or profile display name, username or handle, phone
                  number, Page-scoped or channel identifiers, timestamps, media you choose to send,
                  and conversation status information needed to operate customer service.
                </li>
                <li>
                  <strong>Campaign, source and attribution data</strong>, such as how you reached
                  Ecotone, referral or campaign information, UTM parameters, and similar advertising
                  or analytics attribution data where available.
                </li>
                <li>
                  <strong>Communications</strong> relating to an enquiry or application, including
                  email, WhatsApp, Instagram, Messenger, phone or other messages you send to us or we
                  send in response.
                </li>
                <li>
                  <strong>Website usage and technical data</strong>, such as pages visited, device
                  and browser information, interactions with forms or calls to action, and log or
                  security-related data.
                </li>
                <li>
                  <strong>Cookie and consent preference data</strong>, including choices you make
                  through our cookie consent banner.
                </li>
              </ul>
              <p>
                For example, when you use a programme enquiry flow such as Manu Conservation
                Volunteer, we may collect your name, email, optional phone number, preferred join
                period, group size, the page you submitted from, and related campaign or attribution
                data. We do not ask you to provide more information through that form than is needed
                for the enquiry.
              </p>
              <p>
                We do not intentionally request special categories of personal data through our
                standard website forms. Please avoid sending sensitive information through messaging
                channels unless it is necessary for your enquiry or booking.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">4. How we use information</h2>
              <p>We use personal information for the following purposes:</p>
              <ul className="legal-list">
                <li>
                  <strong>Responding to enquiries:</strong> to provide requested information, show
                  relevant programme options or offers, and answer questions.
                </li>
                <li>
                  <strong>Customer service and commercial follow-up:</strong> to manage conversations
                  across website forms and messaging channels, identify programme interest, and
                  continue an enquiry you initiated.
                </li>
                <li>
                  <strong>Managing applications and bookings:</strong> to help visitors choose dates,
                  coordinate availability, and administer participation if they decide to proceed.
                </li>
                <li>
                  <strong>Requested follow-up:</strong> to follow up on the specific programme, offer
                  or enquiry requested by the visitor and provide the information or links needed to
                  continue.
                </li>
                <li>
                  <strong>Alternative dates and options:</strong> to assess and respond when someone
                  asks for programme dates or arrangements outside fixed departures or published
                  options.
                </li>
                <li>
                  <strong>Operating and improving Ecotone:</strong> to run our website, respond to
                  support requests, improve user experience, maintain security, and understand how
                  our services are used.
                </li>
                <li>
                  <strong>Analytics and campaign measurement:</strong> to measure website performance
                  and understand which channels generate enquiries, including through Google Analytics
                  and Google Ads where consent or applicable law allows.
                </li>
                <li>
                  <strong>Legal, accounting and regulatory purposes:</strong> including fraud
                  prevention, record-keeping, tax, accounting, compliance and responding to lawful
                  requests.
                </li>
              </ul>
              <p>
                Submitting a programme enquiry or application does not, by itself, mean you have
                agreed to receive unrelated newsletters or indefinite marketing from Ecotone.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">5. Messaging channels and internal CRM</h2>
              <p>
                Ecotone uses Meta messaging products (including WhatsApp Business, Instagram messaging
                and Facebook Messenger) and related Meta APIs so that people can contact us through
                those channels. Message content and related metadata received through those channels
                may be ingested into Ecotone&apos;s internal customer relationship management (CRM)
                workflows.
              </p>
              <p>
                Our internal CRM processing is designed to help Ecotone staff:
              </p>
              <ul className="legal-list">
                <li>receive and organise customer communications;</li>
                <li>identify and manage programme or booking enquiries;</li>
                <li>coordinate replies and commercial follow-up related to an enquiry you started; and</li>
                <li>keep operational records needed for customer service and booking administration.</li>
              </ul>
              <p>
                Depending on the tools configured for this purpose, communications and related
                enquiry records may be stored or processed using Google Cloud services (including
                Cloud Run where used to operate messaging integrations) and Google Sheets or similar
                operational records used by Ecotone staff. Access is limited to authorised personnel
                and service providers acting on our instructions.
              </p>
              <p>
                Where personal data is obtained through Meta platforms, we process it for the
                customer-service and enquiry purposes described in this policy and in a manner
                intended to remain consistent with Meta&apos;s Platform Terms, Developer Policies and
                applicable product terms (including WhatsApp Business Platform terms where relevant).
                We do not sell Platform Data.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">6. AI-assisted processing</h2>
              <p>
                Ecotone may use AI-assisted tools as an internal CRM capability to support customer
                service, lead identification and commercial follow-up. This is not a customer-facing
                general-purpose AI service. Human review remains part of Ecotone&apos;s approach to
                material customer decisions and outbound commercial communications.
              </p>
              <p>
                AI processing of Meta Platform Data is not currently enabled. We do not use customer
                communications to train or improve AI models.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">7. Communications and marketing</h2>
              <p>
                If you ask us for information about a particular programme, availability or offer, or
                if you message Ecotone through WhatsApp, Instagram, Messenger, email or a website
                form, we may contact you to respond to that request and help you complete the enquiry
                or application process. Those customer-service and enquiry communications are distinct
                from optional marketing.
              </p>
              <p>
                Broader marketing communications about future Ecotone programmes, promotions or
                opportunities will be handled separately and in accordance with applicable marketing
                rules, including consent where required. Where we send marketing messages that require
                an opt-in or allow an opt-out under applicable law, you may unsubscribe using the
                method provided in those communications or by contacting us.
              </p>
              <p>
                Marketing consent is not implied merely because you contacted Ecotone for customer
                service, submitted a programme enquiry, or interacted with us on a messaging platform.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">8. Legal bases</h2>
              <p>
                Where Peruvian data protection law, the EU General Data Protection Regulation
                (GDPR) or the UK GDPR applies, we process personal information on one or more of
                the following bases, depending on the activity:
              </p>
              <ul className="legal-list">
                <li>
                  <strong>Steps at your request before a contract:</strong> for example, when you
                  submit a programme enquiry or application and we need to respond or prepare next
                  steps.
                </li>
                <li>
                  <strong>Performance of a contract:</strong> where processing is necessary to
                  administer a booking or participation agreement with you.
                </li>
                <li>
                  <strong>Legal obligation:</strong> where we must process information to comply with
                  applicable law, tax, accounting or regulatory requirements.
                </li>
                <li>
                  <strong>Legitimate interests:</strong> where appropriate and balanced against your
                  rights, for example to operate and secure our website, provide customer service
                  across messaging channels, measure enquiries, improve services, and maintain
                  business records related to an enquiry you initiated.
                </li>
                <li>
                  <strong>Consent:</strong> where consent is legally required, such as for certain
                  cookies, analytics or advertising storage, or for separate optional marketing
                  communications.
                </li>
              </ul>
              <p>
                Where future marketing consent is required, it is separate and optional from
                submitting a programme enquiry or messaging Ecotone for customer service.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">9. Cookies and analytics</h2>
              <p>This website uses cookies and similar technologies for:</p>
              <ul className="legal-list">
                <li>Essential website functionality.</li>
                <li>Analytics and performance measurement.</li>
                <li>Advertising measurement and campaign attribution.</li>
                <li>Consent preference storage.</li>
              </ul>
              <p>
                We use Google Analytics 4 and Google Ads through the Google tag, together with Google
                Consent Mode v2. This setup is designed to support consent-based measurement. In plain
                English: visitors in the UK and EEA are asked for consent before analytics or
                advertising storage is granted, and you can accept or decline through the cookie
                banner shown on the site.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">10. Google services</h2>
              <ul className="legal-list">
                <li>Google Analytics helps us understand website usage and performance.</li>
                <li>Google Ads helps us measure advertising campaigns and enquiries.</li>
                <li>
                  Google Cloud services may be used to host or operate parts of our website
                  integrations and messaging or CRM workflows, including Cloud Run where configured.
                </li>
                <li>
                  Google Sheets or similar Google Workspace tools may be used as operational records
                  for enquiry and communications handling.
                </li>
                <li>Your consent choices may affect whether Google can use cookies or advertising identifiers.</li>
                <li>Google may process data according to its own policies.</li>
              </ul>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">11. Sharing information and service providers</h2>
              <p>
                We do not sell personal information to advertisers. We may share limited information
                with service providers and partners only where needed for the purposes described in
                this policy, including:
              </p>
              <ul className="legal-list">
                <li>Website hosting and infrastructure providers.</li>
                <li>
                  Meta Platforms, Inc. and related Meta companies, to the extent necessary to operate
                  WhatsApp Business, Instagram messaging, Facebook Messenger or related APIs that you
                  use to communicate with us.
                </li>
                <li>
                  Google Cloud and Google Workspace services used for hosting, automation, storage or
                  operational records.
                </li>
                <li>
                  Automation and integration tools such as Make, where used to connect approved
                  systems in our workflows.
                </li>
                <li>
                  Email and marketing delivery providers such as Brevo, where used to send
                  transactional or, where separately permitted, marketing communications.
                </li>
                <li>
                  Booking or payment platforms such as WeTravel, when you proceed to book a programme
                  through those services.
                </li>
                <li>Lead and enquiry management systems, including spreadsheet-based lead records.</li>
                <li>Analytics and advertising providers, including Google.</li>
                <li>Professional, legal and accounting advisers where reasonably necessary.</li>
                <li>Operational partners where needed to respond to or manage a travel or programme request.</li>
                <li>Authorities, regulators or other parties where legally required.</li>
              </ul>
              <p>
                Service providers are expected to handle information only on our instructions and for
                the relevant purpose, subject to their own privacy and security obligations and, where
                Meta Platform Data is involved, to applicable Meta terms for service providers.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">12. International data transfers</h2>
              <p>
                Ecotone S.A.C. is based in Peru. Because we use international technology and service
                providers (including Meta, Google, Brevo, WeTravel, Make and hosting providers), your
                information may be processed in Peru and in other countries where those providers
                operate.
              </p>
              <p>
                Where applicable law requires safeguards for international transfers, we take
                reasonable steps to use appropriate contractual, organisational or other protections
                offered by relevant providers. We do not represent that a specific transfer mechanism
                applies to every service unless it is actually configured for that provider.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">13. Data retention</h2>
              <p>
                We keep personal information only for as long as reasonably necessary for the
                purposes described in this policy, subject to applicable legal, accounting and
                regulatory requirements. In general:
              </p>
              <ul className="legal-list">
                <li>
                  Unsuccessful commercial enquiries that do not become bookings, together with their
                  associated CRM and messaging communications, may generally be retained for up to{' '}
                  <strong>24 months after the last meaningful interaction</strong>, subject to
                  applicable legal requirements and Meta-specific deletion or retention requirements
                  for Platform Data.
                </li>
                <li>
                  Where applicable law or Meta requirements call for earlier deletion, or where you
                  submit a valid deletion request, we will delete or de-identify affected data as
                  described in our{' '}
                  <a className="legal-link" href="/data-deletion">
                    Data Deletion Instructions
                  </a>
                  , except where a valid legal basis requires continued retention.
                </li>
                <li>
                  Booking and customer records, and other statutory or accounting records, may be
                  retained for longer where required for contractual performance, tax, accounting,
                  dispute resolution or other legal obligations.
                </li>
                <li>
                  Marketing information processed on the basis of consent may be retained until
                  consent is withdrawn or until deletion is required under our retention approach or
                  applicable law.
                </li>
                <li>
                  Analytics and cookie-related data is retained according to the configuration of the
                  relevant services and your consent choices.
                </li>
              </ul>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">14. Security and access controls</h2>
              <p>
                We use reasonable technical and organisational measures to protect personal
                information. These measures may include restricted staff access to CRM and messaging
                records, credential controls for operational tools, encrypted transport where provided
                by our platforms, and limiting service-provider access to what is needed for their
                role. However, no method of transmission or storage is completely secure, and we
                cannot guarantee absolute security.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">15. Your privacy rights</h2>
              <p>
                Depending on your location and applicable law, you may have some or all of the
                following rights in relation to your personal information. These rights are not
                identical in every jurisdiction and may be subject to legal exceptions:
              </p>
              <ul className="legal-list">
                <li>Right of information or access.</li>
                <li>Right to correction or rectification.</li>
                <li>Right to deletion or cancellation.</li>
                <li>Right to object to certain processing.</li>
                <li>Right to restriction of processing.</li>
                <li>Right to data portability, where applicable.</li>
                <li>Right to withdraw consent where processing relies on consent.</li>
                <li>
                  Right to lodge a complaint with the relevant data protection authority, where
                  applicable.
                </li>
              </ul>
              <p>
                Rights under Peruvian data protection law, GDPR and UK GDPR may differ in scope and
                procedure. We will respond in accordance with the law that applies to your request.
                Separately, Meta&apos;s Platform Terms also require that users be able to request
                deletion of Platform Data obtained through Meta products, as explained on our{' '}
                <a className="legal-link" href="/data-deletion">
                  Data Deletion Instructions
                </a>{' '}
                page.
              </p>
              <p>
                Where Peruvian law applies, you may also lodge a complaint with the Autoridad
                Nacional de Protección de Datos Personales. Where GDPR or UK GDPR applies, you may
                lodge a complaint with your local supervisory authority.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">16. How to exercise your privacy rights</h2>
              <p>
                To exercise a privacy right or ask a question about your information, contact us at{' '}
                <a className="legal-link" href="mailto:info@ecotone.eco">
                  info@ecotone.eco
                </a>
                . Please use the subject line &ldquo;Privacy request&rdquo; and tell us what you are
                asking for. We may need to verify your identity before responding where appropriate.
              </p>
              <p>
                For deletion requests, including deletion of data received through Meta platforms,
                please follow the steps on our{' '}
                <a className="legal-link" href="/data-deletion">
                  Data Deletion Instructions
                </a>{' '}
                page.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">17. Programme age requirements</h2>
              <p>
                The Manu Conservation Volunteer enquiry and application process is intended for people
                aged 18 or over. We do not knowingly use this programme&apos;s enquiry forms to
                collect personal information from children under 18.
              </p>
              <p>
                Other parts of the Ecotone website may be used by visitors of different ages. This
                section applies specifically to the Manu Conservation Volunteer enquiry and application
                flow.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">18. Managing cookie consent</h2>
              <p>
                When you first visit the site, you can accept or decline non-essential cookies through
                the consent banner. Your choice is stored in a first-party cookie so you are not asked
                again on every visit, and your preference is re-applied when you return.
              </p>
              <p>
                You can change your choice at any time using the &ldquo;Manage cookie
                preferences&rdquo; link in the website footer, which reopens the same consent banner.
                You may also clear cookies for this website in your browser, which will cause the
                banner to appear again on your next visit.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">19. Updates to this policy</h2>
              <p>
                We may update this policy from time to time. Any changes will be reflected on this
                page with a revised &ldquo;Last updated&rdquo; date.
              </p>
              <p>
                <span className="legal-meta-label">Last updated:</span> 15 December 2026
              </p>
            </section>

            <section className="legal-section legal-contact">
              <h2 className="legal-section-title">20. Contact</h2>
              <p>For any questions about this policy or your personal information, contact us at:</p>
              <p>
                <a className="legal-link" href="mailto:info@ecotone.eco">
                  info@ecotone.eco
                </a>
              </p>
            </section>
          </div>
        </main>
        <SiteFooter />
      </div>
    </EcotoneV2Client>
  )
}
