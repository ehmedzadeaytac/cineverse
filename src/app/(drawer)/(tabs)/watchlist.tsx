import { Placeholder } from "@/components/Placeholder";
import { useLanguage } from "@/context/LanguageContext";

export default function WatchlistScreen() {
  const { t } = useLanguage();
  return <Placeholder title={t("watchlist")} />;
}