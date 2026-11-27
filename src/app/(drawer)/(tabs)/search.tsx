import { Placeholder } from "@/components/Placeholder";
import { useLanguage } from "@/context/LanguageContext";

export default function SearchScreen() {
  const { t } = useLanguage();
  return <Placeholder title={t("search")} />;
}