import PageHeader from '../components/PageHeader'
import { Row, groupByDate } from './Extrato'
import { useStore } from '../state/store'
import { useUI } from '../state/ui'
import { dayLabel } from '../lib/format'

export default function Comprovantes() {
  const { state } = useStore()
  const { pop, openSheet } = useUI()
  return (
    <div className="page">
      <PageHeader title="Comprovantes" onBack={pop} />
      <div className="scroll">
        <p className="muted pad">Os comprovantes dos registros realizados neste aplicativo aparecerão aqui.</p>
        {!state.transactions.length && <section className="empty-state"><p className="muted">Nenhum comprovante disponível.</p></section>}
        {groupByDate(state.transactions).map(([d, items]) => (
          <div key={d}>
            <div className="day-bar"><span>{dayLabel(d)}</span></div>
            {items.map((t) => <Row key={t.id} t={t} onOpen={() => openSheet('tx', { tx: t })} />)}
          </div>
        ))}
      </div>
    </div>
  )
}
