
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";

const API = apiUrl("reports");

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [dateReport, setDateReport] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const money = (value) =>
    `Rs. ${Number(value || 0).toLocaleString("en-PK", {
      maximumFractionDigits: 2,
    })}`;

  // ==========================================
  // LOAD OVERALL REPORT
  // ==========================================

  const loadReport = async () => {
    try {
      const response = await apiFetch(`${API}/summary`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load reports.");
      }

      setErrorMessage("");
      setReport(data);
      setDateReport(null);
      setMessage("Reports loaded successfully.");
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadReport();
  }, []);

  // ==========================================
  // GENERATE DATE-WISE REPORT
  // ==========================================

  const generateDateReport = async (event) => {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");

    if (!fromDate || !toDate) {
      setErrorMessage("Please select both dates.");
      return;
    }

    if (new Date(fromDate) > new Date(toDate)) {
      setErrorMessage("From date cannot be later than To date.");
      return;
    }

    try {
      setLoading(true);

      const params = new URLSearchParams({
        from: fromDate,
        to: toDate,
      });

      const response = await apiFetch(
        `${API}/date-wise?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not generate report.");
      }

      setDateReport(data);
      setMessage("Date-wise report generated successfully.");
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // ACTIVE REPORT DATA
  // ==========================================

  const activeReport = dateReport || report;

  const cards = activeReport
    ? [
        ["Total Products", activeReport.products?.count],
        ["Total Stock", activeReport.products?.totalStock],
        [
          "Inventory Value",
          money(activeReport.products?.inventoryValue),
        ],
        ["Warehouses", activeReport.warehouses?.count ?? "All-time"],
        ["Orders", activeReport.orders?.count],
        ["Shipments", activeReport.shipments?.count],
        ["Customers", activeReport.customers?.count ?? "All-time"],
        ["Suppliers", activeReport.suppliers?.count ?? "All-time"],
        ["Employees", activeReport.employees?.count ?? "All-time"],
      ]
    : [];

  // ==========================================
  // EXPORT EXCEL CSV
  // ==========================================

  const exportExcel = () => {
    if (!activeReport) return;

    const rows = [
      ["PSA INVENTERY"],
      ["BUSINESS REPORT"],
      ["Generated On", new Date().toLocaleString()],
      ["Report Type", dateReport ? "Date-wise" : "Overall"],
      ["From Date", fromDate || "All"],
      ["To Date", toDate || "All"],
      [],
      ["FINANCE SUMMARY"],
      ["Category", "Amount"],
      ["Total Income", activeReport.finance?.income || 0],
      ["Total Expenses", activeReport.finance?.expenses || 0],
      ["Net Profit", activeReport.finance?.profit || 0],
      [],
      ["BUSINESS SUMMARY"],
      ["Category", "Value"],
      ...cards.map(([label, value]) => [label, value ?? 0]),
      [],
      ["SHIPMENT STATUS"],
      ["Status", "Count"],
      ["Pending", activeReport.shipments?.pending || 0],
      ["In Transit", activeReport.shipments?.inTransit || 0],
      ["Delivered", activeReport.shipments?.delivered || 0],
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `PSA-inventery-report-${Date.now()}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // ==========================================
  // EXPORT PDF
  // ==========================================

  const exportPDF = () => {
    if (!activeReport) return;
    window.print();
  };

  // ==========================================
  // RESET DATE FILTER
  // ==========================================

  const resetDateFilter = () => {
    setFromDate("");
    setToDate("");
    setDateReport(null);
    setMessage("");
    setErrorMessage("");
  };

  return (
    <div className="module-page inventory-page">

      {/* TOOLBAR */}

      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Reports</strong>
          </div>

          <h2>Reports</h2>
          <p>Manage business reports and analytics.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            Reports & Analytics
          </span>
        </div>
      </div>

      {/* HEADING */}

      <div className="inventory-heading">
        <div>
          <h2>Reports Management</h2>
          <p>
            Generate, view and export your business reports.
          </p>
        </div>

        <div className="inventory-form-buttons reports-actions">
          <button
            type="button"
            className="inventory-cancel-button"
            onClick={loadReport}
            disabled={loading}
          >
            Refresh Reports
          </button>

          <button
            type="button"
            className="inventory-add-button"
            onClick={exportExcel}
            disabled={!activeReport || loading}
          >
            Export Excel
          </button>

          <button
            type="button"
            className="inventory-add-button"
            onClick={exportPDF}
            disabled={!activeReport || loading}
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* MESSAGES */}

      {message && (
        <div className="inventory-message">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="order-error-message">
          {errorMessage}
        </div>
      )}

      {/* DATE FILTER */}

      <div className="inventory-card">
        <div className="inventory-card-title">
          <h3>Generate Date-wise Report</h3>
        </div>

        <form onSubmit={generateDateReport}>
          <div className="inventory-form-grid">

            <div className="inventory-field">
              <label>From Date *</label>
              <input
                type="date"
                value={fromDate}
                onChange={(event) =>
                  setFromDate(event.target.value)
                }
                required
              />
            </div>

            <div className="inventory-field">
              <label>To Date *</label>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) =>
                  setToDate(event.target.value)
                }
                required
              />
            </div>

          </div>

          <div className="inventory-form-buttons">
            <button
              type="submit"
              className="inventory-add-button"
              disabled={loading}
            >
              Generate Report
            </button>

            <button
              type="button"
              className="inventory-cancel-button"
              onClick={resetDateFilter}
            >
              Reset Filter
            </button>
          </div>
        </form>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="inventory-card">
          Loading reports...
        </div>
      )}

      {/* REPORT CONTENT */}

      {!loading && activeReport && (
        <>

          {/* FINANCE SUMMARY */}

          <div className="finance-summary">

            <div className="finance-summary-box">
              <div className="finance-summary-label">
                TOTAL INCOME
              </div>

              <div className="finance-summary-value income-value">
                {money(activeReport.finance?.income)}
              </div>
            </div>

            <div className="finance-summary-box">
              <div className="finance-summary-label">
                TOTAL EXPENSES
              </div>

              <div className="finance-summary-value expense-value">
                {money(activeReport.finance?.expenses)}
              </div>
            </div>

            <div className="finance-summary-box">
              <div className="finance-summary-label">
                NET PROFIT
              </div>

              <div className="finance-summary-value profit-value">
                {money(activeReport.finance?.profit)}
              </div>
            </div>

          </div>

          {/* BUSINESS SUMMARY */}

          <div className="inventory-card products-card">

            <div className="products-header">
              <div>
                <h3>Business Summary</h3>
                <p>
                  {dateReport
                    ? `Report from ${fromDate} to ${toDate}`
                    : "Live totals from your database."}
                </p>
              </div>

              <span className="inventory-count">
                {dateReport ? "Filtered Report" : "Live Data"}
              </span>
            </div>

            <div className="finance-summary">

              {cards.map(([label, value]) => (
                <div className="finance-summary-box" key={label}>
                  <div className="finance-summary-label">
                    {label}
                  </div>

                  <div className="finance-summary-value">
                    {value ?? 0}
                  </div>
                </div>
              ))}

            </div>
          </div>

          {/* SHIPMENT STATUS */}

          <div className="inventory-card products-card">

            <h3 className="inventory-card-title">
              Shipment Status
            </h3>

            <div className="finance-summary">

              <div className="finance-summary-box">
                <div className="finance-summary-label">
                  PENDING
                </div>

                <div className="finance-summary-value">
                  {activeReport.shipments?.pending ?? 0}
                </div>
              </div>

              <div className="finance-summary-box">
                <div className="finance-summary-label">
                  IN TRANSIT
                </div>

                <div className="finance-summary-value">
                  {activeReport.shipments?.inTransit ?? 0}
                </div>
              </div>

              <div className="finance-summary-box">
                <div className="finance-summary-label">
                  DELIVERED
                </div>

                <div className="finance-summary-value">
                  {activeReport.shipments?.delivered ?? 0}
                </div>
              </div>

            </div>
          </div>

          {/* EXPORT SECTION */}

          <div className="inventory-card products-card">

            <div className="products-header">
              <div>
                <h3>Export Business Report</h3>
                <p>
                  Download your business summary for documentation.
                </p>
              </div>
            </div>

            <div className="inventory-form-buttons reports-actions">

              <button
                type="button"
                className="inventory-add-button"
                onClick={exportExcel}
              >
                Download Excel CSV
              </button>

              <button
                type="button"
                className="inventory-cancel-button"
                onClick={exportPDF}
              >
                Save as PDF
              </button>

            </div>
          </div>

        </>
      )}

      <style>{`
        @media print {
          .sidebar,
          .module-toolbar,
          .reports-actions,
          button,
          form {
            display: none !important;
          }

          .module-page {
            width: 100% !important;
            padding: 10px !important;
            background: white !important;
          }

          .inventory-card,
          .finance-summary-box {
            break-inside: avoid;
            box-shadow: none !important;
          }
        }
      `}</style>

    </div>
  );
}
