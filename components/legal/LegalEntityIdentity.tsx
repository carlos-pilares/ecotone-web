import { ECOTONE_LEGAL_ENTITY } from '@/lib/ecotoneLegalEntity'

type LegalEntityIdentityProps = {
  /** Label for the lead line, e.g. "Data controller" or "Operator". */
  roleLabel: string
  /** Optional mailto subject for the email link. */
  emailSubject?: string
}

export function LegalEntityIdentity({ roleLabel, emailSubject }: LegalEntityIdentityProps) {
  const { legalName, tradingName, ruc, registeredAddress, email, websiteUrl, websiteLabel } =
    ECOTONE_LEGAL_ENTITY
  const mailto = emailSubject
    ? `mailto:${email}?subject=${encodeURIComponent(emailSubject)}`
    : `mailto:${email}`

  return (
    <p>
      <span className="legal-meta-label">{roleLabel}:</span> {legalName}
      <br />
      <span className="legal-meta-label">Trading name:</span> {tradingName}
      <br />
      <span className="legal-meta-label">RUC:</span> {ruc}
      <br />
      <span className="legal-meta-label">Registered address:</span> {registeredAddress}
      <br />
      Website:{' '}
      <a className="legal-link" href={websiteUrl} target="_blank" rel="noopener noreferrer">
        {websiteLabel}
      </a>
      <br />
      Email:{' '}
      <a className="legal-link" href={mailto}>
        {email}
      </a>
    </p>
  )
}
