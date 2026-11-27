import { Placeholder } from "@/components/Placeholder";
import { useLanguage } from "@/context/LanguageContext";

export default function WatchedScreen() {
  const { t } = useLanguage();
  return <Placeholder title={t("watched")} />;
}