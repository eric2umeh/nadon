import en from "../../messages/en.json";
import fr from "../../messages/fr.json";

export const locales = ["en", "fr"] as const;
export type Locale = (typeof locales)[number];

export const dictionaries = { en, fr };

export type Messages = typeof en;

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function getMessages(locale: string): Messages {
  return locale === "fr" ? fr : en;
}

export function t(messages: Messages, path: string): string {
  const parts = path.split(".");
  let current: unknown = messages;
  for (const part of parts) {
    if (typeof current !== "object" || current === null || !(part in current)) {
      return path;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : path;
}

export function localize(locale: string, en: string, fr: string) {
  return locale === "fr" ? fr : en;
}

export function localePath(locale: string, path: string) {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean === "/" ? "" : clean}`;
}
