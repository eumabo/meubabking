import {
  Home, FileText, Camera, CreditCard, Receipt, LineChart, HelpCircle,
  Settings, RotateCcw, X, ShieldCheck, LockKeyhole, ShoppingBag,
  Gift, Wallet, CarFront, Landmark, Globe2, Bell, ChevronRight,
} from "lucide-react";
import { useUI } from "../state/ui";
import { useStore } from "../state/store";
import { useBrand } from "../lib/useBrand";

export default function Drawer() {
  const { drawer, setDrawer, goTab, push, openSheet, say } = useUI();
  const { dispatch } = useStore();
  const b = useBrand();
  if (!drawer) return null;
  const close = (fn) => () => { setDrawer(false); fn(); };
  const groups = [
    { title: "Destaques", items: [
      { icon: ShoppingBag, label: "Shopping", action: () => openSheet("feature", { title: "Shopping", text: "Área demonstrativa de ofertas e benefícios.", cta: "Entendi" }) },
      { icon: Gift, label: "Aproveite para investir", action: () => openSheet("invest", { mode: "invest" }) },
    ]},
    { title: "Dia a dia", items: [
      { icon: FileText, label: "Saldo e extrato", action: () => push("extrato") },
      { icon: Camera, label: "Pix e pagar", action: () => goTab("pix") },
      { icon: CreditCard, label: "Cartões", action: () => goTab("cards") },
      { icon: HelpCircle, label: "Central de ajuda", action: () => openSheet("help") },
      { icon: Wallet, label: "Minhas finanças", action: () => openSheet("feature", { title: "Minhas finanças", text: "Organize e acompanhe suas finanças neste aplicativo.", cta: "Entendi" }) },
      { icon: CarFront, label: "Veículos, IPVA, multas e serviços", action: () => openSheet("feature", { title: "Veículos e serviços", text: "Consulte os serviços disponíveis nesta área demonstrativa.", cta: "Entendi" }) },
      { icon: Landmark, label: "Outros bancos", action: () => openSheet("addBank") },
      { icon: Globe2, label: "Open Finance", action: () => openSheet("feature", { title: "Open Finance", text: "Conexões bancárias não estão habilitadas nesta demonstração.", cta: "Entendi" }) },
    ]},
    { title: "Empréstimos", items: [
      { icon: Wallet, label: "Empréstimos e renegociação", action: () => openSheet("loan") },
    ]},
    { title: "Segurança e conta", items: [
      { icon: ShieldCheck, label: "Central de Segurança", action: () => openSheet("feature", { title: "Central de Segurança", text: "Área demonstrativa de segurança da conta.", cta: "Entendi" }) },
      { icon: LockKeyhole, label: "Configurações", action: () => openSheet("settings") },
      { icon: Receipt, label: "Comprovantes", action: () => push("comprovantes") },
      { icon: Bell, label: "Notificações", action: () => openSheet("notifications") },
    ]},
  ];
  return (
    <div className="drawer-wrap" onClick={() => setDrawer(false)}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-top">
          <div className="drawer-profile">
            <div className="drawer-avatar">{b.userName ? b.userName.trim().charAt(0).toUpperCase() : "B"}</div>
            <div><strong>{b.userName || "Minha conta"}</strong><small>Conta digital</small></div>
          </div>
          <button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Fechar menu"><X size={22} /></button>
        </div>
        <div className="drawer-security">
          <button onClick={close(() => openSheet("feature", { title: "Central de Segurança", text: "Área demonstrativa de segurança da conta.", cta: "Entendi" }))}><ShieldCheck size={21}/><span>Central de Segurança</span></button>
          <button onClick={close(() => openSheet("feature", { title: "Acesso seguro", text: "Configurações de acesso demonstrativas.", cta: "Entendi" }))}><LockKeyhole size={21}/><span>Acesso seguro</span></button>
        </div>
        {groups.map((group) => <section className="drawer-group" key={group.title}>
          <h3>{group.title}</h3>
          {group.items.map(({ icon: Icon, label, action }) => <button key={label} className="drawer-item" onClick={close(action)}><Icon size={19} strokeWidth={1.65}/><span>{label}</span><ChevronRight className="drawer-chevron" size={17}/></button>)}
        </section>)}
        <button className="drawer-item drawer-reset" onClick={() => { dispatch({ type: "reset" }); setDrawer(false); say("Dados locais limpos"); }}><RotateCcw size={19}/>Limpar dados locais</button>
      </aside>
    </div>
  );
}
