import { createContext, useCallback, useContext, useState } from 'react'

const Ctx = createContext(null)

export function UIProvider({ children }) {
  const [tab, setTab] = useState('home')        // home | pix | cards | chat
  const [stack, setStack] = useState([])        // páginas empilhadas: {name, props}
  const [sheet, setSheet] = useState(null)      // {name, props}
  const [drawer, setDrawer] = useState(false)
  const [toast, setToast] = useState(null)

  const push = useCallback((name, props = {}) => { setSheet(null); setDrawer(false); setStack((s) => [...s, { name, props }]) }, [])
  const pop = useCallback(() => setStack((s) => s.slice(0, -1)), [])
  const goTab = useCallback((t) => { setStack([]); setSheet(null); setDrawer(false); setTab(t) }, [])
  const openSheet = useCallback((name, props = {}) => { setDrawer(false); setSheet({ name, props }) }, [])
  const closeSheet = useCallback(() => setSheet(null), [])
  const say = useCallback((text) => { setToast({ text, id: Date.now() }); setTimeout(() => setToast((t) => (t && Date.now() - t.id >= 2400 ? null : t)), 2500) }, [])

  return (
    <Ctx.Provider value={{ tab, stack, sheet, drawer, toast, push, pop, goTab, openSheet, closeSheet, setDrawer, say }}>
      {children}
    </Ctx.Provider>
  )
}

export const useUI = () => useContext(Ctx)
