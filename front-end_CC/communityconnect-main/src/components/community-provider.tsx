import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { initialState, stateSchema, type CommunityState } from "@/lib/community";
const KEY = "communityconnect-v1";
type Store = {
  state: CommunityState;
  ready: boolean;
  update: (fn: (state: CommunityState) => CommunityState) => void;
};
const Context = createContext<Store | null>(null);
export function CommunityProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const result = stateSchema.safeParse(JSON.parse(saved));
        if (result.success) setState(result.data);
      }
    } catch {
      /* Ignore invalid local data. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try {
          const result = stateSchema.safeParse(JSON.parse(e.newValue));
          if (result.success) setState(result.data);
        } catch {
          /* Ignore invalid local data. */
        }
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function update(fn: (value: CommunityState) => CommunityState) {
    const next = fn(state);
    localStorage.setItem(KEY, JSON.stringify(next));
    setState(next);
  }
  return <Context.Provider value={{ state, ready, update }}>{children}</Context.Provider>;
}
export function useCommunity() {
  const value = useContext(Context);
  if (!value) throw new Error("Community provider missing.");
  return { ...value, user: value.state.accounts.find((a) => a.id === value.state.session) };
}
export async function passwordHash(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const result = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" },
    key,
    256,
  );
  return Array.from(new Uint8Array(result))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
