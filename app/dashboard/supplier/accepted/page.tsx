import { SupplierOrders } from "../../_components/procurement/supplier-orders";

export default function SupplierAcceptedPage() {
  return (
    <SupplierOrders
      title="Accepted Orders"
      subtitle="Start processing the orders you have accepted."
      statuses={["accepted"]}
      emptyText="No accepted orders are waiting."
    />
  );
}
