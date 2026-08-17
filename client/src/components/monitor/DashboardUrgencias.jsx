import { useCola } from "../../hooks/useCola.js";
import HeaderMonitor from "./HeaderMonitor.jsx";
import CuadroLlamado from "./CuadroLlamado.jsx";
import PanelEnAtencion from "./PanelEnAtencion.jsx";
import TablaEspera from "./TablaEspera.jsx";
import Marquesina from "./Marquesina.jsx";

export default function DashboardUrgencias() {
  const { snapshot, conectado, llamada } = useCola();

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <HeaderMonitor snapshot={snapshot} conectado={conectado} />
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,3fr)]">
        <CuadroLlamado llamada={llamada} />
        <PanelEnAtencion
          enAtencion={snapshot?.enAtencion ?? []}
          porBox={snapshot?.estadisticas?.enAtencionPorBox ?? {}}
          hospitalizados={snapshot?.estadisticas?.hospitalizados ?? 0}
        />
        <TablaEspera cola={snapshot?.cola ?? []} llamadaId={llamada?.id ?? null} />
      </main>
      <Marquesina anuncios={snapshot?.anuncios ?? []} />
    </div>
  );
}