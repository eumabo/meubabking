import { useBrand } from '../lib/useBrand'

export default function Logo() {
  const b = useBrand()
  return (
    <div className="logo">
      <img src={b.logoUrl} alt="" />
      {b.logoText && <span>{b.appName}</span>}
    </div>
  )
}
