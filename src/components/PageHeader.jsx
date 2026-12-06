import { ChevronLeft } from 'lucide-react'

export default function PageHeader({ title, onBack, right }) {
  return (
    <header className="page-header">
      <button className="icon-btn" onClick={onBack} aria-label="Voltar"><ChevronLeft size={24} /></button>
      <h1>{title}</h1>
      <div className="ph-right">{right}</div>
    </header>
  )
}
