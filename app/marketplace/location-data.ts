export const DELIVERY_AREAS = [
  "DHA, Karachi",
  "Clifton, Karachi",
  "Gulshan-e-Iqbal, Karachi",
  "PECHS, Karachi",
  "Bahadurabad, Karachi",
  "Saddar, Karachi",
] as const;

export type DeliveryArea = (typeof DELIVERY_AREAS)[number];

export function isDeliveryArea(value: string | null): value is DeliveryArea {
  return value !== null && DELIVERY_AREAS.some((area) => area === value);
}
