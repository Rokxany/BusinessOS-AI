import { SupplierOrders } from "../../_components/procurement/supplier-orders";

export default function SupplierDispatchesPage() {
  return (
    <SupplierOrders
      title="Dispatches"
      subtitle="Mark each shipment delivered once it reaches the retailer."
      statuses={["dispatched"]}
      emptyText="No shipments are on the road."
    />
  );
}
