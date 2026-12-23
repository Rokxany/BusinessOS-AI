export type DashboardRole =
  | "admin"
  | "owner"
  | "manager"
  | "operations"
  | "cashier"
  | "supplier"
  | "rider";

export type IconName =
  | "dashboard"
  | "store"
  | "branches"
  | "box"
  | "cart"
  | "orders"
  | "truck"
  | "supplier"
  | "wallet"
  | "reports"
  | "users"
  | "settings"
  | "shield"
  | "scan"
  | "receipt"
  | "route"
  | "clock"
  | "check"
  | "alert"
  | "search"
  | "bell"
  | "arrow"
  | "trend"
  | "calendar";

export type NavItem = { label: string; href: string; icon: IconName; badge?: string };
type Kpi = { label: string; value: string; change: string; icon: IconName; tone?: "warning" | "neutral" };
type Priority = { title: string; detail: string; value: string; tone: "purple" | "green" | "amber" | "red" };
type Action = { label: string; icon: IconName };
type TableRow = { primary: string; secondary: string; value: string; status: string; tone: "green" | "blue" | "amber" | "red" | "purple" | "gray" };

export type DashboardConfig = {
  slug: DashboardRole;
  role: string;
  product: string;
  scope: string;
  user: string;
  initials: string;
  greeting: string;
  title: string;
  description: string;
  cta: string;
  ctaIcon: IconName;
  nav: NavItem[];
  kpis: Kpi[];
  chartTitle: string;
  chartCaption: string;
  chartLabels: string[];
  chartValues: number[];
  chartTotal: string;
  priorityTitle: string;
  priorities: Priority[];
  tableTitle: string;
  tableHeaders: [string, string, string, string];
  rows: TableRow[];
  actions: Action[];
  noteTitle: string;
  noteText: string;
};

function commonSettings(role: DashboardRole): NavItem[] {
  return [
    { label: "Reports", href: `/dashboard/${role}/reports`, icon: "reports" },
    { label: "Settings", href: `/dashboard/${role}/settings`, icon: "settings" },
  ];
}

export const roleSlugs: DashboardRole[] = ["admin", "owner", "manager", "operations", "cashier", "supplier", "rider"];

