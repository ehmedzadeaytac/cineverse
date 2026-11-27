import { Placeholder } from "@/components/Placeholder";
import { useLanguage } from "@/context/LanguageContext";

export default function ProfileScreen() {
  const { t } = useLanguage();
  return <Placeholder title={t("profile")} />;
}