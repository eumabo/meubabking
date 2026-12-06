import {
  CreditCard,
  Smartphone,
  SlidersHorizontal,
  Lock,
  Unlock,
  FileText,
} from "lucide-react";
import QuickAction from "../components/QuickAction";
import Money from "../components/Money";
import { useStore } from "../state/store";
import { useUI } from "../state/ui";
import { dayLabel } from "../lib/format";
import { useBrand } from "../lib/useBrand";

export default function Cartoes() {
  const { state, dispatch } = useStore();
  const { openSheet, say } = useUI();
  const c = state.card;
  const b = useBrand();
  const theme = state.settings.cardTheme || "graphite";
  const cards = state.settings.cards || [
    {
      id: "physical",
      label: "Cartão físico",
      number: "•••• •••• •••• 0001",
      holder: state.settings.userName || b.userName,
      expiry: "MM/AA",
      due: c.due || "—",
      image: state.settings.cardImage || "",
      theme,
      showText: state.settings.cardText !== false,
    },
    {
      id: "virtual",
      label: "Cartão virtual",
      number: "•••• •••• •••• 0002",
      holder: state.settings.userName || b.userName,
      expiry: "MM/AA",
      due: c.due || "—",
      image: "",
      theme: "blue",
      showText: true,
    },
  ];
  const pct =
    c.limit > 0 ? Math.min(100, Math.round((c.used / c.limit) * 100)) : 0;
  return (
    <div className="page-tab">
      <header className="red-title">
        <h1>Cartões</h1>
        <p>Gerencie seus cartões</p>
      </header>
      <div className="scroll">
        <div className="body">
          <p className="local-disclaimer">Cartões</p>
          <div className="cards-stack">
            {cards.slice(0, 2).map((item, index) => (
              <section
                key={item.id || index}
                className={`plastic ${item.image ? "card-img" : `card-${item.theme || theme}`} ${index === 0 && c.blocked ? "blocked" : ""}`}
                style={
                  item.image
                    ? { backgroundImage: `url("${item.image}")` }
                    : undefined
                }
              >
                {!item.image && (
                  <>
                    <div className="pl-top">
                      <img src={b.logoUrl} alt="" />
                      <span>{b.appName}</span>
                    </div>
                    <i className="chipgold" />
                  </>
                )}
                {item.showText !== false && (
                  <div className="ci-text">
                    <strong>
                      {item.label ||
                        (index ? "Cartão virtual" : "Cartão físico")}
                    </strong>
                    <b>{item.number || "•••• •••• •••• ••••"}</b>
                    <small>
                      {(item.holder || b.userName).toUpperCase()}{" "}
                      <span>
                        · VALIDADE {item.expiry || "MM/AA"}
                        {item.due ? ` · VENC. ${item.due}` : ""}
                      </span>
                    </small>
                  </div>
                )}
                <span className="card-illustrative-tag">Crédito</span>
              </section>
            ))}
          </div>
          <section className="card acct">
            <div className="acct-top static">
              <b>Fatura atual</b>
              <span className="badge">
                {c.invoice ? "FATURA ABERTA" : "SEM FATURA"}
              </span>
            </div>
            <div className="acct-foot">
              <div>
                <small>Valor da fatura</small>
                <b>
                  <Money cents={c.invoice} />
                </b>
              </div>
              <div className="r">
                <small>Vencimento</small>
                <b>{c.due || "—"}</b>
              </div>
            </div>
          </section>
          <section className="card pad-card">
            <small>Limite utilizado</small>
            <div className="bar">
              <i style={{ width: pct + "%" }} />
            </div>
            <div className="bar-legend">
              <span>
                <Money cents={c.used} />
              </span>
              <span>
                de <Money cents={c.limit} />
              </span>
            </div>
          </section>
          <div className="qa-row teal">
            <QuickAction
              icon={CreditCard}
              label="Cartão Online"
              onClick={() => openSheet("cardOnline")}
            />
            <QuickAction
              icon={Smartphone}
              label="Pagar fatura"
              onClick={() =>
                c.invoice
                  ? openSheet("payInvoice")
                  : say("Não há fatura em aberto")
              }
            />
            <QuickAction
              icon={SlidersHorizontal}
              label="Meus limites"
              onClick={() => openSheet("cardLimit")}
            />
            <QuickAction
              icon={c.blocked ? Lock : Unlock}
              label={c.blocked ? "Desbloquear cartão" : "Bloquear cartão"}
              onClick={() => {
                dispatch({ type: "cardBlock" });
                say(c.blocked ? "Cartão desbloqueado" : "Cartão bloqueado");
              }}
            />
          </div>
          <h2 className="sec-title">Compras da fatura</h2>
          <section className="card list nobtn">
            {state.invoiceItems.length ? (
              state.invoiceItems.map((i) => (
                <div className="inv-row" key={i.id}>
                  <span>
                    <b>{i.title}</b>
                    <small>{dayLabel(i.date)}</small>
                  </span>
                  <Money cents={i.amount} />
                </div>
              ))
            ) : (
              <p className="empty-inline">
                Nenhuma compra registrada nesta fatura.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
