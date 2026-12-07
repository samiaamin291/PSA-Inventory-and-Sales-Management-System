
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Users,
} from "lucide-react";

const API = apiUrl("customers");

const emptyForm = {
  customerId: "",
  name: "",
  company: "",
  email: "",
  phone: "",
  address: "",
  status: "Active",
};

function CustomersManager() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      const response = await apiFetch(API);
      setError("");

      if (!response.ok) {
        throw new Error("Unable to load customers.");
      }

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomers();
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

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Customer name and phone are required.");
      return;
    }

    try {
      const url = editingId ? `${API}/${editingId}` : API;

      const response = await apiFetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          customerId: form.customerId.trim(),
          name: form.name.trim(),
          company: form.company.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save customer.");
      }

      setMessage(
        editingId
          ? "Customer updated successfully."
          : "Customer added successfully."
      );

      resetForm();
      await fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (customer) => {
    setEditingId(customer._id);

    setForm({
      customerId: customer.customerId || "",
      name: customer.name || "",
      company: customer.company || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      status: customer.status || "Active",
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await apiFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete customer.");
      }

      setMessage("Customer deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    [
      customer.customerId,
      customer.name,
      customer.company,
      customer.email,
      customer.phone,
      customer.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="module-page inventory-page customers-page">
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Customers</strong>
          </div>

          <h2>Customer Management</h2>
          <p>Maintain customer profiles, company details, and contact information.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            <Users size={17} />
            {customers.length} Customers
          </span>
        </div>
      </div>

      <div className="inventory-heading">
        <div>
          <h2>Customer Records</h2>
          <p>Add, update and manage your business customers.</p>
        </div>

        <button
          type="button"
          className="inventory-add-button"
          onClick={() => {
            resetForm();
            document
              .getElementById("customer-form")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {message && (
        <div className="inventory-feedback success">
          {message}
        </div>
      )}

      {error && (
        <div className="inventory-feedback error">
          {error}
        </div>
      )}

      <section className="inventory-card" id="customer-form">
        <div className="inventory-card-header">
          <div>
            <h3>{editingId ? "Update Customer" : "Add New Customer"}</h3>
            <p>Enter the customer information below.</p>
          </div>

          <Users size={23} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="inventory-form-grid">
            <div className="inventory-field">
              <input
                type="text"
                name="customerId"
                value={form.customerId}
                onChange={handleChange}
                placeholder="Customer ID"
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Customer Name *"
                required
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Company"
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email"
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone *"
                required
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

            <div className="inventory-field">
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Address"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="inventory-form-buttons">
            <button type="submit" className="inventory-add-button">
              <Plus size={17} />
              {editingId ? "Update Customer" : "Save Customer"}
            </button>

            <button
              type="button"
              className="inventory-cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      </section>

      <section className="products-card">
        <div className="products-header">
          <div>
            <h3>All Customer Records ({filteredCustomers.length})</h3>
            <p>View and manage your customer records.</p>
          </div>

          <div className="product-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table order-table">
            <thead>
              <tr>
                <th>CUSTOMER ID</th>
                <th>NAME</th>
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
                    Loading customers...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    {search
                      ? "No matching customers found."
                      : "No customers found."}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>
                      <strong>{customer.customerId || "—"}</strong>
                    </td>
                    <td>{customer.name}</td>
                    <td>{customer.company || "—"}</td>
                    <td>{customer.email || "—"}</td>
                    <td>{customer.phone || "—"}</td>
                    <td>
                      <span
                        className={`finance-type ${
                          customer.status === "Active"
                            ? "finance-income"
                            : "finance-expense"
                        }`}
                      >
                        {customer.status || "Active"}
                      </span>
                    </td>
                    <td>
                      <div className="inventory-actions">
                        <button
                          type="button"
                          className="edit-product-button"
                          title="Edit Customer"
                          onClick={() => handleEdit(customer)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="delete-product-button"
                          title="Delete Customer"
                          onClick={() => handleDelete(customer._id)}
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

        <div className="inventory-refresh-row">
          <span>
            Showing {filteredCustomers.length} of {customers.length} customers
          </span>

          <button
            type="button"
            className="inventory-cancel-button"
            onClick={fetchCustomers}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </section>

      <style>{`
        .customers-page {
          font-size: 14px;
        }

        .customers-page h2 {
          font-size: 22px;
          font-weight: 700;
        }

        .customers-page h3 {
          font-size: 16px;
          font-weight: 600;
        }

        .customers-page p,
        .customers-page .breadcrumb,
        .customers-page .inventory-count,
        .customers-page .inventory-refresh-row {
          font-size: 13px;
        }

        .customers-page input,
        .customers-page select,
        .customers-page button {
          font-size: 14px;
        }

        .customers-page th {
          font-size: 12px;
        }

        .customers-page td {
          font-size: 13px;
        }
      `}</style>
    </div>
  );
}

export default CustomersManager;

