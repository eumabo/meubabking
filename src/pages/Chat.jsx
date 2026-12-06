import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { useStore } from '../state/store'

const reply = (q) => {
  const t = q.toLowerCase()
  if (t.includes('pix')) return 'Para fazer um Pix, abra "Pix e pagar" e escolha "Transferir com Pix". As ações ficam restritas a este aplicativo e não movimentam valores reais.'
  if (t.includes('fatura') || t.includes('cart')) return 'Você vê a fatura em "Cartões". Lá também é possível consultar os dados e os controles disponíveis.'
  if (t.includes('limite')) return 'Em "Limite da conta" você encontra os controles locais de limite.'
  if (t.includes('extrato')) return 'Abra "Acessar extrato" na tela inicial. É possível filtrar e exportar os registros locais.'
  return 'Este canal é um guia local e não está conectado a uma equipe de atendimento. Posso orientar sobre Pix, cartão, fatura, limite e extrato.'
}

export default function Chat() {
  const { state, dispatch } = useStore()
  const [text, setText] = useState('')
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [state.chat.length])
  const send = (e) => {
    e.preventDefault()
    const q = text.trim()
    if (!q) return
    setText('')
    dispatch({ type: 'chat', msgs: [{ from: 'me', text: q }] })
    setTimeout(() => dispatch({ type: 'chat', msgs: [{ from: 'bot', text: reply(q) }] }), 600)
  }
  return (
    <div className="page-tab">
      <header className="red-title"><h1>Chat</h1><p>Guia de atendimento</p></header>
      <div className="scroll chat-scroll">
        {state.chat.map((m, i) => <div key={i} className={`bubble ${m.from}`}>{m.text}</div>)}
        <div ref={end} />
      </div>
      <form className="chat-form" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Digite sua mensagem" aria-label="Mensagem" />
        <button className="btn-solid" aria-label="Enviar"><Send size={18} /></button>
      </form>
    </div>
  )
}
