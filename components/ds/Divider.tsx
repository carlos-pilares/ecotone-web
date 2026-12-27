import './ds.css'

export function Divider({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <hr className={surface === 'dark' ? 'ds-divider ds-divider--dark' : 'ds-divider'} />
}
