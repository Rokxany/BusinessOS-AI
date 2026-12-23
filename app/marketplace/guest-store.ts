"use client";

import { useMemo, useSyncExternalStore, type SetStateAction } from "react";
import { isDeliveryArea, type DeliveryArea } from "./location-data";

const LOCATION_KEY = "businessos.delivery-area";
const CART_KEY = "businessos.guest-cart";
const REMINDER_KEY = "businessos.guest-reminder-dismissed";
const CHANGE_EVENT = "businessos:guest-storage";
const memory = new Map<string, string>();

function readLocal(key: string) {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function writeLocal(key: string, value: string) {
  memory.set(key, value);
  let persisted = false;
  try {
    window.localStorage.setItem(key, value);
    persisted = true;
  } catch {
    // Keep the current shopping session usable if storage is restricted.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return persisted;
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

function readLocation(): DeliveryArea | null {
  const value = readLocal(LOCATION_KEY);
  return isDeliveryArea(value) ? value : null;
}

export function useDeliveryArea() {
  const area = useSyncExternalStore<DeliveryArea | null | undefined>(subscribe, readLocation, () => undefined);

  function selectArea(value: string) {
    if (!isDeliveryArea(value) || value === readLocation()) return;
    if (writeLocal(LOCATION_KEY, value)) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      window.scrollTo(0, 0);
      window.location.reload();
    }
  }

  return { area, selectArea };
}

function subscribeToUrl(listener: () => void) {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
}

function readBranchQuery() {
  return new URLSearchParams(window.location.search).get("branch");
}

export function useRequestedBranch() {
  return useSyncExternalStore(subscribeToUrl, readBranchQuery, () => null);
}

type GuestCart = Record<string, number>;

function parseCart(value: string): GuestCart {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([, quantity]) => typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0),
    );
  } catch {
    return {};
  }
}

function readCart() {
  return readLocal(CART_KEY) ?? "{}";
}

export function useGuestCart() {
  const raw = useSyncExternalStore(subscribe, readCart, () => "{}");
  const cart = useMemo(() => parseCart(raw), [raw]);

  function setCart(action: SetStateAction<GuestCart>) {
    const next = typeof action === "function" ? action(parseCart(readCart())) : action;
    writeLocal(CART_KEY, JSON.stringify(next));
  }

  return [cart, setCart] as const;
}

function readReminderDismissed() {
  try {
    return window.sessionStorage.getItem(REMINDER_KEY) === "true" || memory.has(REMINDER_KEY);
  } catch {
    return memory.has(REMINDER_KEY);
  }
}

export function useGuestReminder() {
  const dismissed = useSyncExternalStore(subscribe, readReminderDismissed, () => true);
  function dismiss() {
    memory.set(REMINDER_KEY, "true");
    try {
      window.sessionStorage.setItem(REMINDER_KEY, "true");
    } catch {
      // The dismissal still applies in the current page session.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  return { dismissed, dismiss };
}
