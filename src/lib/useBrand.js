import { brand } from "../config/brand";
import { useStore } from "../state/store";

// Mescla brand.js com ajustes feitos dentro do app (Configurações).
export function useBrand() {
  const { state } = useStore();
  const s = state.settings || {};
  return {
    ...brand,
    appName: s.appName || brand.appName,
    userName: s.userName || brand.userName,
    logoUrl: s.logo || brand.logoUrl,
    splash: {
      name: s.splashName || s.appName || "VBANK",
      color: s.splashColor || s.primary || brand.colors.primary,
      logo: s.splashLogo || "",
    },
    colors: { ...brand.colors, primary: s.primary || brand.colors.primary },
  };
}
