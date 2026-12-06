import { useRef, useState } from "react";
import {
  Menu,
  Search,
  Eye,
  EyeOff,
  Bell,
  Info,
  ChevronRight,
  Flower2,
  HandCoins,
  Clover,
  MoreHorizontal,
  Wallet,
  CircleDollarSign,
  Banknote,
  Receipt,
  PiggyBank,
  FileText,
  SlidersHorizontal,
  CreditCard,
  Smartphone,
  Unlock,
  Lock,
  LineChart,
  Layers,
  Coins,
  HelpCircle,
  MessageCircle,
  X,
  Landmark,
  Plus,
} from "lucide-react";
import Logo from "../components/Logo";
import QuickAction from "../components/QuickAction";
import SearchOverlay from "../components/SearchOverlay";
import Money from "../components/Money";
import { useStore } from "../state/store";
import { useUI } from "../state/ui";
import { useBrand } from "../lib/useBrand";
import { money } from "../lib/format";

export default function Home() {
  const { state, dispatch } = useStore();
  const { push, openSheet, goTab, setDrawer, say } = useUI();
  const b = useBrand();
  const [bank, setBank] = useState("own");
  const [searching, setSearching] = useState(false);
  const [slide, setSlide] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const touchStartY = useRef(null);
  const finishPullRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    dispatch({ type: "refresh" });
    window.setTimeout(() => setRefreshing(false), 650);
  };
  const onTouchStart = (event) => {
    if (event.currentTarget.scrollTop <= 0)
      touchStartY.current = event.touches[0].clientY;
    else touchStartY.current = null;
  };
  const onTouchEnd = (event) => {
    if (touchStartY.current == null) return;
    const distance = event.changedTouches[0].clientY - touchStartY.current;
    touchStartY.current = null;
    if (distance > 85 && event.currentTarget.scrollTop <= 0)
      finishPullRefresh();
  };
  const carousel = useRef(null);
  const unread = state.notifications.some((n) => !n.read);
  const total = state.balance;
  const feature = (title, text, cta, bullets) =>
    openSheet("feature", { title, text, cta, bullets });

  const cards = [
    ...(state.card.active
      ? [
          {
            id: 0,
            kind: "Crédito",
            name: "Cartão de crédito",
            last4: state.card.last4,
            badge: state.card.invoice > 0 ? "FATURA ABERTA" : "SEM FATURA",
          },
        ]
      : []),
  ];

  return (
    <div className="home">
      <header className="home-header">
        <div className="hh-row">
          <button
            className="icon-btn"
            onClick={() => setDrawer(true)}
            aria-label="Menu"
          >
            <Menu size={24} />
          </button>
          <Logo />
          <div className="hh-icons">
            <button
              className="icon-btn"
              onClick={() => setSearching(true)}
              aria-label="Buscar"
            >
              <Search size={22} />
            </button>
            <button
              className="icon-btn"
              onClick={() => dispatch({ type: "toggleHide" })}
              aria-label={state.hide ? "Mostrar valores" : "Ocultar valores"}
            >
              {state.hide ? <Eye size={22} /> : <EyeOff size={22} />}
            </button>
            <button
              className="icon-btn bell"
              onClick={() => openSheet("notifications")}
              aria-label="Notificações"
            >
              <Bell size={22} />
              {unread && <i className="dot" />}
            </button>
          </div>
        </div>
        <div className="tabs">
          <button
            className={bank === "own" ? "on" : ""}
            onClick={() => setBank("own")}
          >
            {b.appName}
          </button>
          <button
            className={bank === "other" ? "on" : ""}
            onClick={() => setBank("other")}
          >
            Outros Bancos
          </button>
        </div>
      </header>

      <div
        className="scroll"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {refreshing && (
          <div className="refresh-indicator" role="status" aria-label="Atualizando saldo">
            <span className="refresh-spinner" />
          </div>
        )}
        {bank === "other" ? (
          <section className="empty-state">
            <Landmark size={40} strokeWidth={1.4} />
            <h3>Veja todas as suas contas em um só lugar</h3>
            <p>
              Adicione contas de outros bancos para acompanhar saldos e
              lançamentos.
            </p>
            <button className="btn-solid" onClick={() => openSheet("addBank")}>
              <Plus size={16} /> Adicionar banco
            </button>
          </section>
        ) : (
          <>
            <section className="hero">
              <div className="hero-label">
                Saldo Total
                <button
                  className="icon-btn sm"
                  onClick={() =>
                    feature(
                      "Saldo Total",
                      "Saldo disponível registrado neste aplicativo.",
                      "Entendi",
                    )
                  }
                  aria-label="Sobre o saldo total"
                >
                  <Info size={16} />
                </button>
              </div>
              <div className="hero-value">
                {state.hide ? "R$ ••••" : money(total).replace("R$ ", "R$")}
              </div>
              <div className="hero-sub">
                Saldo + limite{" "}
                {state.hide ? "R$ ••••" : money(total + state.limit)}
              </div>
              <div className="hero-updated">
                Atualizado às{" "}
                {new Date(state.lastUpdate).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <button className="link-white" onClick={() => push("extrato")}>
                Acessar extrato
              </button>
              <div className="qa-row">
                <QuickAction
                  variant="solid"
                  icon={Flower2}
                  label="Pix e pagar"
                  onClick={() => goTab("pix")}
                />
                <QuickAction
                  variant="solid"
                  icon={HandCoins}
                  label="Empréstimos"
                  onClick={() => openSheet("loan")}
                />
                <QuickAction
                  variant="solid"
                  icon={Clover}
                  label="DinDin"
                  onClick={() =>
                    feature(
                      "Benefícios",
                      "Consulte os benefícios associados aos produtos disponíveis. Nenhum benefício ou saldo foi cadastrado.",
                      "Entendi",
                    )
                  }
                />
                <QuickAction
                  variant="solid"
                  icon={MoreHorizontal}
                  label="Mais ações rápidas"
                  onClick={() => openSheet("quick")}
                />
              </div>
            </section>

            <div className="body">
              <section className="card promo">
                <p>Organize sua vida financeira em um só lugar.</p>
                <button
                  className="btn-solid pill"
                  onClick={() =>
                    feature(
                      "Recursos financeiros",
                      "Consulte os recursos disponíveis no aplicativo. Produtos e contratações dependem de integração com uma instituição financeira.",
                      "Entendi",
                    )
                  }
                >
                  Conhecer recursos
                </button>
              </section>

              <h2 className="sec-title">Minhas contas</h2>
              <p className="sec-total">
                Total{" "}
                <strong>
                  <Money cents={total} />
                </strong>
              </p>
              <section className="card acct">
                <button className="acct-top" onClick={() => push("extrato")}>
                  <span className="chip-icon">
                    <Wallet size={16} />
                  </span>
                  <b>Conta Corrente</b>
                  <ChevronRight className="chev" size={20} />
                </button>
                <div className="acct-foot">
                  <div>
                    <small>Saldo disponível</small>
                    <b>
                      <Money cents={state.balance} />
                    </b>
                  </div>
                  <div className="r">
                    <small>Limite</small>
                    <b>
                      <Money cents={state.limit} />
                    </b>
                  </div>
                </div>
              </section>
              <div className="qa-row teal">
                <QuickAction
                  icon={CircleDollarSign}
                  label="Limite da conta"
                  onClick={() => openSheet("limit")}
                />
                <QuickAction
                  icon={Banknote}
                  label="Trazer dinheiro"
                  onClick={() => openSheet("bringMoney")}
                />
                <QuickAction
                  icon={Receipt}
                  label="Comprovantes"
                  onClick={() => push("comprovantes")}
                />
                <QuickAction
                  icon={PiggyBank}
                  label="Poupança"
                  onClick={() => openSheet("savings")}
                />
              </div>

              <section className="card banner">
                <div className="banner-art" aria-hidden="true">
                  <Smartphone size={44} strokeWidth={1.2} />
                </div>
                <h3>Aproveite a comodidade de pagar tudo em um só lugar!</h3>
                <p>
                  Traga seu dinheiro de outros bancos e pague os seus boletos em
                  aberto, sem sair do app.
                </p>
                <button
                  className="btn-outline"
                  onClick={() => openSheet("bringMoney")}
                >
                  TRAZER AGORA
                </button>
              </section>

              <h2 className="sec-title">Meus cartões</h2>
              {state.card.active ? (
                <>
                  <div className="carousel" ref={carousel}>
                    {cards.map((c) => (
                      <section className="card slide" key={c.id}>
                        <button
                          className="acct-top"
                          onClick={() => goTab("cards")}
                        >
                          <span className="mini-card">
                            <i />
                          </span>
                          <span className="badge">{c.badge}</span>
                          <small>
                            {c.kind} ...{c.last4} | Titular
                          </small>
                          <b>{c.name}</b>
                          <small className="faint">
                            {c.last4 ? `Final ${c.last4}` : "Cartão"}
                          </small>
                          <ChevronRight className="chev" size={20} />
                        </button>
                        <div className="acct-foot">
                          <div>
                            <small>Valor da fatura</small>
                            <b>
                              <Money cents={state.card.invoice} />
                            </b>
                          </div>
                          <div className="r">
                            <small>Disponível</small>
                            <b>
                              <Money
                                cents={state.card.limit - state.card.used}
                              />
                            </b>
                          </div>
                        </div>
                      </section>
                    ))}
                  </div>
                  <div className="qa-row teal">
                    <QuickAction
                      icon={CreditCard}
                      label="Cartão Online"
                      onClick={() => openSheet("cardOnline")}
                    />
                    <QuickAction
                      icon={Smartphone}
                      label="Pagar ou ver fatura"
                      onClick={() => goTab("cards")}
                    />
                    <QuickAction
                      icon={SlidersHorizontal}
                      label="Meus limites"
                      onClick={() => openSheet("cardLimit")}
                    />
                    <QuickAction
                      icon={state.card.blocked ? Lock : Unlock}
                      label={
                        state.card.blocked
                          ? "Desbloquear cartão"
                          : "Bloquear cartão"
                      }
                      onClick={() => {
                        dispatch({ type: "cardBlock" });
                        say(
                          state.card.blocked
                            ? "Cartão desbloqueado"
                            : "Cartão bloqueado",
                        );
                      }}
                    />
                  </div>
                </>
              ) : (
                <section className="card pad-card">
                  <p className="muted">Nenhum cartão cadastrado.</p>
                  <button className="link-red" onClick={() => goTab("cards")}>
                    Ver opções de cartão <ChevronRight size={16} />
                  </button>
                </section>
              )}

              <section className="card boletos">
                <FileText size={22} strokeWidth={1.4} />
                <h3>Organize seus pagamentos</h3>
                <p>
                  Acompanhe os registros de pagamentos realizados neste
                  aplicativo.
                </p>
                <button
                  className="btn-outline pill"
                  onClick={() => openSheet("boleto")}
                >
                  Registrar boleto
                </button>
              </section>

              <div className="sec-row">
                <h2 className="sec-title">Meus investimentos</h2>
                <button
                  className="link-red"
                  onClick={() => dispatch({ type: "toggleInvest" })}
                >
                  {state.investHidden ? (
                    <Lock size={14} />
                  ) : (
                    <Unlock size={14} />
                  )}{" "}
                  {state.investHidden ? "Exibir" : "Ocultar"}
                </button>
              </div>
              <section className="card acct">
                <button
                  className="acct-top"
                  onClick={() => openSheet("invest", { mode: "invest" })}
                >
                  <span className="chip-icon">
                    <LineChart size={16} />
                  </span>
                  <b className="mt">Carteira de investimentos</b>
                  <ChevronRight className="chev" size={20} />
                </button>
                <div className="acct-foot one">
                  <div>
                    <small>Total investido</small>
                    <b>
                      {state.investHidden ? "R$ ····" : money(state.invested)}
                    </b>
                  </div>
                </div>
              </section>
              <div className="qa-row teal">
                <QuickAction
                  icon={Coins}
                  label="Investir"
                  onClick={() => openSheet("invest", { mode: "invest" })}
                />
                <QuickAction
                  icon={Banknote}
                  label="Resgatar"
                  onClick={() => openSheet("invest", { mode: "redeem" })}
                />
                <QuickAction
                  icon={Layers}
                  label="Minhas Reservas"
                  onClick={() =>
                    feature(
                      "Minhas Reservas",
                      "Organize objetivos financeiros e acompanhe os valores que você decidir reservar.",
                      "Entendi",
                    )
                  }
                />
                <QuickAction
                  icon={Coins}
                  label="Renda Fixa CDB"
                  onClick={() =>
                    feature(
                      "Renda Fixa CDB",
                      "Consulte as condições do produto diretamente com a instituição responsável. Não há oferta ou contratação disponível neste aplicativo.",
                      "Entendi",
                    )
                  }
                />
              </div>
            </div>

            <div className="band">
              <h2 className="sec-title">Atendimento</h2>
              <section className="card list">
                <button onClick={() => openSheet("help")}>
                  <span className="chip-icon">
                    <HelpCircle size={16} />
                  </span>
                  <span>
                    <b>Central de ajuda</b>
                    <small>Atendimento e solicitações</small>
                  </span>
                  <ChevronRight size={20} className="chev" />
                </button>
                <button onClick={() => goTab("chat")}>
                  <span className="chip-icon">
                    <MessageCircle size={16} />
                  </span>
                  <span>
                    <b>Acessar chat</b>
                  </span>
                  <ChevronRight size={20} className="chev" />
                </button>
              </section>
              <h2 className="sec-title">Benefícios e parcerias</h2>
              <section className="card pad-card">
                <p className="muted">
                  Novos benefícios serão exibidos aqui quando estiverem
                  disponíveis.
                </p>
              </section>
              <p className="local-disclaimer">
                Protótipo interativo · operações locais · sem conexão bancária
              </p>
            </div>
          </>
        )}
      </div>
      {searching && <SearchOverlay onClose={() => setSearching(false)} />}
    </div>
  );
}
