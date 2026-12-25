import { Navigate, useParams } from "react-router-dom";
import { catalogPath, type CatalogLanguage } from "@/lib/catalogLocale";

export default function LegacyLocalizedProductRedirect({ language }: { language: CatalogLanguage }) {
  const { slug = "" } = useParams();
  return <Navigate to={catalogPath(language, slug)} replace />;
}
