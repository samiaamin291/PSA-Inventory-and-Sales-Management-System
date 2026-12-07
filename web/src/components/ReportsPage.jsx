
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  RefreshCw,
  Download,
  Printer,
  Package,
  Warehouse,
  ShoppingCart,
  Truck,
  Users,
  Contact,
  Wallet,
  TrendingUp,
  TrendingDown,
  FileBarChart,
} from "lucide-react";

const API = apiUrl("reports/summary");

function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = async () => {
    try {
      const response = await apiFetch(API);
      setError("");

      if (!response.ok) {
        throw new Error("Reports load nahi ho sake.");
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err.message || "Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReport();
  }, []);

  const formatCurrency = (amount) =>
    `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;

  const exportCSV = () => {
    if (!report) return;

    const rows = [
      ["PSA INVENTERY - REPORT"],
      ["Report Generated", new Date().toLocaleString()],
      [],
      ["BUSINESS SUMMARY"],
      ["Module", "Total"],
      ["Products", report.products?.count || 0],
      ["Total Stock", report.products?.totalStock || 0],
      ["Inventory Value", report.products?.inventoryValue || 0],
      ["Warehouses", report.warehouses?.count || 0],
      ["Orders", report.orders?.count || 0],
      ["Shipments", report.shipments?.count || 0],
      ["Customers", report.customers?.count || 0],
      ["Suppliers", report.suppliers?.count || 0],
      ["Employees", report.employees?.count || 0],
      [],
      ["FINANCE SUMMARY"],
      ["Income", report.finance?.income || 0],
      ["Expenses", report.finance?.expenses || 0],
      ["Profit", report.finance?.profit || 0],
      [],
      ["SHIPMENT SUMMARY"],
      ["Delivered", report.shipments?.delivered || 0],
      ["In Transit", report.shipments?.inTransit || 0],
      ["Pending", report.shipments?.pending || 0],
    ];

    const csvContent = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "PSA-inventery-report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  const summaryCards = [
    {
      title: "Total Products",
      value: report?.products?.count || 0,
      icon: Package,
    },
    {
      title: "Total Stock",
      value: report?.products?.totalStock || 0,
      icon: Warehouse,
    },
    {
      title: "Total Orders",
      value: report?.orders?.count || 0,
      icon: ShoppingCart,
    },
    {
      title: "Total Shipments",
      value: report?.shipments?.count || 0,
      icon: Truck,
    },
    {
      title: "Customers",
      value: report?.customers?.count || 0,
      icon: Users,
    },
    {
      title: "Suppliers",
      value: report?.suppliers?.count || 0,
      icon: Contact,
    },
    {
      title: "Employees",
      value: report?.employees?.count || 0,
      icon: Users,
    },
    {
      title: "Warehouses",
      value: report?.warehouses?.count || 0,
      icon: Warehouse,
    },
  ];

  if (loading && !report) {
    return (
      <div className="module-page inventory-page reports-page">
        <h1 className="inventory-heading">Export Reports</h1>
        <p>Loading business reports...</p>
      </div>
    );
  }

  return (
    <div className="module-page inventory-page reports-page">
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">Management / Reports</div>
          <h1 className="inventory-heading">Reports & Analytics</h1>
          <p>Business performance, finance and inventory reports.</p>
        </div>

        <div className="reports-actions">
          <button
            className="finance-refresh-button"
            type="button"
            onClick={fetchReport}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="finance-refresh-button"
            type="button"
            onClick={exportCSV}
            disabled={!report}
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            className="inventory-add-button"
            type="button"
            onClick={printReport}
            disabled={!report}
          >
            <Printer size={16} />
            Print / PDF
          </button>
        </div>
      </div>

      {error && <div className="order-error-message">{error}</div>}

      {report && (
        <>
          <div className="inventory-card">
            <div className="products-header">
              <div>
                <h2>
                  <FileBarChart size={20} />
                  Business Overview
                </h2>
                <p>Overall summary of your inventory business.</p>
              </div>

              <span className="inventory-count">
                {new Date().toLocaleDateString()}
              </span>
            </div>

            <div className="reports-summary-grid">
              {summaryCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="reports-summary-card" key={card.title}>
                    <div className="reports-summary-icon">
                      <Icon size={22} />
                    </div>

                    <div>
                      <span>{card.title}</span>
                      <strong>
                        {Number(card.value).toLocaleString("en-PK")}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="inventory-card">
            <h2 className="inventory-card-title">
              <Wallet size={20} />
              Financial Performance
            </h2>

            <div className="finance-summary reports-finance-summary">
              <div className="finance-summary-box">
                <span className="finance-summary-label">
                  <TrendingUp size={17} />
                  Total Income
                </span>
                <strong className="income-value">
                  {formatCurrency(report.finance?.income)}
                </strong>
              </div>

              <div className="finance-summary-box">
                <span className="finance-summary-label">
                  <TrendingDown size={17} />
                  Total Expenses
                </span>
                <strong className="expense-value">
                  {formatCurrency(report.finance?.expenses)}
                </strong>
              </div>

              <div className="finance-summary-box">
                <span className="finance-summary-label">
                  <Wallet size={17} />
                  Net Profit
                </span>
                <strong className="profit-value">
                  {formatCurrency(report.finance?.profit)}
                </strong>
              </div>
            </div>
          </div>

          <div className="inventory-card">
            <h2 className="inventory-card-title">
              <Package size={20} />
              Inventory Performance
            </h2>

            <div className="reports-detail-grid">
              <div className="reports-detail-item">
                <span>Total Products</span>
                <strong>{report.products?.count || 0}</strong>
              </div>

              <div className="reports-detail-item">
                <span>Total Stock Units</span>
                <strong>{report.products?.totalStock || 0}</strong>
              </div>

              <div className="reports-detail-item">
                <span>Inventory Value</span>
                <strong>
                  {formatCurrency(report.products?.inventoryValue)}
                </strong>
              </div>

              <div className="reports-detail-item">
                <span>Warehouse Count</span>
                <strong>{report.warehouses?.count || 0}</strong>
              </div>
            </div>
          </div>

          <div className="inventory-card">
            <h2 className="inventory-card-title">
              <Truck size={20} />
              Shipment Performance
            </h2>

            <div className="reports-detail-grid">
              <div className="reports-detail-item">
                <span>Total Shipments</span>
                <strong>{report.shipments?.count || 0}</strong>
              </div>

              <div className="reports-detail-item">
                <span>Delivered</span>
                <strong className="income-value">
                  {report.shipments?.delivered || 0}
                </strong>
              </div>

              <div className="reports-detail-item">
                <span>In Transit</span>
                <strong>
                  {report.shipments?.inTransit || 0}
                </strong>
              </div>

              <div className="reports-detail-item">
                <span>Pending</span>
                <strong className="expense-value">
                  {report.shipments?.pending || 0}
                </strong>
              </div>
            </div>
          </div>

          <div className="inventory-card">
            <h2 className="inventory-card-title">
              <Users size={20} />
              People & Business Records
            </h2>

            <div className="reports-detail-grid">
              <div className="reports-detail-item">
                <span>Total Customers</span>
                <strong>{report.customers?.count || 0}</strong>
              </div>

              <div className="reports-detail-item">
                <span>Total Suppliers</span>
                <strong>{report.suppliers?.count || 0}</strong>
              </div>

              <div className="reports-detail-item">
                <span>Total Employees</span>
                <strong>{report.employees?.count || 0}</strong>
              </div>

              <div className="reports-detail-item">
                <span>Total Orders</span>
                <strong>{report.orders?.count || 0}</strong>
              </div>
            </div>
          </div>

          <div className="reports-footer">
            Report generated by PSA inventery
          </div>
        </>
      )}
    </div>
  );
}

export default ReportsPage;
