import { SupplierOrders } from "../../_components/procurement/supplier-orders";

export default function SupplierHistoryPage() {
  return (
    <SupplierOrders
      title="Delivery History"
      subtitle="Delivered, received, rejected and cancelled orders."
      statuses={["delivered", "received", "rejected", "cancelled"]}
      emptyText="No finished orders yet."
    />
  );
}
