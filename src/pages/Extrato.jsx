import { useMemo, useState } from 'react'
import { Flower2, Banknote, CircleDollarSign, FileText, Eye, EyeOff, Calendar, CalendarCheck, ChevronDown, ChevronUp, ChevronRight, RefreshCw, Bell } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import QuickAction from '../components/QuickAction'
import { useStore } from '../state/store'
import { useUI } from '../state/ui'
import { money, dayLabel, timeStr } from '../lib/format'

export function groupByDate(list) {
  const map = new Map()
  list.forEach((t) => { if (!map.has(t.date)) map.set(t.date, []); map.get(t.date).push(t) })
  return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1))
}

export default function Extrato({ filter = { kind: 'all', days: 0 } }) {
  const { state, dispatch } = useStore()
  const { pop, openSheet, say } = useUI()
  const [openFuture, setOpenFuture] = useState(false)
  const [spin, setSpin] = useState(false)
  const [f, setF] = useState(filter)

  const list = useMemo(() => {
    const ref = state.transactions.reduce((m, t) => (t.date > m ? t.date : m), '0000-00-00')
    const min = f.days ? new Date(new Date(ref + 'T12:00:00').getTime() - f.days * 864e5).toISOString().slice(0, 10) : '0000-00-00'
    return state.transactions.filter((t) => (f.kind === 'all' || (f.kind === 'in' ? t.amount > 0 : t.amount < 0)) && t.date >= min)
  }, [state.transactions, f])

  const refresh = () => { setSpin(true); setTimeout(() => { dispatch({ type: 'refresh' }); setSpin(false); say('Atualização local concluída') }, 700) }
  const feature = (title, text, cta) => openSheet('feature', { title, text, cta })

  return (
    <div className="page">
      <PageHeader title="Extrato" onBack={pop} right={<button className="ph-link" onClick={() => openSheet('filter', { filter: f, onApply: setF })}>Filtrar</button>} />
      <div className="scroll">
        <div className="ext-actions">
          <QuickAction variant="red" icon={Flower2} label="Pix" onClick={() => openSheet('pix')} />
          <QuickAction variant="red" icon={Banknote} label="Trazer dinheiro" onClick={() => openSheet('bringMoney')} />
          <QuickAction variant="red" icon={CircleDollarSign} label="Traga seu salário" onClick={() => feature('Traga seu salário', 'A solicitação de portabilidade depende de integração com a instituição financeira.', 'Entendi')} />
          <QuickAction variant="red" icon={FileText} label="Extrato mensal consolidado" onClick={() => openSheet('export', { monthly: true })} />
          <QuickAction variant="red" icon={Bell} label="Gerar notificação Pix" onClick={() => openSheet('pixNotification')} />
        </div>

        <div className="illustrative-banner"><b>Histórico ilustrativo</b><span>30 exemplos de Pix enviados. Não são transferências reais e não alteram o saldo.</span></div>
        <section className="ext-balance">
          <small>Saldo disponível</small>
          <div className="eb-row">
            <strong>{state.hide ? 'R$ ••••' : money(state.balance).replace('R$ ', 'R$  ')}</strong>
            <button className="icon-btn red" onClick={() => dispatch({ type: 'toggleHide' })} aria-label="Ocultar valores">{state.hide ? <EyeOff size={20} /> : <Eye size={20} />}</button>
          </div>
          <hr />
          <p>Saldo + Limite: {state.hide ? 'R$ ••••' : money(state.balance + state.limit)}</p>
          <div className="eb-links">
            <button className="link-red u" onClick={() => feature('Entenda seu limite', 'O limite da conta é um valor adicional. Os ajustes exibidos aqui são locais e não alteram limites bancários.', 'Entendi')}>Entenda seu limite</button>
            <button className="link-red u" onClick={() => openSheet('export')}>Exportar extrato</button>
          </div>
          <div className="eb-upd">
            <span>Última atualização às {timeStr(state.lastUpdate)}</span>
            <button className="link-red" onClick={refresh}><RefreshCw size={16} className={spin ? 'spin' : ''} /> Atualizar</button>
          </div>
        </section>

        <button className="future-bar" onClick={() => setOpenFuture(!openFuture)} aria-expanded={openFuture}>
          <Calendar size={18} /><span>Lançamentos futuros</span>{openFuture ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
        {openFuture && (
          <div className="future-list">
            {state.future.length ? state.future.map((t) => <Row key={t.id} t={t} onOpen={() => openSheet('tx', { tx: t, future: true })} />) : <p className="muted pad">Nenhum lançamento futuro.</p>}
          </div>
        )}

        {groupByDate(list).map(([date, items]) => (
          <div key={date}>
            <div className="day-bar"><CalendarCheck size={18} /><span>{dayLabel(date)}</span></div>
            {items.map((t) => <Row key={t.id} t={t} onOpen={() => openSheet('tx', { tx: t })} />)}
          </div>
        ))}
        {!list.length && <p className="muted pad">Nenhum lançamento para esse filtro.</p>}
      </div>
    </div>
  )
}

export function Row({ t, onOpen }) {
  const { state } = useStore()
  const out = t.amount < 0
  return (
    <button className="tx-row" onClick={onOpen}>
      <i className={out ? 'out' : 'in'} />
      <span className="tx-main"><b>{t.title}</b><small>{t.sub}</small></span>
      <span className="tx-amt">{money(t.amount, { hide: state.hide })}</span>
      <ChevronRight size={16} className="chev" />
    </button>
  )
}
