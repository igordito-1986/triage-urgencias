import { useEffect, useState } from "react";
import DashboardUrgencias from "./components/monitor/DashboardUrgencias.jsx";
import PanelAdmin from "./components/admin/PanelAdmin.jsx";
import DashboardEstadisticas from "./components/admin/DashboardEstadisticas.jsx";
import BuscadorMovil from "./components/monitor/BuscadorMovil.jsx";

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash || "#/monitor");
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || "#/monitor");
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/admin")) return <PanelAdmin />;
  if (hash.startsWith("#/dashboard")) return <DashboardEstadisticas />;
  if (hash.startsWith("#/buscar")) return <BuscadorMovil />;
  return <DashboardUrgencias />;
}