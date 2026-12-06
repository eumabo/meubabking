import { digitsToCents, money } from '../lib/format'

export default function CurrencyInput({ cents, onChange, label = 'Valor' }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        inputMode="numeric"
        value={money(cents)}
        onChange={(e) => onChange(digitsToCents(e.target.value))}
        aria-label={label}
      />
    </label>
  )
}
