import { useEffect, useState } from "react";
import TabBar from "./components/TabBar";
import Toast from "./components/Toast";
import Drawer from "./components/Drawer";
import Home from "./pages/Home";
import PixPagar from "./pages/PixPagar";
import Cartoes from "./pages/Cartoes";
import Chat from "./pages/Chat";
import Extrato from "./pages/Extrato";
import Comprovantes from "./pages/Comprovantes";
import Sheets from "./sheets/Sheets";
import { useUI } from "./state/ui";
import { useBrand } from "./lib/useBrand";

const tabs = { home: Home, pix: PixPagar, cards: Cartoes, chat: Chat };
const pages = { extrato: Extrato, comprovantes: Comprovantes };

export default function App() {
  const { tab, stack } = useUI();
  const b = useBrand();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty("--primary", b.colors.primary);
    r.setProperty("--primary-dark", b.colors.primaryDark);
    r.setProperty("--accent", b.colors.accent);
    r.setProperty("--soft", b.colors.soft);
    r.setProperty("--incoming", b.colors.incoming);
    r.setProperty("--outgoing", b.colors.outgoing);
  }, [b.colors, b.appName]);

  const Tab = tabs[tab];
  return (
    <div className="stage">
      <div className="phone">
        <main className="main">
          <Tab />
          {stack.map((s, i) => {
            const P = pages[s.name];
            return (
              <div className="overlay" key={i}>
                <P {...s.props} />
              </div>
            );
          })}
        </main>
        <TabBar />
        <Drawer />
        <Sheets />
        <Toast />
      </div>
      {showSplash && (
        <div
          className="app-splash"
          style={{ backgroundColor: b.splash.color || b.colors.primary }}
          role="status"
          aria-label={`Abrindo ${b.splash.name || b.appName}`}
        >
          {b.splash.logo ? (
            <img
              className="splash-logo"
              src={b.splash.logo}
              alt={b.splash.name || b.appName || "Logo"}
            />
          ) : (
            <span>{b.splash.name || b.appName || "VBANK"}</span>
          )}
        </div>
      )}
    </div>
  );
}
