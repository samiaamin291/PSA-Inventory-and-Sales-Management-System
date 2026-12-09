
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "./api";
import AuthPage from "./components/AuthPage";

import {
  LayoutDashboard,
  Warehouse,
  ShoppingCart,
  Truck,
  Boxes,
  Wallet,
  Users,
  MapPin,
  FileBarChart,
  Settings,
  CircleHelp,
  Search,
  Bell,
  CalendarDays,
  Sun,
  Moon,
  Package,
  Menu,
  UserRound,
  Contact,
  AlertTriangle,
  ArrowRight,
  MoreHorizontal,
  LogOut,
  Sparkles,
} from "lucide-react";

import "./App.css";

import ModulePage from "./pages/ModulePage";
import HelpCenter from "./pages/HelpCenter";

import WarehouseManager from "./components/WarehouseManager";
import OrdersManager from "./components/OrdersManager";
import ShipmentManager from "./components/ShipmentManager";
import ProductManager from "./components/ProductManager";

import FinanceManager from "./components/FinanceManager";
import CustomersManager from "./components/CustomersManager";
import SuppliersManager from "./components/SuppliersManager";
import EmployeesManager from "./components/EmployeesManager";
import TrackingManager from "./components/TrackingManager";
import ReportsPage from "./components/ReportsPage";
import SettingsManager from "./components/SettingsManager";
import KnowledgeChat from "./pages/KnowledgeChat";

const API = apiUrl("reports/summary");
const PRODUCTS_API = apiUrl("products");
const ORDERS_API = apiUrl("orders");

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Warehouses", icon: Warehouse },
  { name: "Orders", icon: ShoppingCart },
  { name: "Shipments", icon: Truck },
  { name: "Inventory", icon: Boxes },
  { name: "Finance", icon: Wallet },
  { name: "Customers", icon: Users },
  { name: "Suppliers", icon: Contact },
  { name: "Employees", icon: UserRound },
  { name: "Tracking", icon: MapPin },
  { name: "Export Reports", icon: FileBarChart },
  { name: "Settings", icon: Settings },
  { name: "Help Center", icon: CircleHelp },
  { name: "Knowledge AI", icon: Sparkles },
];

