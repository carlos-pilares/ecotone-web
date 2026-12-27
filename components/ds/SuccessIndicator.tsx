import './ds.css'

export function SuccessIndicator() {
  return (
    <div className="ds-success" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ds/icons/check.svg" alt="" width={22} height={22} />
    </div>
  )
}
