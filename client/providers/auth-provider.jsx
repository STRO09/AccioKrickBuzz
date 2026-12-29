"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { authClientApi } from "@/api/client/authClientApi";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "@/constants/auth";
import { AuthModal } from "@/components/auth/AuthModal";

const AuthContext = createContext(null);

function getTokenExpiryMs(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const [, payloadB64] = token.split(".");
    if (!payloadB64) return null;
    const base64 = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));
    return typeof json.exp === "number" ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

const authListeners = new Set();
let cachedRawUser = null;
let cachedParsedUser = null;

function subscribeAuthStore(listener) {
  authListeners.add(listener);
  const onStorage = (e) => {
    if (
      e.key === AUTH_STORAGE_KEYS.user ||
      e.key === AUTH_STORAGE_KEYS.accessToken ||
      e.key === null
    ) {
      listener();
    }
  };
  const onExpired = () => {
    cachedRawUser = null;
    cachedParsedUser = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUTH_EVENTS.unauthorized, onExpired);
  return () => {
    authListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUTH_EVENTS.unauthorized, onExpired);
  };
}

function notifyAuthStore() {
  authListeners.forEach((listener) => listener());
}

function getClientUserSnapshot() {
  try {
    const token = window.localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
    const expMs = getTokenExpiryMs(token);
    if (expMs !== null && expMs <= Date.now()) {
      return null;
    }

    const raw = window.localStorage.getItem(AUTH_STORAGE_KEYS.user);
    if (raw !== cachedRawUser) {
      cachedRawUser = raw;
      cachedParsedUser = raw ? JSON.parse(raw) : null;
    }
    return cachedParsedUser;
  } catch {
    return null;
  }
}

function getServerUserSnapshot() {
  return null;
}

function subscribeHydration() {
  return () => {};
}

export function AuthProvider({ children }) {
  const user = useSyncExternalStore(
    subscribeAuthStore,
    getClientUserSnapshot,
    getServerUserSnapshot,
  );
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );

  const [modalState, setModalState] = useState({
    open: false,
    mode: "login",
    reason: "",
    matchContext: null,
    nonce: 0,
  });
  const router = useRouter();

  const pendingActionRef = useRef(null);

  const persistSession = useCallback((nextUser, accessToken) => {
    try {
      if (nextUser) {
        const serialized = JSON.stringify(nextUser);
        window.localStorage.setItem(AUTH_STORAGE_KEYS.user, serialized);
        cachedRawUser = serialized;
        cachedParsedUser = nextUser;
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEYS.user);
        cachedRawUser = null;
        cachedParsedUser = null;
      }
      if (accessToken) {
        window.localStorage.setItem(AUTH_STORAGE_KEYS.accessToken, accessToken);
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
      }
    } catch {
      // Ignore storage errors
    }
    notifyAuthStore();
  }, []);

  const completeAuth = useCallback(
    (nextUser, accessToken) => {
      persistSession(nextUser, accessToken);
      const callback = pendingActionRef.current;
      pendingActionRef.current = null;
      setModalState((prev) => ({ ...prev, open: false }));
      if (typeof callback === "function") {
        setTimeout(() => callback(nextUser), 0);
      }
    },
    [persistSession],
  );

  const login = useCallback(
    async ({ email, password }) => {
      const res = await authClientApi.login({ email, password });
      if (res.error) {
        return { user: null, error: res.error, status: res.status };
      }
      const payload = res.data?.data ?? res.data;
      const loggedInUser = payload?.user ?? payload;
      const token = payload?.token ?? payload?.accessToken ?? null;
      if (!loggedInUser) {
        return {
          user: null,
          error: "Unexpected login response.",
          status: res.status,
        };
      }

      const isAdmin = loggedInUser.role === "admin";
      if (isAdmin) pendingActionRef.current = null; // skip the fan action that opened the modal

      completeAuth(loggedInUser, token);
      if (isAdmin) router.push("/admin");

      return { user: loggedInUser, error: null, status: res.status };
    },
    [completeAuth, router],
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const res = await authClientApi.register({ name, email, password });
      if (res.error) {
        return { user: null, error: res.error, status: res.status };
      }
      return login({ email, password });
    },
    [login],
  );

  const loginDemoFan = useCallback(
    (displayName = "Cricket Fan") => {
      const previewUser = {
        id: "demo-fan",
        name: displayName.trim() || "Cricket Fan",
        email: "fan@krikbuzz.live",
        role: "fan",
        isLocalPreview: true,
      };
      completeAuth(previewUser, null);
    },
    [completeAuth],
  );

  // Stateless JWT logout: clear client-side session without calling /auth/logout.
  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  // Automatically clear stale local session when the JWT exp timestamp is reached.
  useEffect(() => {
    if (!hydrated) return;
    let token = null;
    try {
      token = window.localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
    } catch {
      return;
    }
    const expMs = getTokenExpiryMs(token);
    if (!expMs) return;
    if (expMs <= Date.now()) {
      persistSession(null, null);
      return;
    }
    if (!user) return;
    const delay = Math.max(0, expMs - Date.now());
    const timer = setTimeout(() => {
      persistSession(null, null);
    }, delay);
    return () => clearTimeout(timer);
  }, [hydrated, user, persistSession]);

  const openAuthModal = useCallback(
    ({
      mode = "login",
      reason = "",
      matchContext = null,
      onAuthenticated = null,
    } = {}) => {
      pendingActionRef.current = onAuthenticated;
      setModalState((prev) => ({
        open: true,
        mode,
        reason,
        matchContext,
        nonce: prev.nonce + 1,
      }));
    },
    [],
  );

  const closeAuthModal = useCallback(() => {
    pendingActionRef.current = null;
    setModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const requireAuth = useCallback(
    ({ reason, matchContext, onAuthenticated }) => {
      if (user) {
        onAuthenticated?.(user);
        return true;
      }
      openAuthModal({
        mode: "login",
        reason,
        matchContext,
        onAuthenticated,
      });
      return false;
    },
    [user, openAuthModal],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        hydrated,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginDemoFan,
        logout,
        openAuthModal,
        closeAuthModal,
        requireAuth,
      }}
    >
      {children}
      <AuthModal
        key={modalState.nonce}
        open={modalState.open}
        initialMode={modalState.mode}
        reason={modalState.reason}
        matchContext={modalState.matchContext}
        onClose={closeAuthModal}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
