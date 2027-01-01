import { Navigate, useParams } from "react-router-dom";
import { catalogPath, type CatalogLanguage } from "@/lib/catalogLocale";

export default function LegacyLocalizedProductRedirect({ language }: { language: CatalogLanguage }) {
  const { slug = "" } = useParams();
  const legacySlugMap: Record<string, string> = { badami: "badami-pistachio", kernel: "pistachio-kernels", "iranian-pistachio-kernel": "iranian-pistachio-kernal" };
  return <Navigate to={catalogPath(language, legacySlugMap[slug] || slug)} replace />;
}
