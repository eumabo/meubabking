import { X } from 'lucide-react'
import { useUI } from '../state/ui'

export default function Sheet({ title, children, center = false }) {
  const { closeSheet } = useUI()
  return (
    <div className="sheet-wrap" onClick={closeSheet}>
      <div className={`sheet ${center ? 'sheet-center' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn dark" onClick={closeSheet} aria-label="Fechar"><X size={22} /></button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  )
}
