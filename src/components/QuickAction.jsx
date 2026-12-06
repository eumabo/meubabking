// variant: 'solid' (círculo branco no fundo vermelho) | 'teal' (contorno azul-petróleo) | 'red' (contorno vermelho)
export default function QuickAction({ icon: Icon, label, onClick, variant = 'teal' }) {
  return (
    <button className={`qa qa-${variant}`} onClick={onClick}>
      <span className="qa-circle"><Icon size={20} strokeWidth={1.7} /></span>
      <span className="qa-label">{label}</span>
    </button>
  )
}
