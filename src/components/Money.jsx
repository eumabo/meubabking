import { useStore } from '../state/store'
import { money } from '../lib/format'

export default function Money({ cents, sign, className }) {
  const { state } = useStore()
  return <span className={className}>{money(cents, { sign, hide: state.hide })}</span>
}
