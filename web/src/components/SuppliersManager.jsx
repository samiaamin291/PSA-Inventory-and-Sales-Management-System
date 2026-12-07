
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Truck,
} from "lucide-react";

const API = apiUrl("suppliers");

const emptyForm = {
  supplierId: "",
  name: "",
  company: "",
  email: "",
  phone: "",
  address: "",
  status: "Active",
};

function SuppliersManager() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchSuppliers = async () => {
    try {
      const response = await apiFetch(API);
      setError("");

      if (!response.ok) {
        throw new Error("Unable to load suppliers.");
      }

      const data = await response.json();

      setSuppliers(
        Array.isArray(data) ? data : data.suppliers || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSuppliers();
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

    setMessage("");
    setError("");

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Supplier name and phone are required.");
      return;
    }

    try {
      const url = editingId
        ? `${API}/${editingId}`
        : API;

      const response = await apiFetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          supplierId: form.supplierId.trim(),
          name: form.name.trim(),
          company: form.company.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save supplier.");
      }

      setMessage(
        editingId
          ? "Supplier updated successfully."
          : "Supplier added successfully."
      );

      resetForm();
      await fetchSuppliers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (supplier) => {
    setEditingId(supplier._id);

    setForm({
      supplierId: supplier.supplierId || "",
      name: supplier.name || "",
      company: supplier.company || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      status: supplier.status || "Active",
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await apiFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete supplier.");
      }

      setMessage("Supplier deleted successfully.");
      await fetchSuppliers();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredSuppliers = suppliers.filter((supplier) =>
    [
      supplier.supplierId,
      supplier.name,
      supplier.company,
      supplier.email,
      supplier.phone,
      supplier.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="module-page inventory-page">

      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Suppliers</strong>
          </div>
          <h2>Supplier Management</h2>
          <p>Manage supply partners, company details, and account status.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            {suppliers.length} Suppliers
          </span>

          <button
            type="button"
            className="finance-refresh-button"
            onClick={fetchSuppliers}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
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

      <div className="inventory-heading">
        <div>
          <h2>Supplier Directory</h2>
          <p>Manage supplier contacts, company details, and account status.</p>
        </div>
      </div>

      <div className="inventory-card">
        <div className="inventory-card-title">
          <Truck size={19} />
          <h3>{editingId ? "Update Supplier" : "Add New Supplier"}</h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="inventory-form-grid">

            <div className="inventory-field">
              <input
                type="text"
                name="supplierId"
                placeholder="Supplier ID"
                value={form.supplierId}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="name"
                placeholder="Supplier Name *"
                value={form.name}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="company"
                placeholder="Company"
                value={form.company}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="tel"
                name="phone"
                placeholder="Phone *"
                value={form.phone}
                onChange={handleChange}
                required
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <select
                className="order-select"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

          </div>

          <div className="inventory-form-buttons">
            <button
              type="submit"
              className="inventory-add-button"
            >
              <Plus size={17} />
              {editingId ? "Update Supplier" : "Add Supplier"}
            </button>

            {editingId && (
              <button
                type="button"
                className="inventory-cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="inventory-card products-card">
        <div className="products-header">
          <div>
            <h3>All Suppliers ({filteredSuppliers.length})</h3>
            <p>Manage your registered suppliers.</p>
          </div>

          <div className="product-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table order-table">
            <thead>
              <tr>
                <th>SUPPLIER ID</th>
                <th>SUPPLIER NAME</th>
                <th>COMPANY</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    Loading suppliers...
                  </td>
                </tr>
              ) : filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    {search
                      ? "No matching suppliers found."
                      : "No suppliers found."}
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <tr key={supplier._id}>
                    <td>{supplier.supplierId || "—"}</td>
                    <td><strong>{supplier.name}</strong></td>
                    <td>{supplier.company || "—"}</td>
                    <td>{supplier.email || "—"}</td>
                    <td>{supplier.phone || "—"}</td>

                    <td>
                      <span
                        className={`finance-type ${
                          supplier.status === "Active"
                            ? "finance-income"
                            : "finance-expense"
                        }`}
                      >
                        {supplier.status || "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">
                        <button
                          type="button"
                          className="edit-product-button"
                          title="Edit supplier"
                          onClick={() => handleEdit(supplier)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="delete-product-button"
                          title="Delete supplier"
                          onClick={() => handleDelete(supplier._id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default SuppliersManager;

