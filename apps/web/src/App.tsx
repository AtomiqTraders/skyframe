import { useEffect } from "react";
import { SimViewport } from "./components/SimViewport";
import { ControllerViewport } from "./components/ControllerViewport";
import { useSessionStore } from "./store/sessionStore";
import { relayClient } from "./network/relayClient";

export default function App() {
  const role = useSessionStore((s) => s.role);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room");
    const urlRole = params.get("role");
    if (room) {
      const targetRole = urlRole === "controller" ? "controller" : "simulator";
      relayClient.connect(room, targetRole);
    }
    return () => {
      relayClient.disconnect();
    };
  }, []);

  return role === "controller" ? <ControllerViewport /> : <SimViewport />;
}
