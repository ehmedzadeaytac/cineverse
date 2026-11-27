import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import { az, Translations } from "@/locales/az";
import { en } from "@/locales/en";
import { ru } from "@/locales/ru";

const LANGUAGE_KEY = "language";

export type Language = "az" | "en" | "ru";

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: "az", label: "Azərbaycan" },
  { code: "en", label: "English" },
  { code: "ru", label: "Русский" },
];

const translations: Record<Language, Translations> = { az, en, ru };

const isLanguage = (value: string | null): value is Language =>
  value === "az" || value === "en" || value === "ru";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  t: (key: keyof Translations) => string;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<Language>("az");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const saved = await AsyncStorage.getItem(LANGUAGE_KEY);

        if (mounted && isLanguage(saved)) {
          setLanguageState(saved);
        }
      } catch (error) {
        console.warn("Could not load language", error);
      } finally {
        if (mounted) setLoaded(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = async (newLanguage: Language) => {
    setLanguageState(newLanguage);
    await AsyncStorage.setItem(LANGUAGE_KEY, newLanguage);
  };

  const t = (key: keyof Translations) => translations[language][key];

  if (!loaded) return null;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be inside LanguageProvider");
  }

  return context;
}