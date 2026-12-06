const nf = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Converte valores recebidos do armazenamento para centavos válidos.
const safeCents = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const money = (cents, { sign = false, hide = false } = {}) => {
  if (hide) return "R$ ••••";
  const amount = safeCents(cents);
  const v = nf.format(Math.abs(amount) / 100);
  const neg = amount < 0;
  return `${neg ? "-" : sign && amount > 0 ? "+" : ""}R$ ${v}`;
};

export const moneyTight = (cents, hide = false) =>
  hide ? "R$ ••••" : `R$${nf.format(safeCents(cents) / 100)}`;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const dayLabel = (iso) => {
  const d = new Date(iso + "T12:00:00");
  const wd = d.toLocaleDateString("pt-BR", { weekday: "long" });
  const rest = d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  return `${cap(wd.replace("-feira", ""))}, ${rest}`;
};

export const shortDate = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const timeStr = (ts) =>
  new Date(ts).toLocaleTimeString("pt-BR", { hour12: false });

export const digitsToCents = (s) =>
  parseInt((s || "").replace(/\D/g, "") || "0", 10);

export const download = (filename, text, type = "text/plain") => {
  const url = URL.createObjectURL(
    new Blob([text], { type: `${type};charset=utf-8` }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
};

export const newId = () =>
  "VBANK-" +
  Array.from(
    crypto.getRandomValues(new Uint8Array(10)),
    (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32],
  ).join("");
