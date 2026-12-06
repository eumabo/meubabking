import { createContext, useContext, useEffect, useReducer } from 'react'
import { initialState } from './initialState'
import { newId } from '../lib/format'

const KEY = 'bco:prototype:v3'
const Ctx = createContext(null)

const load = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      const base = initialState()
      const transactions = Array.isArray(saved.transactions)
        ? saved.transactions.map((tx, index) => ({
            ...tx,
            // Migra registros antigos que foram salvos sem amount.
            amount:
              tx?.amount !== null &&
              tx?.amount !== undefined &&
              tx?.amount !== "" &&
              Number.isFinite(Number(tx.amount))
                ? Number(tx.amount)
                : -(2050 + ((index * 2540) % 87500)),
          }))
        : base.transactions
      return { ...base, ...saved, transactions }
    }
  } catch {}
  return initialState()
}

const addTx = (s, tx) => ({
  ...s,
  balance: s.balance + tx.amount,
  transactions: [{ id: newId(), date: new Date().toISOString().slice(0, 10), ...tx }, ...s.transactions],
})

function reducer(s, a) {
  switch (a.type) {
    case 'toggleHide': return { ...s, hide: !s.hide }
    case 'toggleInvest': return { ...s, investHidden: !s.investHidden }
    case 'closeBenefit': return { ...s, benefitClosed: true }
    case 'refresh': return { ...s, lastUpdate: Date.now() }
    case 'tx': return addTx(s, a.tx)
    case 'limit': return { ...s, limit: s.limit + a.delta }
    case 'savings': return { ...s, balance: s.balance - a.delta, savings: s.savings + a.delta }
    case 'invest': return { ...s, balance: s.balance - a.delta, invested: s.invested + a.delta }
    case 'cardBlock': return { ...s, card: { ...s.card, blocked: !s.card.blocked } }
    case 'cardLimit': return { ...s, card: { ...s.card, limit: a.value } }
    case 'payInvoice': return {
      ...addTx(s, { title: 'Pagamento de fatura', sub: s.card.last4 ? 'Cartão final ' + s.card.last4 : 'Cartão', amount: -s.card.invoice }),
      card: { ...s.card, used: Math.max(0, s.card.used - s.card.invoice), invoice: 0 },
    }
    case 'readAll': return { ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }
    case 'notification': return { ...s, notifications: [a.notification, ...s.notifications] }
    case 'chat': return { ...s, chat: [...s.chat, ...a.msgs] }
    case 'settings': return { ...s, settings: { ...s.settings, ...a.patch } }
    case 'setValues': return { ...s, balance: a.v.balance, limit: a.v.limit, savings: a.v.savings, invested: a.v.invested, card: { ...s.card, limit: a.v.cardLimit, invoice: a.v.invoice, used: Math.max(a.v.invoice, s.card.used) } }
    case 'reset': return initialState()
    default: return s
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {} }, [state])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
