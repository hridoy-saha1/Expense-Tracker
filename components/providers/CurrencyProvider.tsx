"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  type CurrencyCode,
} from "@/lib/currency";

type CurrencyContextValue = {
  currency: CurrencyCode;
  saveCurrency: (currency: CurrencyCode) => Promise<void>;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const preferenceRevision = useRef(0);

  useEffect(() => {
    const revisionAtRequest = preferenceRevision.current;
    fetch("/api/auth/me")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load your currency preference");
        }
        const data = await response.json();
        const preference = CURRENCIES.find((item) => item.code === data.user?.currency);
        if (preference && revisionAtRequest === preferenceRevision.current) {
          setCurrency(preference.code);
        }
      })
      .catch(() => {
        toast.error("Unable to load your currency preference. BDT is being used.");
      });
  }, []);

  const saveCurrency = useCallback(async (nextCurrency: CurrencyCode) => {
    preferenceRevision.current += 1;
    const response = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: nextCurrency }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Unable to save currency preference");
    }
    setCurrency(nextCurrency);
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, saveCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrencyPreference() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrencyPreference must be used inside CurrencyProvider");
  }
  return context;
}
