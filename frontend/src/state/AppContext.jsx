import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import { applyAdminChanges, getConfig } from "../api/client.js";

// const blankForm = { siteId: null, deviceId: null, port: null, comment: "" };
const blankForm = {
  siteId: null,
  deviceId: null,
  port: null,
  techGroup: null,
  techGroupOther: "",
  comment: "",
};
const initial = {
  submitted: false,
  submittedAt: null,
  ...blankForm,
};

function reducer(s, a) {
  switch (a.type) {
    case "pickSite":
      return { ...s, siteId: a.id, deviceId: null, port: null, comment: "" };
    case "pickDevice":
      return {
        ...s,
        deviceId: a.id,
        port: null,
        techGroup: null,
        techGroupOther: "",
        comment: "",
      };
    case "pickPort":
      return {
        ...s,
        port: a.n,
        techGroup: null,
        techGroupOther: "",
        comment: "",
      };
    case "pickTechGroup":
      return {
        ...s,
        techGroup: a.t,
        techGroupOther: a.t === "Other" ? s.techGroupOther : "",
      };
    case "setTechGroupOther":
      return { ...s, techGroupOther: a.v };
    case "setComment":
      return { ...s, comment: a.v.slice(0, 255) };
    case "resetForm":
      return { ...s, ...blankForm };
    case "submit":
      return s.siteId &&
        s.deviceId &&
        s.port &&
        s.techGroup !== null &&
        (s.techGroup !== "Other" || s.techGroupOther.trim())
        ? { ...s, submitted: true, submittedAt: a.at }
        : s;
    case "another":
      return { ...s, ...blankForm, submitted: false, submittedAt: null };
    default:
      return s;
  }
}

const AppContext = createContext(null);

const emptyConfig = { sites: [], ports: [], techGroups: [] };

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [config, setConfig] = useState(emptyConfig);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState("");

  const refreshConfig = useCallback(async () => {
    try {
      setConfig(await getConfig());
      setStatus("ready");
    } catch (e) {
      setLoadError(e.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  // Applies admin ops on the server and swaps in the returned config. Throws on
  // failure so the caller can show the message (doesn't trip the error screen).
  const applyChanges = useCallback(async (changes) => {
    setConfig(await applyAdminChanges(changes));
  }, []);

  const { sites, ports, techGroups } = config;
  const site = sites.find((x) => x.id === state.siteId) || null;
  const device = site
    ? site.devices.find((x) => x.id === state.deviceId) || null
    : null;
  const techGroup = device
    ? techGroups.find((x) => x === state.techGroup)
    : null;

  if (status !== "ready") {
    return (
      <div className="form-page" role="status">
        {status === "loading" ? (
          "Loading…"
        ) : (
          <>
            <p>Couldn’t load form options: {loadError}</p>
            <button
              onClick={() => {
                setStatus("loading");
                refreshConfig();
              }}
            >
              Retry
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        site,
        device,
        techGroup,
        sites,
        ports,
        techGroups,
        refreshConfig,
        applyChanges,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  return useContext(AppContext);
}
