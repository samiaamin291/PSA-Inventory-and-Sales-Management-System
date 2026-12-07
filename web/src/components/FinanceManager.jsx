
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Wallet,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const API = apiUrl("finance");

const emptyForm = {
  type: "income",
  category: "",
  amount: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
};

function FinanceManager() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({
    income: 0,
    expenses: 0,
    profit: 0,
  });

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchRecords = async () => {
    try {
      const response = await apiFetch(API);

      if (!response.ok) {
        throw new Error("Unable to load finance records");
      }

      const data = await response.json();
      setRecords(Array.isArray(data) ? data : data.records || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await apiFetch(`${API}/summary`);

      if (!response.ok) {
        throw new Error("Summary unavailable");
      }

      const data = await response.json();

      setSummary({
        income: Number(data.income || 0),
        expenses: Number(data.expenses || 0),
        profit: Number(data.profit || 0),
      });
    } catch (err) {
      console.error("Finance summary:", err);
    }
  };

  const refreshData = async () => {
    await Promise.all([fetchRecords(), fetchSummary()]);
  };

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => { void refreshData(); }, 0);
    return () => window.clearTimeout(refreshTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (
      !form.category.trim() ||
      !form.amount ||
      Number(form.amount) <= 0
    ) {
      setError("Please enter a category and a valid amount.");
      return;
    }

    // Match the Finance MongoDB model
    const payload = {
      type: form.type === "income" ? "Income" : "Expense",
      title: form.description.trim() || form.category.trim(),
      category: form.category.trim(),
      amount: Number(form.amount),
      description: form.description.trim(),
      date: form.date,
    };

    try {
      const url = editingId ? `${API}/${editingId}` : API;

      const response = await apiFetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Unable to save finance record"
        );
      }

      setMessage(
        editingId
          ? "Record updated successfully."
          : "Record added successfully."
      );

      resetForm();
      await refreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (record) => {
    setEditingId(record._id);

    setForm({
      type: String(record.type).toLowerCase() === "expense"
        ? "expense"
        : "income",
      category: record.category || "",
      amount: record.amount ?? "",
      description: record.description || "",
      date: record.date
        ? new Date(record.date).toISOString().slice(0, 10)
        : emptyForm.date,
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      const response = await apiFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Unable to delete record"
        );
      }

      setMessage("Record deleted successfully.");
      await refreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredRecords = records.filter((record) =>
    [
      record.type,
      record.category,
      record.title,
      record.description,
      record.amount,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatCurrency = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

  return (
    <div className="module-page inventory-page finance-page">
      <div className="module-toolbar">
        <div>
          <h2 className="inventory-heading">Finance Management</h2>
          <p className="breadcrumb">
            Review income, expenses, and financial records.
          </p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            {records.length} Records
          </span>

          <button
            className="finance-refresh-button"
            onClick={refreshData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="finance-summary">
        <div className="finance-summary-box">
          <div className="stat-icon">
            <TrendingUp size={21} />
          </div>
          <span className="finance-summary-label">Total Income</span>
          <h2 className="income-value">
            {formatCurrency(summary.income)}
          </h2>
        </div>

        <div className="finance-summary-box">
          <div className="stat-icon">
            <TrendingDown size={21} />
          </div>
          <span className="finance-summary-label">Total Expenses</span>
          <h2 className="expense-value">
            {formatCurrency(summary.expenses)}
          </h2>
        </div>

        <div className="finance-summary-box">
          <div className="stat-icon">
            <Wallet size={21} />
          </div>
          <span className="finance-summary-label">Net Profit</span>
          <h2 className="profit-value">
            {formatCurrency(summary.profit)}
          </h2>
        </div>
      </div>

      {message && (
        <div className="inventory-message success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="order-error-message">
          {error}
        </div>
      )}

      <section className="inventory-card">
        <h3 className="inventory-card-title">
          {editingId ? "Update Finance Record" : "Add Finance Record"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="inventory-form-grid">
            <div className="inventory-field">
              <label>Transaction Type</label>
              <select
                className="order-select"
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div className="inventory-field">
              <label>Category</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Sales, Rent, Salary"
                required
              />
            </div>

            <div className="inventory-field">
              <label>Amount (PKR)</label>
              <input
                type="number"
                name="amount"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
              />
            </div>

            <div className="inventory-field">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <label>Description</label>
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Transaction details"
              />
            </div>
          </div>

          <div className="inventory-form-buttons">
            <button className="inventory-add-button" type="submit">
              <Plus size={17} />
              {editingId ? "Update Record" : "Add Record"}
            </button>

            {editingId && (
              <button
                className="inventory-cancel-button"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="products-card">
        <div className="products-header">
          <div>
            <h3>Finance Transactions</h3>
            <p>All income and expense records</p>
          </div>

          <div className="inventory-toolbar-right">
            <div className="product-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search transactions..."
              />
            </div>
          </div>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table order-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => {
                const isIncome =
                  String(record.type).toLowerCase() === "income";

                return (
                  <tr key={record._id}>
                    <td>
                      <span
                        className={`finance-type ${
                          isIncome ? "finance-income" : "finance-expense"
                        }`}
                      >
                        {record.type}
                      </span>
                    </td>

                    <td>{record.category}</td>
                    <td>{formatCurrency(record.amount)}</td>
                    <td>{record.description || record.title || "—"}</td>

                    <td>
                      {record.date
                        ? new Date(record.date).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <div className="inventory-actions">
                        <button
                          className="edit-product-button"
                          onClick={() => handleEdit(record)}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-product-button"
                          onClick={() => handleDelete(record._id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    {loading
                      ? "Loading records..."
                      : "No finance records found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default FinanceManager;

