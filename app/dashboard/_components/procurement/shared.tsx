"use client";

import { useEffect, type ReactNode } from "react";
import type { PurchaseOrderStatus } from "@/lib/types";
import { branches, items } from "@/lib/mock-data/procurement-data";
import type { ProcurementState } from "@/lib/mock-data/procurement-data";
import { SlideOver, StatusBadge, type BadgeTone } from "../module-ui";

const tones: Record<PurchaseOrderStatus, BadgeTone> = {
  draft: "gray",
  requested: "amber",
  accepted: "blue",
  rejected: "red",
  processing: "purple",
  dispatched: "blue",
  delivered: "green",
  received: "green",
  cancelled: "gray",
};

export const label = (status: string) => status.charAt(0).toUpperCase() + status.slice(1);

export function OrderBadge({ status }: { status: PurchaseOrderStatus }) {
  return <StatusBadge label={label(status)} tone={tones[status]} />;
}

export const code = (orderId: string) => orderId.toUpperCase();
// Karachi time (UTC+5) with a fixed format, so server and browser render the same text.
export const day = (iso?: string | null) =>
  !iso ? "—" : iso.length === 10 ? iso : new Date(Date.parse(iso) + 5 * 3_600_000).toISOString().slice(0, 10);
export const branchName = (id: string) => branches.find((b) => b.id === id)?.name ?? id;
export const itemById = (id: string) => items.find((i) => i.id === id);

export function orderLines(state: ProcurementState, orderId: string) {
  return state.lines.filter((l) => l.purchase_order_id === orderId);
}

export function orderTotals(state: ProcurementState, orderId: string) {
  return orderLines(state, orderId).reduce(
    (sum, l) => ({ units: sum.units + l.qty, value: sum.value + l.qty * l.unit_cost }),
    { units: 0, value: 0 },
  );
}

/** SlideOver that also closes on Escape. */
export function Drawer(props: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { open, onClose } = props;
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return <SlideOver {...props} />;
}
