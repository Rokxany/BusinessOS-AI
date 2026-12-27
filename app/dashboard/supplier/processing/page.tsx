import { SupplierOrders } from "../../_components/procurement/supplier-orders";

export default function SupplierProcessingPage() {
  return (
    <SupplierOrders
      title="Processing"
      subtitle="Pack these orders, then mark them dispatched."
      statuses={["processing"]}
      emptyText="Nothing is being processed."
    />
  );
}
