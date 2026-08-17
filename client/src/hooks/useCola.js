import { useEffect, useRef, useState } from "react";
import { socket } from "../socket.js";

export function useCola() {
  const [snapshot, setSnapshot] = useState(null);
  const [conectado, setConectado] = useState(socket.connected);
  const [llamada, setLlamada] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const onConnect = () => setConectado(true);
    const onDisconnect = () => setConectado(false);
    const onCola = (s) => setSnapshot(s);
    const onLlamada = (payload) => {
      setLlamada({ ...payload, ts: Date.now() });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setLlamada(null), 60000);
    };

    socket.connect();
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("cola:actualizada", onCola);
    socket.on("paciente:llamado", onLlamada);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("cola:actualizada", onCola);
      socket.off("paciente:llamado", onLlamada);
    };
  }, []);

  return { snapshot, conectado, llamada };
}