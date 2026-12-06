import { Home, Camera, CreditCard, MessageSquare } from 'lucide-react'
import { useUI } from '../state/ui'

const tabs = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'pix', label: 'Pix e pagar', icon: Camera },
  { id: 'cards', label: 'Cartões', icon: CreditCard },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
]

export default function TabBar() {
  const { tab, stack, goTab } = useUI()
  return (
    <nav className="tabbar">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button key={id} className={tab === id && !stack.length ? 'on' : ''} onClick={() => goTab(id)}>
          <Icon size={22} strokeWidth={1.7} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