function Dashboard({ openInventory, openWarehouses, openShipments, openOrders }) {
  const [summary, setSummary] = useState({
    products: { count: 0, totalStock: 0, inventoryValue: 0 },
    warehouses: { count: 0 }, orders: { count: 0 }, shipments: { count: 0 },
    customers: { count: 0 }, suppliers: { count: 0 }, employees: { count: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({ currency: "PKR", lowStockLimit: 5, lowStockAlert: true });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [summaryResponse, productsResponse, ordersResponse, settingsResponse] = await Promise.all([
          apiFetch(API), apiFetch(PRODUCTS_API), apiFetch(ORDERS_API), apiFetch(apiUrl("settings")),
        ]);
        if (!summaryResponse.ok || !productsResponse.ok || !ordersResponse.ok) {
          throw new Error("Dashboard data could not be loaded");
        }
        const [data, productList, orderList] = await Promise.all([
          summaryResponse.json(), productsResponse.json(), ordersResponse.json(),
        ]);
        setSummary((previous) => ({ ...previous, ...data }));
        setProducts(productList);
        setOrders(orderList);
        if (settingsResponse.ok) {
          const preferences = await settingsResponse.json();
          setSettings((previous) => ({ ...previous, ...preferences }));
        }
      } catch (error) {
        console.error("Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const formatCurrency = (amount) => {
    try {
      return new Intl.NumberFormat("en-PK", { style: "currency", currency: settings.currency || "PKR", maximumFractionDigits: 0 }).format(Number(amount || 0));
    } catch {
      return `${settings.currency || "PKR"} ${Number(amount || 0).toLocaleString("en-PK")}`;
    }
  };
  const today = new Date();
  const monthOrders = orders.filter((order) => {
    const date = new Date(order.orderDate || order.createdAt);
    return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  });
  const monthTotal = monthOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const completedOrders = orders.filter((order) => order.status === "Completed");
  const completedAmount = completedOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  const completedPercent = orders.length ? Math.round((completedOrders.length / orders.length) * 100) : 0;
  const lastSixDays = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (5 - index));
    const dayOrders = orders.filter((order) => new Date(order.orderDate || order.createdAt).toDateString() === date.toDateString());
    return {
      label: new Intl.DateTimeFormat("en-US", { day: "numeric" }).format(date),
      open: dayOrders.filter((order) => ["Pending", "Processing"].includes(order.status)).length,
      completed: dayOrders.filter((order) => order.status === "Completed").length,
    };
  });
  const maxDayOrders = Math.max(1, ...lastSixDays.map((day) => day.open + day.completed));
  const topProducts = Object.values(orders.reduce((groups, order) => {
    const name = order.productName || "Product";
    if (!groups[name]) groups[name] = { name, quantity: 0, amount: 0, status: order.status || "Pending", orderId: order.orderId, date: order.orderDate || order.createdAt };
    groups[name].quantity += Number(order.quantity || 0);
    groups[name].amount += Number(order.totalAmount || 0);
    if (new Date(order.orderDate || order.createdAt) > new Date(groups[name].date)) {
      groups[name].status = order.status || "Pending";
      groups[name].orderId = order.orderId;
      groups[name].date = order.orderDate || order.createdAt;
    }
    return groups;
  }, {})).sort((first, second) => second.quantity - first.quantity).slice(0, 5);
  const lowStockItems = products.filter((product) => Number(product.quantity) <= Number(settings.lowStockLimit ?? 5)).slice(0, 4);
  const recentOrders = orders.slice(0, 4);

  return (
    <div className="dashboard-page">
      <section className="dashboard-top-grid">
        <article className="panel month-orders-card">
          <div className="dashboard-card-heading"><h3>Orders This Month</h3><button aria-label="Monthly orders options"><MoreHorizontal size={19} /></button></div>
          <div className="month-orders-copy"><strong>{loading ? "..." : formatCurrency(monthTotal)}</strong><span>{monthOrders.length} orders placed</span></div>
          <span className="month-orders-chip"><ShoppingCart size={13} /> {summary.orders?.count || 0} total orders</span>
          <div className="month-orders-art" aria-hidden="true"><span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" /><span className="art-orbit orbit-three" /></div>
        </article>

        <article className="panel order-statistics-card">
          <div className="dashboard-card-heading"><h3>Order Statistics</h3><button aria-label="Order statistics options"><MoreHorizontal size={19} /></button></div>
          <div className="order-chart" role="img" aria-label="Open and completed orders for the past six days">
            {lastSixDays.map((day, index) => <div className="order-chart-day" key={`${day.label}-${index}`}>
              <div className="order-chart-bars">
                <span className="order-bar processing-bar" style={{ height: `${Math.max(7, day.open / maxDayOrders * 100)}%` }} />
                <span className="order-bar completed-bar" style={{ height: `${Math.max(7, day.completed / maxDayOrders * 100)}%` }} />
              </div><span className="order-chart-label">{day.label}</span>
            </div>)}
          </div>
          <div className="chart-legend"><span><i className="legend-teal" />Open</span><span><i className="legend-gold" />Completed</span></div>
        </article>

        <article className="panel order-summary-card">
          <div className="dashboard-card-heading"><h3>Order Summary</h3><button aria-label="Order summary options"><MoreHorizontal size={19} /></button></div>
          <div className="order-donut-wrap"><div className="order-donut" style={{ "--completed-angle": `${completedPercent * 3.6}deg` }}>
            <div className="order-donut-center"><strong>{loading ? "..." : formatCurrency(completedAmount)}</strong><span>Completed orders</span><small>{completedPercent}% of all orders</small></div>
          </div></div>
        </article>
      </section>

      <section className="dashboard-bottom-grid">
        <article className="panel inventory-overview-card">
          <div className="dashboard-card-heading"><h3>Inventory Overview</h3><button onClick={openInventory} aria-label="Open inventory"><MoreHorizontal size={19} /></button></div>
          <div className="inventory-mini-grid">
            <button className="inventory-mini-item" onClick={openInventory}><span className="mini-icon teal"><Package size={17} /></span><strong>{loading ? "..." : summary.products?.count || 0}</strong><small>Products listed</small><span className="mini-footnote">{formatCurrency(summary.products?.inventoryValue)} value</span></button>
            <button className="inventory-mini-item" onClick={openShipments}><span className="mini-icon gold"><Truck size={17} /></span><strong>{loading ? "..." : summary.shipments?.inTransit || 0}</strong><small>In transit</small><span className="mini-footnote">{summary.shipments?.pending || 0} awaiting dispatch</span></button>
            <button className="inventory-mini-item" onClick={openOrders}><span className="mini-icon sky"><ShoppingCart size={17} /></span><strong>{loading ? "..." : summary.orders?.count || 0}</strong><small>Orders received</small><span className="mini-footnote">{summary.customers?.count || 0} customers</span></button>
            <button className="inventory-mini-item" onClick={openWarehouses}><span className="mini-icon mint"><Boxes size={17} /></span><strong>{loading ? "..." : summary.products?.totalStock || 0}</strong><small>Units in stock</small><span className="mini-footnote">Across {summary.warehouses?.count || 0} warehouses</span></button>
          </div>
        </article>

        <article className="panel top-products-card">
          <div className="dashboard-card-heading"><div><h3>Top Selling Products</h3><p>Ranked by units in recorded orders</p></div><button onClick={openOrders} aria-label="Open orders"><MoreHorizontal size={19} /></button></div>
          {topProducts.length ? <div className="top-products-list">{topProducts.map((product, index) => <div className="top-product-row" key={product.name}>
            <span className={`product-rank rank-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span>
            <div className="top-product-name"><strong>{product.name}</strong><span>{product.orderId || "Recorded order"}</span></div>
            <span className={`dashboard-order-status ${String(product.status).toLowerCase()}`}>{product.status}</span>
            <span className="top-product-quantity">x{product.quantity}<small>units</small></span>
            <strong className="top-product-amount">{formatCurrency(product.amount)}</strong>
          </div>)}</div> : <div className="dashboard-empty">{loading ? "Loading product sales..." : "Product sales will appear here when orders are recorded."}</div>}
          <button className="top-products-link" onClick={openOrders}>See all orders <ArrowRight size={14} /></button>
        </article>
      </section>

      <section className="dashboard-work-grid">
        <div className="panel dashboard-work-panel">
          <div className="panel-heading"><div><h3>Low Stock Watch</h3><p>{settings.lowStockAlert ? `Products at or below ${settings.lowStockLimit ?? 5} units.` : "Low stock alerts are turned off in Settings."}</p></div><button className="text-link" onClick={openInventory}>View inventory <ArrowRight size={15} /></button></div>
          {settings.lowStockAlert && lowStockItems.length ? <div className="dashboard-list">{lowStockItems.map((product) => <div className="dashboard-list-row" key={product._id || product.productId}><span className="dashboard-list-icon warning"><AlertTriangle size={17} /></span><div className="dashboard-list-copy"><strong>{product.name}</strong><span>{product.category || "Uncategorized"}</span></div><span className="dashboard-quantity">{product.quantity} left</span></div>)}</div> : <div className="dashboard-empty">{loading ? "Checking stock levels..." : settings.lowStockAlert ? "No products need restocking right now." : "Turn alerts on in Settings to see stock warnings here."}</div>}
        </div>
        <div className="panel dashboard-work-panel">
          <div className="panel-heading"><div><h3>Recent Orders</h3><p>Latest customer activity.</p></div><button className="text-link" onClick={openOrders}>View orders <ArrowRight size={15} /></button></div>
          {recentOrders.length ? <div className="dashboard-list">{recentOrders.map((order) => <div className="dashboard-list-row" key={order._id || order.orderId}><span className="dashboard-list-icon order"><ShoppingCart size={17} /></span><div className="dashboard-list-copy"><strong>{order.customerName || "Customer"}</strong><span>{order.orderId || "Order"} / {order.productName || "Product"}</span></div><span className={`dashboard-order-status ${String(order.status || "Pending").toLowerCase()}`}>{order.status || "Pending"}</span></div>)}</div> : <div className="dashboard-empty">{loading ? "Loading recent orders..." : "No orders to show yet."}</div>}
        </div>
      </section>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const currentDate = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date());
  const searchMatches = menuItems.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()));

  if (!user) return <AuthPage onAuth={setUser} />;

  const changePage = (page) => {
    setActiveMenu(page);
    setSidebarOpen(false);
  };

  const openInventory = () => changePage("Inventory");
  const openWarehouses = () => changePage("Warehouses");
  const openShipments = () => changePage("Shipments");
  const openOrders = () => changePage("Orders");

  const renderPage = () => {
    switch (activeMenu) {
      case "Dashboard":
        return (
          <Dashboard
            openInventory={openInventory}
            openWarehouses={openWarehouses}
            openShipments={openShipments}
            openOrders={openOrders}
          />
        );

      case "Inventory":
        return <ProductManager />;

      case "Warehouses":
        return <WarehouseManager />;

      case "Orders":
        return <OrdersManager />;

      case "Shipments":
        return <ShipmentManager />;

      case "Finance":
        return <FinanceManager />;

      case "Customers":
        return <CustomersManager />;

      case "Suppliers":
        return <SuppliersManager />;

      case "Employees":
        return <EmployeesManager />;

      case "Tracking":
        return <TrackingManager />;

      case "Export Reports":
        return <ReportsPage />;

      case "Settings":
        return <SettingsManager />;

      case "Help Center":
        return <HelpCenter />;

      case "Knowledge AI":
        return <KnowledgeChat />;

      default:
        return <ModulePage title={activeMenu} />;
    }
  };

  return (
    <div className={`app-layout ${darkMode ? "dark-mode" : ""}`}>
      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="brand">
              <div className="brand-logo">P</div>

          <span>
            PSA <b>inventery</b>
          </span>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activeMenu === item.name ? "active" : ""
                }`}
                onClick={() => changePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <CircleHelp size={21} />

            <div>
              <strong>Need Help?</strong>
              <p>Contact our support team</p>
            </div>
          </div>

          <div className="sidebar-version">
            PSA inventery v1.0
          </div>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation menu" onClick={() => setSidebarOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              Pages <span>/</span> <b>{activeMenu}</b>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={18} />

              <input
                type="text"
                placeholder="Find a module..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 120)}
                aria-label="Find a module"
              />

              {searchFocused && search.trim() && (
                <div className="global-search-results">
                  {searchMatches.length ? searchMatches.slice(0, 5).map((item) => {
                    const SearchIcon = item.icon;
                    return <button key={item.name} onMouseDown={() => { changePage(item.name); setSearch(""); }}><SearchIcon size={16} /><span>{item.name}</span><ArrowRight size={14} /></button>;
                  }) : <span className="global-search-empty">No matching modules</span>}
                </div>
              )}

              {search && (
                <button
                  className="clear-search"
                  onClick={() => setSearch("")}
                >
                  ×
                </button>
              )}
            </div>

            <button className="top-icon" title="Calendar">
              <CalendarDays size={20} />
            </button>

            <button
              className="top-icon notification-button"
              title="Notifications"
            >
              <Bell size={20} />
              <i />
            </button>

            <button
              className="top-icon"
              title="Change theme"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? (
                <Sun size={20} />
              ) : (
                <Moon size={20} />
              )}
            </button>

            <div className="profile">
              <div className="profile-avatar">{user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>

              <div className="profile-info">
                <strong>{user.name}</strong>
                <span>Administrator</span>
              </div>
              <button className="sign-out-button" onClick={() => { localStorage.removeItem("psaInventoryToken"); setUser(null); }} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
            </div>
          </div>
        </header>

        <div className="page-content">
          {activeMenu === "Dashboard" && <div className="page-heading">
            <div>
              <h1>{activeMenu}</h1>

              <p>Welcome back! Manage your business from one place.</p>
            </div>

            <div className="date-display">
              <CalendarDays size={17} />
              {currentDate}
            </div>
          </div>}

          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;

