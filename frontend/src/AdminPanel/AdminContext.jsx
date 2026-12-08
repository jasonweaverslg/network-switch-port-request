/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useApp } from "../state/AppContext.jsx";
import { applyOps } from "./applyOps.js";

const AdminContext = createContext(null);

// Holds the queue of pending admin ops. The admin pages see the "effective"
// config (confirmed config + pending ops); the request form keeps the real one
// until the ops are confirmed.
export function AdminProvider({ children }) {
  const { sites, ports, techGroups, applyChanges } = useApp();
  const [ops, setOps] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState("");

  const effective = useMemo(() => {
    try {
      return applyOps({ sites, ports, techGroups }, ops);
    } catch {
      // The confirmed config changed under the queue; show it without the ops.
      return { sites, ports, techGroups };
    }
  }, [sites, ports, techGroups, ops]);

  // Validates against the effective config, then queues. Throws the message.
  const queue = useCallback(
    (op) => {
      applyOps(effective, [op]);
      setOps((o) => [...o, op]);
      setConfirmError("");
    },
    [effective],
  );

  const discard = useCallback(() => {
    setOps([]);
    setConfirmError("");
  }, []);

  const confirm = useCallback(async () => {
    setConfirming(true);
    setConfirmError("");
    try {
      await applyChanges(ops);
      setOps([]);
    } catch (e) {
      setConfirmError(e.message);
    } finally {
      setConfirming(false);
    }
  }, [applyChanges, ops]);

  const value = {
    ...effective,
    confirmed: { sites, ports, techGroups },
    ops,
    queue,
    discard,
    confirm,
    confirming,
    confirmError,
  };
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  return useContext(AdminContext);
}
