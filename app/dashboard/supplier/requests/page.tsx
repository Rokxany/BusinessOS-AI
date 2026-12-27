import { SupplierOrders } from "../../_components/procurement/supplier-orders";

export default function SupplierRequestsPage() {
  return (
    <SupplierOrders
      title="New Requests"
      subtitle="Accept or reject purchase orders sent by retailers."
      statuses={["requested"]}
      emptyText="No new requests right now."
    />
  );
}
