import { Flower2, FileText, ClipboardPaste, QrCode, ArrowDownToLine, KeyRound, CalendarClock, Users } from 'lucide-react'
import { useUI } from '../state/ui'
import { useBrand } from '../lib/useBrand'

export default function PixPagar() {
  const { openSheet, say } = useUI()
  const b = useBrand()
  const items = [
    { icon: Flower2, t: 'Transferir com Pix', d: 'Preencha os dados para registrar uma operação local', go: () => openSheet('pix') },
    { icon: QrCode, t: 'Ler QR Code', d: 'Leitura de QR Code indisponível neste protótipo', go: () => openSheet('qr') },
    { icon: ClipboardPaste, t: 'Pix copia e cola', d: 'Leitura de código indisponível neste protótipo', go: () => openSheet('copiaecola') },
    { icon: FileText, t: 'Pagar boleto', d: 'Registre os dados para uma operação local', go: () => openSheet('boleto') },
    { icon: ArrowDownToLine, t: 'Receber', d: 'Consulte as chaves cadastradas', go: () => openSheet('receber') },
    { icon: KeyRound, t: 'Minhas chaves', d: 'Gerencie as chaves Pix cadastradas', go: () => openSheet('chaves') },
    { icon: CalendarClock, t: 'Agendamentos', d: 'Pagamentos programados', go: () => openSheet('feature', { title: 'Agendamentos', text: 'Não há pagamentos agendados.', cta: 'Entendi' }) },
    { icon: Users, t: 'Contatos frequentes', d: 'Contatos cadastrados serão exibidos aqui', go: () => openSheet('feature', { title: 'Contatos frequentes', text: 'Nenhum contato está cadastrado. O gerenciamento de contatos depende de integração e cadastro próprios.', cta: 'Entendi' }) },
  ]
  return (
    <div className="page-tab">
      <header className="red-title"><h1>Pix e pagar</h1><p>{b.appName}</p></header>
      <div className="scroll">
        <p className="muted pad">As ações desta tela geram somente registros locais. Nenhuma operação é enviada a uma instituição financeira.</p>
        <div className="menu-list">
          {items.map(({ icon: Icon, t, d, go }) => (
            <button key={t} onClick={go}><span className="chip-icon lg"><Icon size={20} strokeWidth={1.6} /></span><span><b>{t}</b><small>{d}</small></span></button>
          ))}
        </div>
      </div>
    </div>
  )
}
