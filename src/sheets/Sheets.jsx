import { useState } from "react";
import {
  Flower2,
  Banknote,
  PiggyBank,
  CircleDollarSign,
  FileText,
  HandCoins,
  Receipt,
  CreditCard,
  Landmark,
  QrCode,
} from "lucide-react";
import Sheet from "../components/Sheet";
import CurrencyInput from "../components/CurrencyInput";
import { useStore } from "../state/store";
import { useUI } from "../state/ui";
import { useBrand } from "../lib/useBrand";
import {
  money,
  dayLabel,
  shortDate,
  download,
  todayISO,
  newId,
} from "../lib/format";

const LOCAL_NOTICE =
  "Registro criado neste aplicativo. Não há conexão bancária e nenhuma movimentação financeira real é realizada.";

/* ---------- genérico ---------- */
function Feature({ title, text, bullets = [], cta = "Entendi", onCta }) {
  const { closeSheet, say } = useUI();
  return (
    <Sheet title={title}>
      <p>{text}</p>
      {bullets.length > 0 && (
        <ul className="bullets">
          {bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      <p className="note">{LOCAL_NOTICE}</p>
      <button
        className="btn-solid block"
        onClick={() => {
          closeSheet();
          onCta ? onCta() : cta !== "Entendi" && say(`${cta}: ação local`);
        }}
      >
        {cta}
      </button>
    </Sheet>
  );
}

/* ---------- Pix ---------- */
function Pix({ pixKey = "", amount = 0 }) {
  const { state, dispatch } = useStore();
  const { openSheet, closeSheet } = useUI();
  const [step, setStep] = useState("form");
  const [k, setK] = useState(pixKey);
  const [v, setV] = useState(amount);
  const [err, setErr] = useState("");
  const [tx, setTx] = useState(null);
  const avail = state.balance + state.limit;

  const next = () => {
    if (k.trim().length < 3)
      return setErr("Informe a chave Pix do destinatário.");
    if (v <= 0) return setErr("Informe um valor maior que zero.");
    if (v > avail)
      return setErr("Saldo + limite insuficiente para esse valor.");
    setErr("");
    setStep("review");
  };
  const confirm = () => {
    const t = {
      id: newId(),
      date: todayISO(),
      title: "Registro de Pix",
      sub: k.trim(),
      amount: -v,
    };
    dispatch({ type: "tx", tx: t });
    setTx(t);
    setStep("done");
  };
  if (step === "done")
    return (
      <Sheet title="Registro de Pix criado">
        <p className="ok">
          Registro local de Pix para <b>{k}</b>.
        </p>
        <p>
          Valor informado: <b>{money(v)}</b>
        </p>
        <p>
          ID do registro: <b>{tx.id}</b>
        </p>
        <p className="note">{LOCAL_NOTICE}</p>
        <button
          className="btn-solid block"
          onClick={() => openSheet("tx", { tx })}
        >
          Ver comprovante
        </button>
        <button className="btn-outline block" onClick={closeSheet}>
          Fechar
        </button>
      </Sheet>
    );
  if (step === "review")
    return (
      <Sheet title="Confirme o Pix">
        <dl className="kv">
          <dt>Para</dt>
          <dd>{k}</dd>
          <dt>Valor</dt>
          <dd>{money(v)}</dd>
          <dt>Quando</dt>
          <dd>Agora</dd>
        </dl>
        <p className="note">
          Ao confirmar, será criado apenas um registro local. A transferência
          não será enviada.
        </p>
        <button className="btn-solid block" onClick={confirm}>
          Registrar Pix
        </button>
        <button className="btn-outline block" onClick={() => setStep("form")}>
          Voltar
        </button>
      </Sheet>
    );
  return (
    <Sheet title="Transferir com Pix">
      <label className="field">
        <span>Chave Pix</span>
        <input
          value={k}
          onChange={(e) => setK(e.target.value)}
          placeholder="CPF, e-mail, telefone ou chave aleatória"
        />
      </label>
      <CurrencyInput cents={v} onChange={setV} />
      <p className="hint">Disponível (saldo + limite): {money(avail)}</p>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <button className="btn-solid block" onClick={next}>
        Continuar
      </button>
    </Sheet>
  );
}

function Boleto() {
  const { state, dispatch } = useStore();
  const { openSheet, closeSheet } = useUI();
  const [code, setCode] = useState("");
  const [v, setV] = useState(0);
  const [err, setErr] = useState("");
  const [tx, setTx] = useState(null);
  const pay = () => {
    if (code.replace(/\D/g, "").length < 10)
      return setErr("Digite pelo menos 10 números do código de barras.");
    if (v <= 0) return setErr("Informe o valor do boleto.");
    if (v > state.balance + state.limit)
      return setErr("Saldo + limite insuficiente.");
    const t = {
      id: newId(),
      date: todayISO(),
      title: "Registro de boleto",
      sub: "Código " + code.replace(/\D/g, "").slice(0, 8) + "…",
      amount: -v,
    };
    dispatch({ type: "tx", tx: t });
    setTx(t);
  };
  if (tx)
    return (
      <Sheet title="Registro de boleto criado">
        <p className="ok">Registro local de pagamento criado.</p>
        <p>
          Valor informado: <b>{money(v)}</b>
        </p>
        <p className="note">{LOCAL_NOTICE} O boleto não foi quitado.</p>
        <button
          className="btn-solid block"
          onClick={() => openSheet("tx", { tx })}
        >
          Ver comprovante
        </button>
        <button className="btn-outline block" onClick={closeSheet}>
          Fechar
        </button>
      </Sheet>
    );
  return (
    <Sheet title="Pagar boleto">
      <label className="field">
        <span>Código de barras</span>
        <input
          inputMode="numeric"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Digite ou cole o código"
        />
      </label>
      <CurrencyInput cents={v} onChange={setV} label="Valor do boleto" />
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <p className="note">
        Este formulário não valida o boleto nem realiza o pagamento. A
        confirmação cria somente um registro local.
      </p>
      <button className="btn-solid block" onClick={pay}>
        Registrar pagamento
      </button>
    </Sheet>
  );
}

function CopiaCola() {
  const { openSheet } = useUI();
  const [c, setC] = useState("");
  return (
    <Sheet title="Pix copia e cola">
      <label className="field">
        <span>Código</span>
        <textarea
          rows={4}
          value={c}
          onChange={(e) => setC(e.target.value)}
          placeholder="Cole aqui o código Pix"
        />
      </label>
      <button
        className="btn-solid block"
        disabled={c.trim().length < 5}
        onClick={() => openSheet("pix", { pixKey: "", amount: 0 })}
      >
        Continuar
      </button>
      <p className="note">
        A leitura e a validação do código Pix não estão disponíveis. Nenhuma
        cobrança será preenchida automaticamente.
      </p>
    </Sheet>
  );
}

function Qr() {
  const { openSheet } = useUI();
  return (
    <Sheet title="Ler QR Code">
      <div className="viewfinder">
        <QrCode size={64} strokeWidth={1} />
        <span>Leitura de QR Code indisponível</span>
      </div>
      <p className="note">
        A câmera e a validação de cobranças não estão conectadas. Você pode
        preencher os dados manualmente.
      </p>
      <button className="btn-outline block" onClick={() => openSheet("pix")}>
        Preencher manualmente
      </button>
    </Sheet>
  );
}

function Receber() {
  return (
    <Sheet title="Receber com Pix">
      <div className="viewfinder">
        <QrCode size={72} strokeWidth={1} />
        <span>QR Code indisponível</span>
      </div>
      <p className="muted">
        Cadastre uma chave Pix para disponibilizar seus dados de recebimento.
      </p>
    </Sheet>
  );
}

function Chaves() {
  const { say } = useUI();
  const [keys, setKeys] = useState([]);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const add = () => {
    const key = value.trim();
    if (key.length < 3)
      return setError("Informe uma chave com pelo menos 3 caracteres.");
    if (keys.includes(key)) return setError("Essa chave já está nesta lista.");
    setKeys([...keys, key]);
    setValue("");
    setError("");
    say("Chave adicionada aos registros locais");
  };
  return (
    <Sheet title="Minhas chaves Pix">
      {keys.length ? (
        <ul className="plain">
          {keys.map((k) => (
            <li key={k}>
              <span>{k}</span>
              <button
                className="link-red"
                onClick={() => {
                  setKeys(keys.filter((x) => x !== k));
                  say("Chave removida dos registros locais");
                }}
              >
                Excluir
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Nenhuma chave adicionada.</p>
      )}
      <label className="field">
        <span>Adicionar chave à lista local</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Digite uma chave Pix"
        />
      </label>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <button className="btn-outline block" onClick={add}>
        Adicionar chave
      </button>
      <p className="note">
        Esta lista fica somente neste aplicativo. As chaves não são registradas
        nem validadas em uma instituição financeira.
      </p>
    </Sheet>
  );
}

/* ---------- comprovante / extrato ---------- */
function Tx({ tx, future }) {
  const { state } = useStore();
  const b = useBrand();
  const { say } = useUI();
  const out = tx.amount < 0;
  const doc = () =>
    [
      b.appName + " — Registro local",
      "",
      `Tipo: ${tx.title}`,
      `${out ? "Para" : "De"}: ${tx.sub}`,
      `Valor: ${money(tx.amount)}`,
      `Data: ${shortDate(tx.date)}`,
      `Situação: ${tx.illustrative ? "Exemplo ilustrativo — não realizado" : future ? "Agendado" : "Registrado localmente"}`,
      `ID: ${tx.id}`,
      "",
      LOCAL_NOTICE,
    ].join("\n");
  return (
    <Sheet title="Detalhes do lançamento">
      <dl className="kv">
        <dt>Tipo</dt>
        <dd>{tx.title}</dd>
        <dt>{out ? "Para" : "De"}</dt>
        <dd>{tx.sub}</dd>
        <dt>Valor</dt>
        <dd className={out ? "neg" : "pos"}>
          {money(tx.amount, { hide: state.hide })}
        </dd>
        <dt>Data</dt>
        <dd>{dayLabel(tx.date)}</dd>
        <dt>Situação</dt>
        <dd>
          {tx.illustrative
            ? "Exemplo ilustrativo"
            : future
              ? "Agendado"
              : "Registrado localmente"}
        </dd>
        <dt>ID</dt>
        <dd>{tx.id}</dd>
      </dl>
      <button
        className="btn-solid block"
        onClick={() => {
          download(`comprovante-${tx.id}.txt`, doc());
          say("Comprovante local baixado");
        }}
      >
        Baixar comprovante
      </button>
      <button
        className="btn-outline block"
        onClick={() => say("Compartilhamento indisponível nesta versão")}
      >
        Compartilhar
      </button>
    </Sheet>
  );
}

function Export({ monthly }) {
  const { state } = useStore();
  const b = useBrand();
  const { closeSheet, say } = useUI();
  const [days, setDays] = useState(30);
  const [fmt, setFmt] = useState("csv");
  const run = () => {
    const ref = state.transactions.reduce(
      (m, t) => (t.date > m ? t.date : m),
      "0000-00-00",
    );
    const min = new Date(new Date(ref + "T12:00:00").getTime() - days * 864e5)
      .toISOString()
      .slice(0, 10);
    const rows = state.transactions.filter((t) => t.date >= min);
    const body =
      fmt === "csv"
        ? [
            "data;descricao;detalhe;valor",
            ...rows.map((t) =>
              [
                t.date,
                t.title,
                t.sub,
                (t.amount / 100).toFixed(2).replace(".", ","),
              ].join(";"),
            ),
          ].join("\n")
        : rows
            .map(
              (t) =>
                `${shortDate(t.date)}  ${t.title.padEnd(24)} ${t.sub.padEnd(28)} ${money(t.amount)}`,
            )
            .join("\n");
    download(
      `extrato.${fmt}`,
      fmt === "csv"
        ? `# ${LOCAL_NOTICE}\n${body}`
        : `${b.appName} — Registros locais\n${LOCAL_NOTICE}\n\n${body}`,
      fmt === "csv" ? "text/csv" : "text/plain",
    );
    closeSheet();
    say("Extrato local exportado");
  };
  return (
    <Sheet title={monthly ? "Extrato mensal consolidado" : "Exportar extrato"}>
      <label className="field">
        <span>Período</span>
        <select value={days} onChange={(e) => setDays(+e.target.value)}>
          <option value={7}>Últimos 7 dias</option>
          <option value={30}>Últimos 30 dias</option>
          <option value={365}>Todo o período</option>
        </select>
      </label>
      <label className="field">
        <span>Formato</span>
        <select value={fmt} onChange={(e) => setFmt(e.target.value)}>
          <option value="csv">CSV</option>
          <option value="txt">Texto (TXT)</option>
        </select>
      </label>

      <button className="btn-solid block" onClick={run}>
        Exportar
      </button>
    </Sheet>
  );
}

function Filter({ filter, onApply }) {
  const { closeSheet } = useUI();
  const [f, setF] = useState(filter);
  const Opt = ({ k, v, label }) => (
    <button
      className={`chip ${f[k] === v ? "on" : ""}`}
      onClick={() => setF({ ...f, [k]: v })}
    >
      {label}
    </button>
  );
  return (
    <Sheet title="Filtrar extrato">
      <p className="lbl">Tipo</p>
      <div className="chips">
        <Opt k="kind" v="all" label="Todos" />
        <Opt k="kind" v="in" label="Entradas" />
        <Opt k="kind" v="out" label="Saídas" />
      </div>
      <p className="lbl">Período</p>
      <div className="chips">
        <Opt k="days" v={0} label="Tudo" />
        <Opt k="days" v={7} label="7 dias" />
        <Opt k="days" v={30} label="30 dias" />
      </div>
      <button
        className="btn-solid block"
        onClick={() => {
          onApply(f);
          closeSheet();
        }}
      >
        Aplicar
      </button>
    </Sheet>
  );
}

/* ---------- conta, poupança, investimentos ---------- */
function Limit() {
  const { state, dispatch } = useStore();
  const { say } = useUI();
  const max = 200000;
  return (
    <Sheet title="Limite da conta">
      <p className="note">
        Os ajustes abaixo alteram apenas os valores locais deste aplicativo. Não
        representam uma oferta ou alteração de limite bancário.
      </p>
      <dl className="kv">
        <dt>Limite atual</dt>
        <dd>{money(state.limit)}</dd>
        <dt>Limite configurável</dt>
        <dd>{money(max)}</dd>
      </dl>
      <button
        className="btn-solid block"
        disabled={state.limit >= max}
        onClick={() => {
          dispatch({ type: "limit", delta: 20000 });
          say("Valor local do limite atualizado em R$ 200,00");
        }}
      >
        Ajustar limite +R$ 200,00
      </button>
      <button
        className="btn-outline block"
        disabled={state.limit <= 0}
        onClick={() => {
          dispatch({ type: "limit", delta: -Math.min(20000, state.limit) });
          say("Limite reduzido");
        }}
      >
        Reduzir R$ 200,00
      </button>
    </Sheet>
  );
}

function Savings() {
  const { state, dispatch } = useStore();
  const { say } = useUI();
  const [v, setV] = useState(0);
  const [err, setErr] = useState("");
  const move = (sign) => {
    if (v <= 0) return setErr("Informe um valor maior que zero.");
    if (sign > 0 && v > state.balance)
      return setErr("Saldo insuficiente na conta.");
    if (sign < 0 && v > state.savings)
      return setErr("Valor maior que o guardado.");
    dispatch({ type: "savings", delta: sign * v });
    setV(0);
    setErr("");
    say(sign > 0 ? "Valor guardado" : "Valor resgatado");
  };
  return (
    <Sheet title="Poupança">
      <p className="note">
        As movimentações de poupança são registros locais e não correspondem a
        uma conta de poupança real.
      </p>
      <dl className="kv">
        <dt>Guardado</dt>
        <dd>{money(state.savings)}</dd>
        <dt>Saldo da conta</dt>
        <dd>{money(state.balance)}</dd>
      </dl>
      <CurrencyInput cents={v} onChange={setV} />
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <button className="btn-solid block" onClick={() => move(1)}>
        Guardar
      </button>
      <button className="btn-outline block" onClick={() => move(-1)}>
        Resgatar
      </button>
    </Sheet>
  );
}

function Invest({ mode: m0 = "invest" }) {
  const { state, dispatch } = useStore();
  const { say } = useUI();
  const [mode, setMode] = useState(m0);
  const [v, setV] = useState(0);
  const [err, setErr] = useState("");
  const go = () => {
    if (v <= 0) return setErr("Informe um valor maior que zero.");
    if (mode === "invest" && v > state.balance)
      return setErr("Saldo insuficiente na conta.");
    if (mode === "redeem" && v > state.invested)
      return setErr("Valor maior que o total investido.");
    dispatch({ type: "invest", delta: mode === "invest" ? v : -v });
    setV(0);
    setErr("");
    say(
      mode === "invest"
        ? "Registro local de aplicação atualizado"
        : "Registro local de resgate atualizado",
    );
  };
  return (
    <Sheet title="Carteira de investimentos">
      <p className="note">
        As alterações nesta carteira são locais. Não há aplicação ou resgate em
        produtos financeiros reais.
      </p>
      <div className="chips">
        <button
          className={`chip ${mode === "invest" ? "on" : ""}`}
          onClick={() => setMode("invest")}
        >
          Investir
        </button>
        <button
          className={`chip ${mode === "redeem" ? "on" : ""}`}
          onClick={() => setMode("redeem")}
        >
          Resgatar
        </button>
      </div>
      <dl className="kv">
        <dt>Total investido</dt>
        <dd>{money(state.invested)}</dd>
        <dt>Saldo da conta</dt>
        <dd>{money(state.balance)}</dd>
      </dl>
      <CurrencyInput cents={v} onChange={setV} />
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <button className="btn-solid block" onClick={go}>
        {mode === "invest" ? "Investir" : "Resgatar"}
      </button>
    </Sheet>
  );
}

function Loan() {
  const { say, closeSheet } = useUI();
  const [amt, setAmt] = useState(5000);
  const [n, setN] = useState(12);
  const i = 0.025;
  const parcela = (amt * i) / (1 - Math.pow(1 + i, -n));
  return (
    <Sheet title="Empréstimos — ">
      <label className="field">
        <span>Valor: {money(amt * 100)}</span>
        <input
          type="range"
          min="500"
          max="30000"
          step="500"
          value={amt}
          onChange={(e) => setAmt(+e.target.value)}
        />
      </label>
      <label className="field">
        <span>Parcelas: {n}x</span>
        <input
          type="range"
          min="3"
          max="48"
          step="3"
          value={n}
          onChange={(e) => setN(+e.target.value)}
        />
      </label>
      <dl className="kv">
        <dt>Parcela estimada</dt>
        <dd>{money(Math.round(parcela * 100))}</dd>
        <dt>Taxa ilustrativa</dt>
        <dd>2,5% a.m.</dd>
      </dl>
      <p className="note">
        Cálculo ilustrativo com taxa fixa, sem consulta de crédito, oferta ou
        contratação. Não representa condições de uma instituição financeira.
      </p>
      <button
        className="btn-solid block"
        onClick={() => {
          closeSheet();
          say(
            "Cálculo ilustrativo concluído; nenhuma contratação foi realizada",
          );
        }}
      >
        Entendi
      </button>
    </Sheet>
  );
}

/* ---------- cartão ---------- */
function CardOnline() {
  return (
    <Sheet title="Cartão Online (virtual)">
      <p className="muted">
        Nenhum cartão virtual está cadastrado nesta conta.
      </p>
      <p className="note">
        A emissão e a consulta de cartões dependem de integração com uma
        instituição financeira.
      </p>
    </Sheet>
  );
}

function CardLimit() {
  const { state, dispatch } = useStore();
  const { closeSheet, say } = useUI();
  const [v, setV] = useState(state.card.limit / 100);
  const min = Math.ceil(state.card.used / 100 / 100) * 100;
  return (
    <Sheet title="Meus limites">
      <label className="field">
        <span>Limite do cartão: {money(v * 100)}</span>
        <input
          type="range"
          min={Math.max(500, min)}
          max="10000"
          step="100"
          value={v}
          onChange={(e) => setV(+e.target.value)}
        />
      </label>
      <p className="hint">Já utilizado: {money(state.card.used)}</p>
      <button
        className="btn-solid block"
        onClick={() => {
          dispatch({ type: "cardLimit", value: v * 100 });
          closeSheet();
          say("Limite do cartão atualizado");
        }}
      >
        Salvar limite
      </button>
    </Sheet>
  );
}

function PayInvoice() {
  const { state, dispatch } = useStore();
  const { closeSheet, say } = useUI();
  const ok = state.card.invoice <= state.balance + state.limit;
  return (
    <Sheet title="Pagar fatura">
      <dl className="kv">
        <dt>Valor</dt>
        <dd>{money(state.card.invoice)}</dd>
        <dt>Vencimento</dt>
        <dd>{state.card.due}</dd>
        <dt>Pago com</dt>
        <dd>Saldo local do aplicativo</dd>
      </dl>
      {!ok && (
        <p className="err" role="alert">
          Saldo + limite insuficiente.
        </p>
      )}
      <button
        className="btn-solid block"
        disabled={!ok}
        onClick={() => {
          dispatch({ type: "payInvoice" });
          closeSheet();
          say("Registro local de pagamento atualizado");
        }}
      >
        Pagar fatura
      </button>
    </Sheet>
  );
}

/* ---------- gerais ---------- */
function Quick() {
  const { openSheet, push, goTab } = useUI();
  const items = [
    [Flower2, "Pix", () => openSheet("pix")],
    [FileText, "Pagar boleto", () => openSheet("boleto")],
    [Receipt, "Comprovantes", () => push("comprovantes")],
    [CircleDollarSign, "Limite", () => openSheet("limit")],
    [PiggyBank, "Poupança", () => openSheet("savings")],
    [HandCoins, "Empréstimos", () => openSheet("loan")],
    [CreditCard, "Cartões", () => goTab("cards")],
    [Banknote, "Trazer dinheiro", () => openSheet("bringMoney")],
  ];
  return (
    <Sheet title="Mais ações rápidas">
      <div className="grid4">
        {items.map(([I, l, go]) => (
          <button key={l} onClick={go}>
            <span className="chip-icon lg">
              <I size={20} strokeWidth={1.6} />
            </span>
            {l}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function PixNotification() {
  const { dispatch } = useStore();
  const { closeSheet } = useUI();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState(2500);
  const [message, setMessage] = useState(
    "Você recebeu uma notificação de Pix.",
  );
  const [image, setImage] = useState(
    "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=256&h=256&fit=crop",
  );
  const [title, setTitle] = useState("Pix enviado");
  const [error, setError] = useState("");

  const generate = async () => {
    if (!recipient.trim())
      return setError("Informe o nome exibido na notificação.");
    if (!Number.isFinite(amount) || amount < 2000 || amount > 300000)
      return setError("Use um valor entre R$ 20,00 e R$ 3.000,00.");
    const item = {
      id: newId(),
      title: `${title} ·`,
      text: `${recipient.trim()} — ${money(-amount)}. ${message}`,
      image,
      read: false,
      simulated: true,
      createdAt: Date.now(),
    };
    dispatch({ type: "notification", notification: item });
    setPreview(true);
    setError("");
    if ("Notification" in window) {
      try {
        let permission = Notification.permission;
        if (permission === "default")
          permission = await Notification.requestPermission();
        if (permission === "granted")
          new Notification(" · " + title, {
            body: `${recipient.trim()} — ${money(-amount)}. ${message}`,
            icon: image,
          });
      } catch {}
    }
  };
  return (
    <Sheet title="Gerar notificação de Pix">
      <p className="note"></p>
      <label className="field">
        <span>Nome exibido</span>
        <input
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Nome do destinatário"
        />
      </label>
      <CurrencyInput
        cents={amount}
        onChange={setAmount}
        label="Valor ilustrativo (R$ 20 a R$ 3.000)"
      />
      <label className="field">
        <span>Título</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label className="field">
        <span>Mensagem</span>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Imagem por URL (HTTPS)</span>
        <input
          type="url"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://..."
        />
      </label>
      {image && (
        <div className="notif-image-preview">
          <img
            src={image}
            alt="Prévia da imagem"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <button className="btn-solid block" onClick={generate}>
        Gerar notificação local
      </button>
      {preview && (
        <div className="notification-preview">
          <span className="stamp"></span>
          <b>{title}</b>
          <p>
            {recipient} · {money(-amount)}
          </p>
          <small>{message}</small>
          <p className="note">
            Salva no histórico local de notificações. Se permitido pelo
            navegador, também solicita uma notificação neste dispositivo.
          </p>
        </div>
      )}
      <button className="btn-outline block" onClick={closeSheet}>
        Fechar
      </button>
    </Sheet>
  );
}

function Notifications() {
  const { state, dispatch } = useStore();
  return (
    <Sheet title="Notificações">
      {state.notifications.length ? (
        <>
          <ul className="plain notif">
            {state.notifications.map((n) => (
              <li key={n.id} className={n.read ? "" : "unread"}>
                <b>{n.title}</b>
                <small>{n.text}</small>
                {n.image && (
                  <img
                    className="notif-thumb"
                    src={n.image}
                    alt="Imagem da notificação"
                  />
                )}
              </li>
            ))}
          </ul>
          <button
            className="btn-outline block"
            onClick={() => dispatch({ type: "readAll" })}
          >
            Marcar todas como lidas
          </button>
        </>
      ) : (
        <p className="muted">Você não tem notificações.</p>
      )}
    </Sheet>
  );
}

function Help() {
  const [open, setOpen] = useState(0);
  const faq = [
    [
      "Como faço um Pix?",
      'Em "Pix e pagar", toque em "Transferir com Pix", informe a chave e o valor. A confirmação cria somente um registro local e não envia a transferência.',
    ],
    [
      "Onde vejo minha fatura?",
      'Quando houver um cartão cadastrado, as informações disponíveis serão exibidas na aba "Cartões".',
    ],
    [
      "As operações são reais?",
      "Não. Este aplicativo não está conectado a bancos. Os registros e alterações ficam somente neste dispositivo.",
    ],
    [
      "Como limpo os dados locais?",
      'Abra o menu e toque em "Limpar dados locais".',
    ],
  ];
  return (
    <Sheet title="Central de ajuda">
      {faq.map(([q, a], i) => (
        <div className="faq" key={q}>
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
          >
            {q}
          </button>
          {open === i && <p>{a}</p>}
        </div>
      ))}
    </Sheet>
  );
}

function Settings() {
  const { state, dispatch } = useStore();
  const b = useBrand();
  const { closeSheet, say } = useUI();
  const st = state.settings || {};
  const [name, setName] = useState(b.appName);
  const [user, setUser] = useState(b.userName);
  const [color, setColor] = useState(b.colors.primary);
  const [splashName, setSplashName] = useState(st.splashName || "VBANK");
  const [splashColor, setSplashColor] = useState(
    st.splashColor || b.colors.primary,
  );
  const [splashLogo, setSplashLogo] = useState(st.splashLogo || "");
  const [logo, setLogo] = useState(st.logo || "");
  const [theme, setTheme] = useState(st.cardTheme || "graphite");
  const [cardImg, setCardImg] = useState(st.cardImage || "");
  const [cardText, setCardText] = useState(st.cardText !== false);
  const [cards, setCards] = useState(
    st.cards || [
      {
        id: "physical",
        label: "Cartão físico",
        number: "•••• •••• •••• 0001",
        holder: st.userName || b.userName,
        expiry: "MM/AA",
        due: "",
        image: st.cardImage || "",
        theme: st.cardTheme || "graphite",
        showText: true,
      },
      {
        id: "virtual",
        label: "Cartão virtual",
        number: "•••• •••• •••• 0002",
        holder: st.userName || b.userName,
        expiry: "MM/AA",
        due: "",
        image: "",
        theme: "blue",
        showText: true,
      },
    ],
  );
  const updateCard = (index, patch) =>
    setCards((old) =>
      old.map((card, i) => (i === index ? { ...card, ...patch } : card)),
    );
  const onCardFile = (index) => (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        updateCard(index, { image: canvas.toDataURL("image/jpeg", 0.82) });
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  const [vals, setVals] = useState({
    balance: state.balance,
    limit: state.limit,
    savings: state.savings,
    invested: state.invested,
    cardLimit: state.card.limit,
    invoice: state.card.invoice,
  });
  const set = (k) => (v) => setVals({ ...vals, [k]: v });
  const onLogo = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        const k = Math.min(1, 160 / Math.max(img.width, img.height));
        c.width = img.width * k;
        c.height = img.height * k;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        setLogo(c.toDataURL("image/png"));
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  const onSplashLogo = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        const k = Math.min(1, 600 / Math.max(img.width, img.height));
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        setSplashLogo(c.toDataURL("image/png"));
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  const onCard = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        const k = Math.min(1, 800 / img.width);
        c.width = img.width * k;
        c.height = img.height * k;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        setCardImg(c.toDataURL("image/jpeg", 0.88));
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  const save = () => {
    dispatch({
      type: "settings",
      patch: {
        appName: name.trim(),
        userName: user.trim(),
        primary: color,
        splashName: splashName.trim() || "VBANK",
        splashColor,
        splashLogo,
        logo,
        cardTheme: theme,
        cardImage: cardImg,
        cardText,
        cards,
      },
    });
    dispatch({ type: "setValues", v: vals });
    closeSheet();
    say("Configurações salvas");
  };
  return (
    <Sheet title="Configurações">
      <p className="lbl">Identidade</p>
      <label className="field">
        <span>Nome do aplicativo</span>
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>Nome exibido na tela inicial</span>
        <input value={user} onChange={(e) => setUser(e.target.value)} />
      </label>
      <label className="field">
        <span>Cor principal</span>
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
      </label>
      <p className="lbl">Tela de abertura</p>
      <label className="field">
        <span>Texto alternativo da tela de abertura</span>
        <input
          value={splashName}
          onChange={(e) => setSplashName(e.target.value)}
          placeholder="Nome do banco"
        />
      </label>
      <label className="field">
        <span>Cor de fundo da abertura</span>
        <input
          type="color"
          value={splashColor}
          onChange={(e) => setSplashColor(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Logo central da abertura (PNG/JPG/WebP)</span>
        <input type="file" accept="image/*" onChange={onSplashLogo} />
      </label>
      {splashLogo && (
        <div
          className="splash-preview"
          style={{ backgroundColor: splashColor }}
        >
          <img src={splashLogo} alt="Prévia da logo da abertura" />
          <button
            type="button"
            className="link-red"
            onClick={() => setSplashLogo("")}
          >
            Remover logo da abertura
          </button>
        </div>
      )}
      <label className="field">
        <span>Logotipo (PNG/SVG/JPG, ideal fundo transparente)</span>
        <input type="file" accept="image/*" onChange={onLogo} />
      </label>
      {logo && (
        <div className="logo-prev">
          <img src={logo} alt="" />
          <button className="link-red" onClick={() => setLogo("")}>
            Remover logo
          </button>
        </div>
      )}
      <p className="lbl">Cartões exibidos no aplicativo</p>
      <p className="muted-help">
        Personalize os dois cartões de apresentação. Os dados são apenas visuais
        e não permitem pagamentos.
      </p>
      {cards.slice(0, 2).map((card, index) => (
        <section className="card-editor" key={card.id || index}>
          <h3>{index === 0 ? "Cartão 1 · Físico" : "Cartão 2 · Virtual"}</h3>
          <label className="field">
            <span>Nome do cartão</span>
            <input
              value={card.label || ""}
              onChange={(e) => updateCard(index, { label: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Número exibido</span>
            <input
              value={card.number || ""}
              maxLength={32}
              placeholder="•••• •••• •••• 0000"
              onChange={(e) => updateCard(index, { number: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Nome do titular</span>
            <input
              value={card.holder || ""}
              onChange={(e) => updateCard(index, { holder: e.target.value })}
            />
          </label>
          <div className="grid-two">
            <label className="field">
              <span>Validade</span>
              <input
                value={card.expiry || ""}
                placeholder="MM/AA"
                maxLength={5}
                onChange={(e) => updateCard(index, { expiry: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Vencimento da fatura</span>
              <input
                value={card.due || ""}
                placeholder="DD/MM"
                onChange={(e) => updateCard(index, { due: e.target.value })}
              />
            </label>
          </div>
          <label className="field">
            <span>Imagem por URL (HTTPS)</span>
            <input
              value={card.image?.startsWith("data:") ? "" : card.image || ""}
              placeholder="https://site.com/imagem-do-cartao.jpg"
              onChange={(e) => updateCard(index, { image: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Ou enviar imagem do dispositivo</span>
            <input type="file" accept="image/*" onChange={onCardFile(index)} />
          </label>
          {card.image && (
            <>
              <div className="card-prev">
                <img src={card.image} alt={`Prévia do ${card.label}`} />
              </div>
              <button
                type="button"
                className="link-red"
                onClick={() => updateCard(index, { image: "" })}
              >
                Remover imagem
              </button>
            </>
          )}
          <label className="check">
            <input
              type="checkbox"
              checked={card.showText !== false}
              onChange={(e) =>
                updateCard(index, { showText: e.target.checked })
              }
            />{" "}
            Mostrar número e dados sobre a imagem
          </label>
          <label className="field">
            <span>Cor quando não houver imagem</span>
            <select
              value={card.theme || (index ? "blue" : "graphite")}
              onChange={(e) => updateCard(index, { theme: e.target.value })}
            >
              <option value="graphite">Grafite</option>
              <option value="red">Vermelho</option>
              <option value="blue">Azul</option>
              <option value="gold">Dourado</option>
            </select>
          </label>
        </section>
      ))}
      <p className="lbl">Valores</p>
      <CurrencyInput
        label="Saldo da conta corrente"
        cents={vals.balance}
        onChange={set("balance")}
      />
      <CurrencyInput
        label="Limite da conta"
        cents={vals.limit}
        onChange={set("limit")}
      />
      <CurrencyInput
        label="Poupança"
        cents={vals.savings}
        onChange={set("savings")}
      />
      <CurrencyInput
        label="Total investido"
        cents={vals.invested}
        onChange={set("invested")}
      />
      <CurrencyInput
        label="Limite do cartão de crédito"
        cents={vals.cardLimit}
        onChange={set("cardLimit")}
      />
      <CurrencyInput
        label="Fatura atual do cartão"
        cents={vals.invoice}
        onChange={set("invoice")}
      />
      <button className="btn-solid block" onClick={save}>
        Salvar
      </button>
      <button
        className="btn-outline block"
        onClick={() => {
          dispatch({
            type: "settings",
            patch: {
              appName: "",
              userName: "",
              primary: "",
              splashName: "",
              splashColor: "",
              splashLogo: "",
              logo: "",
              cardTheme: "",
              cardImage: "",
              cardText: true,
              cards: undefined,
            },
          });
          closeSheet();
          say("Aparência restaurada");
        }}
      >
        Restaurar aparência padrão
      </button>
    </Sheet>
  );
}

function AddBank() {
  const { closeSheet, say } = useUI();
  const banks = [];
  return (
    <Sheet title="Adicionar banco">
      {banks.length ? (
        <ul className="plain">
          {banks.map((n) => (
            <li key={n}>
              <span>
                <Landmark size={16} /> {n}
              </span>
              <button
                className="link-red"
                onClick={() => {
                  closeSheet();
                  say(`${n}: conexão indisponível`);
                }}
              >
                Conectar
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">
          Nenhuma integração bancária está configurada. A conexão com
          instituições externas não faz parte desta versão.
        </p>
      )}
    </Sheet>
  );
}

const BRING = {
  title: "Trazer dinheiro",
  text: "A conexão com outras instituições ainda não está disponível. Nenhuma movimentação será realizada.",
  cta: "Entendi",
};

const map = {
  feature: Feature,
  pix: Pix,
  boleto: Boleto,
  copiaecola: CopiaCola,
  qr: Qr,
  receber: Receber,
  chaves: Chaves,
  tx: Tx,
  export: Export,
  filter: Filter,
  limit: Limit,
  savings: Savings,
  invest: Invest,
  loan: Loan,
  cardOnline: CardOnline,
  cardLimit: CardLimit,
  payInvoice: PayInvoice,
  quick: Quick,
  notifications: Notifications,
  help: Help,
  settings: Settings,
  addBank: AddBank,
  bringMoney: () => <Feature {...BRING} />,
  pixNotification: PixNotification,
};

export default function Sheets() {
  const { sheet } = useUI();
  if (!sheet) return null;
  const C = map[sheet.name];
  return C ? <C {...sheet.props} /> : null;
}