export const dashboardConfigs: Record<DashboardRole, DashboardConfig> = {
  admin: {
    slug: "admin",
    role: "Super Admin",
    product: "Platform Control",
    scope: "All platform activity",
    user: "Areeba Khan",
    initials: "AK",
    greeting: "Platform overview",
    title: "BusinessOS network at a glance",
    description: "Review registrations, marketplace health and platform activity across every connected business.",
    cta: "Review registrations",
    ctaIcon: "shield",
    nav: [
      { label: "Dashboard", href: "/dashboard/admin", icon: "dashboard" },
      { label: "Registrations", href: "/dashboard/admin/registrations", icon: "shield", badge: "14" },
      { label: "Businesses", href: "/dashboard/admin/businesses", icon: "store" },
      { label: "Branches", href: "/dashboard/admin/branches", icon: "branches" },
      { label: "Users", href: "/dashboard/admin/users", icon: "users" },
      { label: "Categories", href: "/dashboard/admin/categories", icon: "box" },
      { label: "Marketplace", href: "/dashboard/admin/marketplace", icon: "cart" },
      { label: "Orders Monitor", href: "/dashboard/admin/orders-monitor", icon: "orders" },
      ...commonSettings("admin"),
    ],
    kpis: [
      { label: "Active businesses", value: "328", change: "+12 this month", icon: "store" },
      { label: "Platform users", value: "12,840", change: "+8.4%", icon: "users" },
      { label: "Marketplace GMV", value: "Rs. 8.4M", change: "+16.2%", icon: "trend" },
      { label: "Pending approvals", value: "14", change: "Needs review", icon: "shield", tone: "warning" },
      { label: "Platform uptime", value: "99.98%", change: "All systems healthy", icon: "check" },
    ],
    chartTitle: "Marketplace activity",
    chartCaption: "Orders processed across the platform",
    chartLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    chartValues: [44, 55, 49, 68, 62, 78, 91],
    chartTotal: "18,420 orders",
    priorityTitle: "Admin attention",
    priorities: [
      { title: "Business registrations", detail: "14 applications await verification", value: "Review", tone: "purple" },
      { title: "Flagged storefronts", detail: "3 listings need moderation", value: "3", tone: "red" },
      { title: "Support escalations", detail: "Average response time 18 min", value: "7", tone: "amber" },
    ],
    tableTitle: "Recent business registrations",
    tableHeaders: ["Business", "Owner", "Submitted", "Status"],
    rows: [
      { primary: "Nova Home Store", secondary: "Sara Ahmed", value: "Today, 10:42", status: "In review", tone: "blue" },
      { primary: "Green Basket", secondary: "Ali Raza", value: "Today, 09:18", status: "Documents due", tone: "amber" },
      { primary: "Metro Tech", secondary: "Hamza Iqbal", value: "Yesterday", status: "Approved", tone: "green" },
      { primary: "Urban Sports", secondary: "Maha Khan", value: "Yesterday", status: "In review", tone: "blue" },
    ],
    actions: [
      { label: "Approve business", icon: "shield" }, { label: "Add category", icon: "box" },
      { label: "Manage users", icon: "users" }, { label: "View reports", icon: "reports" },
      { label: "Moderate stores", icon: "store" }, { label: "Platform settings", icon: "settings" },
    ],
    noteTitle: "Platform health",
    noteText: "Authentication, orders and inventory services are operating normally.",
  },
  owner: {
    slug: "owner",
    role: "Business Owner",
    product: "Retail Management",
    scope: "All branches",
    user: "Ahmed Raza",
    initials: "AR",
    greeting: "Good morning, Ahmed",
    title: "Your retail business is growing",
    description: "Track sales, inventory, expenses and branch performance from one workspace.",
    cta: "New sale",
    ctaIcon: "cart",
    nav: [
      { label: "Dashboard", href: "/dashboard/owner", icon: "dashboard" },
      { label: "Multi-Branch", href: "/dashboard/owner/branches", icon: "branches" },
      { label: "POS & Sales", href: "/dashboard/owner/pos", icon: "cart" },
      { label: "Inventory", href: "/dashboard/owner/inventory", icon: "box" },
      { label: "Products", href: "/dashboard/owner/products", icon: "orders" },
      { label: "Online Orders", href: "/dashboard/owner/orders", icon: "orders", badge: "24" },
      { label: "Suppliers", href: "/dashboard/owner/suppliers", icon: "supplier" },
      { label: "Purchase & Receiving", href: "/dashboard/owner/purchases", icon: "truck" },
      { label: "Expenses", href: "/dashboard/owner/expenses", icon: "wallet" },
      { label: "Staff & Roles", href: "/dashboard/owner/staff", icon: "users" },
      ...commonSettings("owner"),
    ],
    kpis: [
      { label: "Total sales", value: "Rs. 3.24M", change: "+18.4%", icon: "cart" },
      { label: "Total orders", value: "4,560", change: "+16.1%", icon: "orders" },
      { label: "Active branches", value: "3", change: "All online", icon: "store" },
      { label: "Products", value: "12,480", change: "+842 this month", icon: "box" },
      { label: "Net profit", value: "Rs. 648K", change: "+20.3%", icon: "trend" },
    ],
    chartTitle: "Sales performance",
    chartCaption: "Combined revenue from POS and marketplace",
    chartLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    chartValues: [31, 48, 63, 46, 72, 65, 89],
    chartTotal: "Rs. 3,248,900",
    priorityTitle: "Business pulse",
    priorities: [
      { title: "Low stock products", detail: "18 items across 3 branches", value: "18", tone: "red" },
      { title: "Online orders", detail: "9 orders ready for dispatch", value: "24", tone: "purple" },
      { title: "Purchase requests", detail: "4 awaiting your approval", value: "4", tone: "amber" },
    ],
    tableTitle: "Recent orders",
    tableHeaders: ["Order", "Customer", "Amount", "Status"],
    rows: [
      { primary: "#ORD-7845", secondary: "Ali Khan", value: "Rs. 3,250", status: "Completed", tone: "green" },
      { primary: "#ORD-7844", secondary: "Sara Ali", value: "Rs. 2,850", status: "Processing", tone: "blue" },
      { primary: "#ORD-7843", secondary: "Omar Hussain", value: "Rs. 4,890", status: "Out for delivery", tone: "purple" },
      { primary: "#ORD-7842", secondary: "Ayesha Malik", value: "Rs. 1,950", status: "Completed", tone: "green" },
    ],
    actions: [
      { label: "New POS sale", icon: "cart" }, { label: "Add product", icon: "box" },
      { label: "Create purchase", icon: "receipt" }, { label: "Record expense", icon: "wallet" },
      { label: "Manage staff", icon: "users" }, { label: "View reports", icon: "reports" },
    ],
    noteTitle: "AI business insight",
    noteText: "Weekend grocery sales are trending 14% above your four-week average.",
  },
  manager: {
    slug: "manager",
    role: "Branch Manager",
    product: "Branch Operations",
    scope: "DHA Branch",
    user: "Sana Malik",
    initials: "SM",
    greeting: "DHA Branch · Today",
    title: "Keep today’s branch on track",
    description: "Monitor sales, staff, stock and fulfillment for your assigned location.",
    cta: "Create purchase request",
    ctaIcon: "receipt",
    nav: [
      { label: "Branch Dashboard", href: "/dashboard/manager", icon: "dashboard" },
      { label: "Products", href: "/dashboard/manager/products", icon: "box" },
      { label: "Inventory", href: "/dashboard/manager/inventory", icon: "branches", badge: "12" },
      { label: "Stock Transfers", href: "/dashboard/manager/transfers", icon: "truck" },
      { label: "POS Transactions", href: "/dashboard/manager/pos", icon: "receipt" },
      { label: "Online Orders", href: "/dashboard/manager/orders", icon: "orders", badge: "9" },
      { label: "Purchase Requests", href: "/dashboard/manager/purchases", icon: "supplier" },
      { label: "Goods Receiving", href: "/dashboard/manager/receiving", icon: "box" },
      { label: "Branch Staff", href: "/dashboard/manager/staff", icon: "users" },
      { label: "Cashier Shifts", href: "/dashboard/manager/shifts", icon: "clock" },
      ...commonSettings("manager"),
    ],
    kpis: [
      { label: "Today’s sales", value: "Rs. 428K", change: "+12.6%", icon: "cart" },
      { label: "Orders today", value: "186", change: "9 processing", icon: "orders" },
      { label: "Staff on shift", value: "14 / 16", change: "2 arriving soon", icon: "users" },
      { label: "Low stock", value: "12", change: "4 critical", icon: "alert", tone: "warning" },
      { label: "Cash variance", value: "Rs. 0", change: "Registers balanced", icon: "check" },
    ],
    chartTitle: "Hourly branch sales",
    chartCaption: "Sales processed by all active registers",
    chartLabels: ["9 AM", "11 AM", "1 PM", "3 PM", "5 PM", "7 PM", "9 PM"],
    chartValues: [24, 39, 66, 48, 72, 88, 61],
    chartTotal: "Rs. 428,600",
    priorityTitle: "Needs attention",
    priorities: [
      { title: "Stock exceptions", detail: "4 critical products below minimum", value: "Resolve", tone: "red" },
      { title: "Receiving due", detail: "PO-1084 expected by 2:30 PM", value: "1", tone: "amber" },
      { title: "Pickup orders", detail: "3 customer pickups are ready", value: "3", tone: "green" },
    ],
    tableTitle: "Branch activity",
    tableHeaders: ["Reference", "Activity", "Value", "Status"],
    rows: [
      { primary: "Register 01", secondary: "Shift opened by Bilal", value: "Rs. 92,450", status: "Active", tone: "green" },
      { primary: "#ORD-4821", secondary: "Marketplace order", value: "6 items", status: "Packing", tone: "blue" },
      { primary: "PO-1084", secondary: "Ahmed Distributors", value: "42 units", status: "In transit", tone: "purple" },
      { primary: "TR-093", secondary: "Transfer from Clifton", value: "18 units", status: "Received", tone: "green" },
    ],
    actions: [
      { label: "Stock adjustment", icon: "box" }, { label: "Purchase request", icon: "receipt" },
      { label: "Receive goods", icon: "truck" }, { label: "Assign delivery", icon: "route" },
      { label: "Manage shift", icon: "clock" }, { label: "Branch report", icon: "reports" },
    ],
    noteTitle: "Branch target",
    noteText: "You are at 76% of today’s Rs. 565K sales target with four hours remaining.",
  },
  operations: {
    slug: "operations",
    role: "Operations Staff",
    product: "Fulfillment Desk",
    scope: "DHA Branch",
    user: "Usman Shah",
    initials: "US",
    greeting: "Operations queue",
    title: "Move every order forward",
    description: "Prioritize receiving, picking, packing and dispatch without exposing private financial data.",
    cta: "Scan an order",
    ctaIcon: "scan",
    nav: [
      { label: "Operations Dashboard", href: "/dashboard/operations", icon: "dashboard" },
      { label: "Product Lookup", href: "/dashboard/operations/products", icon: "search" },
      { label: "Inventory", href: "/dashboard/operations/inventory", icon: "box", badge: "12" },
      { label: "Stock Receiving", href: "/dashboard/operations/receiving", icon: "truck" },
      { label: "Stock Movements", href: "/dashboard/operations/movements", icon: "branches" },
      { label: "Online Orders", href: "/dashboard/operations/orders", icon: "orders", badge: "18" },
      { label: "Delivery Management", href: "/dashboard/operations/deliveries", icon: "route" },
      { label: "Pickup Orders", href: "/dashboard/operations/pickups", icon: "store" },
      { label: "Purchase Requests", href: "/dashboard/operations/purchases", icon: "supplier" },
      { label: "Notifications", href: "/dashboard/operations/notifications", icon: "bell" },
      { label: "Operational Reports", href: "/dashboard/operations/reports", icon: "reports" },
    ],
    kpis: [
      { label: "Orders to process", value: "18", change: "5 high priority", icon: "orders", tone: "warning" },
      { label: "Ready to dispatch", value: "9", change: "Next pickup 12:30", icon: "truck" },
      { label: "Receiving today", value: "3", change: "1 arriving soon", icon: "box" },
      { label: "Pickup ready", value: "6", change: "2 customers notified", icon: "store" },
      { label: "Tasks completed", value: "42", change: "87% on time", icon: "check" },
    ],
    chartTitle: "Fulfillment throughput",
    chartCaption: "Orders completed during each work block",
    chartLabels: ["8 AM", "10 AM", "12 PM", "2 PM", "4 PM", "6 PM", "8 PM"],
    chartValues: [22, 41, 64, 52, 74, 83, 68],
    chartTotal: "42 completed",
    priorityTitle: "Next tasks",
    priorities: [
      { title: "Pack priority order", detail: "#ORD-4828 · promised by 12:15 PM", value: "Now", tone: "red" },
      { title: "Receive PO-1084", detail: "Ahmed Distributors · 42 units", value: "12:30", tone: "amber" },
      { title: "Handover dispatch", detail: "9 packages assigned to rider", value: "9", tone: "purple" },
    ],
    tableTitle: "Live order queue",
    tableHeaders: ["Order", "Fulfillment", "Items", "Status"],
    rows: [
      { primary: "#ORD-4828", secondary: "Home delivery", value: "4 items", status: "Priority", tone: "red" },
      { primary: "#ORD-4827", secondary: "Store pickup", value: "2 items", status: "Ready", tone: "green" },
      { primary: "#ORD-4826", secondary: "Home delivery", value: "7 items", status: "Packing", tone: "blue" },
      { primary: "#ORD-4825", secondary: "Store pickup", value: "3 items", status: "Picking", tone: "amber" },
    ],
    actions: [
      { label: "Scan order", icon: "scan" }, { label: "Receive stock", icon: "box" },
      { label: "Print pick list", icon: "receipt" }, { label: "Assign rider", icon: "route" },
      { label: "Product lookup", icon: "search" }, { label: "Report issue", icon: "alert" },
    ],
    noteTitle: "Fulfillment reminder",
    noteText: "Two cold-chain orders must be handed to a rider within the next 25 minutes.",
  },
  cashier: {
    slug: "cashier",
    role: "Cashier",
    product: "Retail POS",
    scope: "DHA Branch · Register 01",
    user: "Bilal Ahmed",
    initials: "BA",
    greeting: "Register 01 · Shift active",
    title: "Ready for the next customer",
    description: "Fast billing, payments and shift controls for your assigned register.",
    cta: "Open POS billing",
    ctaIcon: "scan",
    nav: [
      { label: "Cashier Home", href: "/dashboard/cashier", icon: "dashboard" },
      { label: "POS Billing", href: "/dashboard/cashier/pos", icon: "cart" },
      { label: "Sales History", href: "/dashboard/cashier/sales", icon: "receipt" },
      { label: "Hold Bills", href: "/dashboard/cashier/held-bills", icon: "clock", badge: "2" },
      { label: "Returns & Exchange", href: "/dashboard/cashier/returns", icon: "branches" },
      { label: "Shift Summary", href: "/dashboard/cashier/shift", icon: "reports" },
      { label: "My Profile", href: "/dashboard/cashier/profile", icon: "users" },
      { label: "Register Settings", href: "/dashboard/cashier/settings", icon: "settings" },
    ],
    kpis: [
      { label: "Shift sales", value: "Rs. 92,450", change: "+11% vs last shift", icon: "cart" },
      { label: "Transactions", value: "64", change: "3 this hour", icon: "receipt" },
      { label: "Average basket", value: "Rs. 1,444", change: "+Rs. 120", icon: "trend" },
      { label: "Cash drawer", value: "Rs. 38,200", change: "Expected balance", icon: "wallet" },
      { label: "Held bills", value: "2", change: "Rs. 4,850 total", icon: "clock", tone: "neutral" },
    ],
    chartTitle: "Shift sales activity",
    chartCaption: "Transactions processed at Register 01",
    chartLabels: ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM"],
    chartValues: [32, 46, 39, 72, 58, 84, 65],
    chartTotal: "Rs. 92,450",
    priorityTitle: "Register status",
    priorities: [
      { title: "Register online", detail: "Scanner and receipt printer connected", value: "Ready", tone: "green" },
      { title: "Held bills", detail: "2 customers may return", value: "2", tone: "amber" },
      { title: "Shift closes", detail: "Cash count required before closing", value: "6:00 PM", tone: "purple" },
    ],
    tableTitle: "Recent transactions",
    tableHeaders: ["Receipt", "Payment", "Amount", "Status"],
    rows: [
      { primary: "#RC-10984", secondary: "Card · 4 items", value: "Rs. 3,790", status: "Paid", tone: "green" },
      { primary: "#RC-10983", secondary: "Cash · 2 items", value: "Rs. 1,240", status: "Paid", tone: "green" },
      { primary: "#RC-10982", secondary: "Cash · 6 items", value: "Rs. 5,680", status: "Returned", tone: "red" },
      { primary: "#RC-10981", secondary: "Card · 3 items", value: "Rs. 2,950", status: "Paid", tone: "green" },
    ],
    actions: [
      { label: "New bill", icon: "cart" }, { label: "Scan product", icon: "scan" },
      { label: "Resume held bill", icon: "clock" }, { label: "Return item", icon: "branches" },
      { label: "Print receipt", icon: "receipt" }, { label: "Close shift", icon: "check" },
    ],
    noteTitle: "Keyboard shortcuts",
    noteText: "F2 new bill · F4 product lookup · F8 payment · F9 print receipt.",
  },
  supplier: {
    slug: "supplier",
    role: "Supplier",
    product: "Supply Partner Portal",
    scope: "Pak Distribution Co.",
    user: "Farhan Siddiqui",
    initials: "FS",
    greeting: "Supply partner workspace",
    title: "Fulfill every request on time",
    description: "Review assigned purchase requests and keep retailers updated from acceptance through delivery.",
    cta: "View new requests",
    ctaIcon: "supplier",
    nav: [
      { label: "Supplier Dashboard", href: "/dashboard/supplier", icon: "dashboard" },
      { label: "New Requests", href: "/dashboard/supplier/requests", icon: "orders", badge: "6" },
      { label: "Accepted Orders", href: "/dashboard/supplier/accepted", icon: "check" },
      { label: "Processing", href: "/dashboard/supplier/processing", icon: "box" },
      { label: "Dispatches", href: "/dashboard/supplier/dispatches", icon: "truck" },
      { label: "Delivery History", href: "/dashboard/supplier/history", icon: "clock" },
      { label: "Retail Partners", href: "/dashboard/supplier/partners", icon: "store" },
      { label: "Notifications", href: "/dashboard/supplier/notifications", icon: "bell" },
      { label: "Company Profile", href: "/dashboard/supplier/profile", icon: "supplier" },
      { label: "Settings", href: "/dashboard/supplier/settings", icon: "settings" },
    ],
    kpis: [
      { label: "New requests", value: "6", change: "2 due today", icon: "orders", tone: "warning" },
      { label: "In processing", value: "14", change: "186 total units", icon: "box" },
      { label: "Ready to dispatch", value: "4", change: "Pickup at 3:00 PM", icon: "truck" },
      { label: "Delivered this month", value: "128", change: "+22%", icon: "check" },
      { label: "On-time rate", value: "96.4%", change: "+1.8%", icon: "trend" },
    ],
    chartTitle: "Order fulfillment",
    chartCaption: "Purchase orders completed over the last seven days",
    chartLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    chartValues: [48, 61, 54, 76, 68, 88, 72],
    chartTotal: "128 delivered",
    priorityTitle: "Supply schedule",
    priorities: [
      { title: "Response required", detail: "PO-1092 from Metro Retail", value: "2h left", tone: "red" },
      { title: "Dispatch pickup", detail: "4 orders · Gate 2", value: "3:00 PM", tone: "purple" },
      { title: "Delivery confirmation", detail: "PO-1081 marked delivered", value: "Confirm", tone: "green" },
    ],
    tableTitle: "Assigned purchase requests",
    tableHeaders: ["Purchase order", "Retailer", "Units", "Status"],
    rows: [
      { primary: "PO-1092", secondary: "Metro Retail · DHA", value: "38 units", status: "New request", tone: "amber" },
      { primary: "PO-1091", secondary: "Green Basket · Clifton", value: "64 units", status: "Processing", tone: "blue" },
      { primary: "PO-1089", secondary: "Ahmed Electronics", value: "12 units", status: "Ready", tone: "purple" },
      { primary: "PO-1087", secondary: "Al-Fatah Appliances", value: "26 units", status: "Dispatched", tone: "green" },
    ],
    actions: [
      { label: "Review requests", icon: "orders" }, { label: "Start processing", icon: "box" },
      { label: "Mark dispatched", icon: "truck" }, { label: "Delivery history", icon: "clock" },
      { label: "Retail partners", icon: "store" }, { label: "Update profile", icon: "supplier" },
    ],
    noteTitle: "Access boundary",
    noteText: "This portal shows assigned supply requests only; retailer financial records remain private.",
  },
  rider: {
    slug: "rider",
    role: "Delivery Rider",
    product: "Delivery Workspace",
    scope: "Karachi · Route KHI-07",
    user: "Hamza Noor",
    initials: "HN",
    greeting: "Monday delivery route",
    title: "Deliver safely and on time",
    description: "See assigned stops, update delivery status and keep cash-on-delivery collections organized.",
    cta: "Start route",
    ctaIcon: "route",
    nav: [
      { label: "Rider Dashboard", href: "/dashboard/rider", icon: "dashboard" },
      { label: "My Deliveries", href: "/dashboard/rider/deliveries", icon: "orders", badge: "8" },
      { label: "Active Route", href: "/dashboard/rider/route", icon: "route" },
      { label: "Completed", href: "/dashboard/rider/completed", icon: "check" },
      { label: "COD Summary", href: "/dashboard/rider/cod", icon: "wallet" },
      { label: "Delivery History", href: "/dashboard/rider/history", icon: "clock" },
      { label: "Notifications", href: "/dashboard/rider/notifications", icon: "bell" },
      { label: "My Profile", href: "/dashboard/rider/profile", icon: "users" },
      { label: "Help & Support", href: "/dashboard/rider/support", icon: "settings" },
    ],
    kpis: [
      { label: "Assigned today", value: "8", change: "6 stops remaining", icon: "orders" },
      { label: "Completed", value: "2", change: "25% of route", icon: "check" },
      { label: "In transit", value: "1", change: "ETA 18 min", icon: "truck" },
      { label: "COD to collect", value: "Rs. 12,640", change: "5 cash orders", icon: "wallet" },
      { label: "Rider rating", value: "4.9", change: "182 deliveries", icon: "trend" },
    ],
    chartTitle: "Weekly delivery performance",
    chartCaption: "Completed deliveries and on-time consistency",
    chartLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    chartValues: [72, 81, 66, 88, 91, 78, 84],
    chartTotal: "96% on time",
    priorityTitle: "Current route",
    priorities: [
      { title: "Next stop", detail: "Ayesha Malik · Phase 5, DHA", value: "18 min", tone: "purple" },
      { title: "Cash collection", detail: "Collect Rs. 2,850 on delivery", value: "COD", tone: "amber" },
      { title: "Cold item", detail: "Keep package upright and shaded", value: "Care", tone: "red" },
    ],
    tableTitle: "Today’s delivery queue",
    tableHeaders: ["Order", "Customer", "Collection", "Status"],
    rows: [
      { primary: "#ORD-7844", secondary: "Ayesha Malik · DHA", value: "Rs. 2,850", status: "Next stop", tone: "purple" },
      { primary: "#ORD-7841", secondary: "Usman Tariq · Clifton", value: "Prepaid", status: "Assigned", tone: "blue" },
      { primary: "#ORD-7839", secondary: "Maha Ali · DHA", value: "Rs. 1,950", status: "Assigned", tone: "blue" },
      { primary: "#ORD-7838", secondary: "Saad Khan · Gulshan", value: "Prepaid", status: "Delivered", tone: "green" },
    ],
    actions: [
      { label: "Open route", icon: "route" }, { label: "Mark arrived", icon: "store" },
      { label: "Call customer", icon: "users" }, { label: "Confirm delivery", icon: "check" },
      { label: "Report issue", icon: "alert" }, { label: "COD summary", icon: "wallet" },
    ],
    noteTitle: "Safety first",
    noteText: "Only update delivery status when safely parked. Contact dispatch for route changes.",
  },
};

export function isDashboardRole(value: string): value is DashboardRole {
  return roleSlugs.includes(value as DashboardRole);
}
