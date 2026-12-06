import { useState } from 'react'
import { ChevronLeft, Search } from 'lucide-react'
import { useUI } from '../state/ui'

export default function SearchOverlay({ onClose }) {
  const { goTab, push, openSheet } = useUI()
  const [q, setQ] = useState('')
  const all = [
    ['Extrato', () => push('extrato')],
    ['Pix — transferir', () => openSheet('pix')],
    ['Pagar boleto', () => openSheet('boleto')],
    ['Cartões e fatura', () => goTab('cards')],
    ['Comprovantes', () => push('comprovantes')],
    ['Limite da conta', () => openSheet('limit')],
    ['Poupança', () => openSheet('savings')],
    ['Investir', () => openSheet('invest', { mode: 'invest' })],
    ['Resgatar investimento', () => openSheet('invest', { mode: 'redeem' })],
    ['Central de ajuda', () => openSheet('help')],
    ['Chat de atendimento', () => goTab('chat')],
    ['Configurações', () => openSheet('settings')],
  ]
  const list = all.filter(([l]) => l.toLowerCase().includes(q.toLowerCase()))
  const run = (fn) => { onClose(); fn() }
  return (
    <div className="search-overlay">
      <div className="search-bar">
        <button className="icon-btn dark" onClick={onClose} aria-label="Voltar"><ChevronLeft size={24} /></button>
        <Search size={18} />
        <input autoFocus placeholder="O que você procura?" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <ul>
        {list.map(([l, fn]) => <li key={l}><button onClick={() => run(fn)}>{l}</button></li>)}
        {!list.length && <li className="muted">Nada encontrado. Tente "Pix", "cartão" ou "extrato".</li>}
      </ul>
    </div>
  )
}
