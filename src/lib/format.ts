export function money(amount: number, currency = "NGN", locale = "en") {
  if (!amount) return locale === "fr" ? "Prix sur demande" : "Call for price";
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function formatDate(value?: Date | string | null, locale = "en") {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function trackingCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "ND-";
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/\s/g, "")}`;
}

export function waHref(whatsapp: string, text?: string) {
  const num = whatsapp.replace(/[^\d]/g, "");
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${num}${q}`;
}

export function youtubeId(url: string) {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/,
  );
  return match?.[1] ?? null;
}

export const CONTAINER_STATUSES = [
  "PLANNING",
  "LOADING_JAPAN",
  "AT_SEA",
  "ARRIVED",
  "UNLOADING",
  "IN_WAREHOUSE",
  "CLOSED",
] as const;

export const ENQUIRY_STATUSES = [
  "NEW",
  "CALLED",
  "DEPOSIT_SET",
  "DEPOSIT_PAID",
  "BALANCE_PAID",
  "READY",
  "COLLECTED",
  "CANCELLED",
] as const;
