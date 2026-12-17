import { createContext, useState, useEffect } from "react";
import { getToken, refreshAuthToken } from "../services/authService";

export const SwiftAPIContext = createContext();

export const SwiftAPIProvider = ({ children }) => {
  const [authToken, setAuthToken] = useState(() => getToken());
  const [authLoading, setAuthLoading] = useState(true);

  // Hydrate in-memory access token on app load via HttpOnly refresh cookie
  useEffect(() => {
    let mounted = true;
    const initAuth = async () => {
      try {
        const token = await refreshAuthToken();
        if (mounted) {
          setAuthToken(token);
          if (!token) {
            localStorage.removeItem("userId");
            localStorage.removeItem("currentUserId");
            localStorage.removeItem("username");
            localStorage.removeItem("email");
            localStorage.removeItem("createdAt");
          }
        }
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    const handleAuthChange = () => {
      setAuthToken(getToken());
    };

    window.addEventListener("authChange", handleAuthChange);
    initAuth();

    return () => {
      mounted = false;
      window.removeEventListener("authChange", handleAuthChange);
    };
  }, []);
  // Load initial state from sessionStorage safely
  const getInitialState = () => {
    try {
      return JSON.parse(sessionStorage.getItem("swiftApiState")) || {};
    } catch {
      return {};
    }
  };
  const saved = getInitialState();

  // Core API request state
  const [method, setMethod] = useState(saved.method || "GET");
  const [url, setUrl] = useState(saved.url || "");
  const [headersObj, setHeadersObj] = useState(saved.headersObj || [{ key: "", value: "" }]);
  const [paramsObj, setParamsObj] = useState(saved.paramsObj || [{ key: "", value: "", description: "" }]);
  const [rawBody, setRawBody] = useState(saved.rawBody || "");
  const [activeTab, setActiveTab] = useState(saved.activeTab || "Params");

  // Authorization state
  const [auth, setAuth] = useState(saved.auth || {
    type: "none",
    token: "",
    username: "",
    password: "",
  });

  // Response + Bot state
  const [response, setResponse] = useState(saved.response || "");
  const [status, setStatus] = useState(saved.status || null);
  const [messages, setMessages] = useState(saved.messages || [
    { from: "bot", text: "Hi 👋 I’m your J.A.R.V.I.S. API assistant! You can ask me questions about API testing, HTTP protocols, headers, status codes, or request structures. ⚠️ Please note that I only answer questions related to API testing and development." }
  ]);

  // Persist to sessionStorage whenever state changes
  useEffect(() => {
    const stateToSave = {
      method, url, headersObj, paramsObj, rawBody, activeTab,
      auth,
      response, status, messages
    };
    sessionStorage.setItem("swiftApiState", JSON.stringify(stateToSave));
  }, [method, url, headersObj, paramsObj, rawBody, activeTab, auth, response, status, messages]);

  // Reset Context for logout or new login
  const resetContext = () => {
    setMethod("GET");
    setUrl("");
    setHeadersObj([{ key: "", value: "" }]);
    setParamsObj([{ key: "", value: "", description: "" }]);
    setRawBody("");
    setActiveTab("Params");
    setAuth({
      type: "none",
      token: "",
      username: "",
      password: "",
    });
    setResponse("");
    setStatus(null);
    setMessages([
      { from: "bot", text: "Hi 👋 I’m your J.A.R.V.I.S. API assistant! You can ask me questions about API testing, HTTP protocols, headers, status codes, or request structures. ⚠️ Please note that I only answer questions related to API testing and development." }
    ]);
  };

  return (
    <SwiftAPIContext.Provider
      value={{
        authToken,
        authLoading,
        method, setMethod,
        url, setUrl,
        headersObj, setHeadersObj,
        paramsObj, setParamsObj,
        rawBody, setRawBody,
        activeTab, setActiveTab,
        auth, setAuth,
        response, setResponse,
        status, setStatus,
        messages, setMessages,
        resetContext
      }}
    >
      {children}
    </SwiftAPIContext.Provider>
  );
};
