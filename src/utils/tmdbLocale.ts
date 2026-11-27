import type { Language } from "@/context/LanguageContext";

const LOCALES: Record<Language, string> = {
  az: "az-AZ",
  en: "en-US",
  ru: "ru-RU",
};

export const getTmdbLocale = (language: Language) => LOCALES[language];