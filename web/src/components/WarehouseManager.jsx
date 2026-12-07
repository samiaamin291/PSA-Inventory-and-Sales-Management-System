import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";

const API_URL = apiUrl("warehouses");

function WarehouseManager() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    location: "",
    manager: "",
    capacity: "",
    status: "Active",
  });

  const loadWarehouses = async () => {
    try {
      const response = await apiFetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load warehouses.");
      }

      const data = await response.json();
      setWarehouses(data);
    } catch (error) {
      setMessage("Unable to connect to the server.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadWarehouses();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({
      name: "",
      location: "",
      manager: "",
      capacity: "",
      status: "Active",
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name ||
      !form.location ||
      !form.manager ||
      form.capacity === ""
    ) {
      setMessage("Please fill all required fields.");
      return;
    }

    try {
      const warehouseData = {
        name: form.name,
        location: form.location,
        manager: form.manager,
        capacity: Number(form.capacity),
        status: form.status,
      };

      let response;

      if (editingId) {
        response = await apiFetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(warehouseData),
        });
      } else {
        response = await apiFetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(warehouseData),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setMessage(
        editingId
          ? "Warehouse updated successfully."
          : "Warehouse added successfully."
      );

      resetForm();
      await loadWarehouses();
    } catch (error) {
      setMessage(error.message);
      console.error(error);
    }
  };

  const handleEdit = (warehouse) => {
    setEditingId(warehouse._id);

    setForm({
      name: warehouse.name || "",
      location: warehouse.location || "",
      manager: warehouse.manager || "",
      capacity: warehouse.capacity ?? "",
      status: warehouse.status || "Active",
    });

    setMessage("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this warehouse?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await apiFetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete warehouse.");
      }

      setMessage("Warehouse deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadWarehouses();
    } catch (error) {
      setMessage(error.message);
      console.error(error);
    }
  };

  const filteredWarehouses = warehouses.filter((warehouse) => {
    const text = search.toLowerCase();

    return (
      warehouse.name?.toLowerCase().includes(text) ||
      warehouse.location?.toLowerCase().includes(text) ||
      warehouse.manager?.toLowerCase().includes(text) ||
      warehouse.warehouseId?.toLowerCase().includes(text)
    );
  });

  return (
    <div className="module-page inventory-page">

      {/* Page Header */}
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Warehouses</strong>
          </div>

          <h2>Warehouse Management</h2>

          <p>Track storage sites, available capacity, and operating status.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            {warehouses.length} Warehouses
          </span>
        </div>
      </div>

      {/* Heading */}
      <div className="inventory-heading">
        <div>
          <h2>Warehouse Locations</h2>
          <p>Manage storage locations, available capacity, and operating status.</p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className="inventory-message">
          {message}
        </div>
      )}

      {/* Form */}
      <div className="inventory-card">

        <div className="inventory-card-title">
          <h3>
            {editingId ? "Edit Warehouse" : "Add New Warehouse"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="inventory-form-grid">

            <div className="inventory-field">
              <input
                type="text"
                name="name"
                placeholder="Warehouse Name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="location"
                placeholder="Location"
                value={form.location}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="manager"
                placeholder="Manager Name"
                value={form.manager}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="number"
                name="capacity"
                placeholder="Storage Capacity"
                min="0"
                value={form.capacity}
                onChange={handleChange}
              />
            </div>

          </div>

          <div className="inventory-field inventory-description">
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              style={{
                width: "100%",
                padding: "12px 14px",
                border: "1px solid #40516b",
                borderRadius: "8px",
                outline: "none",
                background: "#263751",
                color: "#ffffff",
                fontSize: "12px",
              }}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="inventory-form-buttons">

            <button
              type="submit"
              className="inventory-add-button"
            >
              {editingId ? "Update Warehouse" : "Add Warehouse"}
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

      {/* Warehouse List */}
      <div className="inventory-card products-card">

        <div className="products-header">

          <div>
            <h3>
              All Warehouses ({filteredWarehouses.length})
            </h3>
          </div>

          <div>
            <input
              type="text"
              className="product-search"
              placeholder="Search warehouses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </div>

        <div className="inventory-table-wrapper">

          <table className="inventory-table">

            <thead>
              <tr>
                <th>WAREHOUSE ID</th>
                <th>NAME</th>
                <th>LOCATION</th>
                <th>MANAGER</th>
                <th>CAPACITY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    Loading warehouses...
                  </td>
                </tr>
              ) : filteredWarehouses.length === 0 ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    {search
                      ? "No matching warehouses found."
                      : "No warehouses found."}
                  </td>
                </tr>
              ) : (
                filteredWarehouses.map((warehouse) => (
                  <tr key={warehouse._id}>

                    <td>{warehouse.warehouseId}</td>

                    <td>
                      <strong>{warehouse.name}</strong>
                    </td>

                    <td>{warehouse.location}</td>

                    <td>{warehouse.manager}</td>

                    <td>{warehouse.capacity}</td>

                    <td>
                      <span
                        className={
                          warehouse.status === "Active"
                            ? "stock-good"
                            : "stock-low"
                        }
                      >
                        {warehouse.status}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">

                        <button
                          type="button"
                          className="edit-product-button"
                          onClick={() => handleEdit(warehouse)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-product-button"
                          onClick={() =>
                            handleDelete(warehouse._id)
                          }
                        >
                          Delete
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

export default WarehouseManager;
