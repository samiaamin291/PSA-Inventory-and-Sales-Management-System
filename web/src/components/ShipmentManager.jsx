
import { useEffect, useState } from "react";
import { API_BASE, apiFetch } from "../api";

const API = API_BASE;

const emptyForm = {
  order: "",
  deliveryAddress: "",
  courierName: "",
  trackingNumber: "",
  shipmentDate: new Date().toISOString().slice(0, 10),
  status: "Pending",
};

function ShipmentManager() {
  const [shipments, setShipments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadData = async () => {
    try {
      const [shipmentResponse, orderResponse] = await Promise.all([
        apiFetch(`${API}/shipments`),
        apiFetch(`${API}/orders`),
      ]);

      if (!shipmentResponse.ok || !orderResponse.ok) {
        throw new Error("Could not load shipments or orders.");
      }

      setErrorMessage("");

      const shipmentData = await shipmentResponse.json();
      const orderData = await orderResponse.json();

      setShipments(Array.isArray(shipmentData) ? shipmentData : []);
      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch {
      setErrorMessage(
        "Unable to connect to the server. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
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
    setErrorMessage("");

    if (
      !form.order ||
      !form.deliveryAddress.trim() ||
      !form.courierName.trim() ||
      !form.trackingNumber.trim() ||
      !form.shipmentDate
    ) {
      setErrorMessage("Please fill all required fields.");
      return;
    }

    try {
      const response = await apiFetch(
        editingId
          ? `${API}/shipments/${editingId}`
          : `${API}/shipments`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save shipment.");
      }

      setMessage(
        editingId
          ? "Shipment updated successfully."
          : "Shipment added successfully."
      );

      resetForm();
      await loadData();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleEdit = (shipment) => {
    setEditingId(shipment._id);

    setForm({
      order: shipment.order?._id || shipment.order || "",
      deliveryAddress: shipment.deliveryAddress || "",
      courierName: shipment.courierName || "",
      trackingNumber: shipment.trackingNumber || "",
      shipmentDate: shipment.shipmentDate
        ? new Date(shipment.shipmentDate).toISOString().slice(0, 10)
        : emptyForm.shipmentDate,
      status: shipment.status || "Pending",
    });

    setMessage("");
    setErrorMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this shipment?")) {
      return;
    }

    try {
      const response = await apiFetch(`${API}/shipments/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete shipment.");
      }

      setMessage("Shipment deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const filteredShipments = shipments.filter((shipment) => {
    const searchText = search.toLowerCase();

    return (
      (shipment.shipmentId || "").toLowerCase().includes(searchText) ||
      (shipment.orderId || "").toLowerCase().includes(searchText) ||
      (shipment.customerName || "").toLowerCase().includes(searchText) ||
      (shipment.courierName || "").toLowerCase().includes(searchText) ||
      (shipment.trackingNumber || "").toLowerCase().includes(searchText) ||
      (shipment.status || "").toLowerCase().includes(searchText)
    );
  });

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString();
  };

  const statusClass = (status) =>
    `order-status status-${(status || "Pending")
      .toLowerCase()
      .replace(/\s+/g, "-")}`;

  return (
    <div className="module-page inventory-page">

      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Shipments</strong>
          </div>

          <h2>Shipment Management</h2>
          <p>Coordinate dispatches, carriers, and delivery progress.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            {shipments.length} Shipments
          </span>

          <button
            type="button"
            className="inventory-cancel-button"
            onClick={loadData}
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="inventory-heading">
        <div>
          <h2>Shipment Overview</h2>
          <p>Manage dispatch details, carriers, and delivery progress.</p>
        </div>
      </div>

      {message && (
        <div className="inventory-message">{message}</div>
      )}

      {errorMessage && (
        <div className="order-error-message">{errorMessage}</div>
      )}

      <div className="inventory-card">

        <div className="inventory-card-title">
          <h3>
            {editingId ? "Edit Shipment" : "Create New Shipment"}
          </h3>
        </div>

        {orders.length === 0 && !loading && (
          <div className="order-error-message">
            No orders found. Add an order before creating a shipment.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="inventory-form-grid">

            <div className="inventory-field">
              <select
                className="order-select"
                name="order"
                value={form.order}
                onChange={handleChange}
                required
              >
                <option value="">Select Order *</option>

                {orders.map((order) => (
                  <option key={order._id} value={order._id}>
                    {order.orderId} - {order.customerName}
                  </option>
                ))}
              </select>
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="courierName"
                placeholder="Courier Company *"
                value={form.courierName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="trackingNumber"
                placeholder="Tracking Number *"
                value={form.trackingNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="date"
                name="shipmentDate"
                value={form.shipmentDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <textarea
                name="deliveryAddress"
                placeholder="Delivery Address *"
                rows="3"
                value={form.deliveryAddress}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <select
                className="order-select"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

          </div>

          <div className="inventory-form-buttons">
            <button
              type="submit"
              className="inventory-add-button"
              disabled={loading || orders.length === 0}
            >
              {editingId ? "Update Shipment" : "Add Shipment"}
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
            <h3>All Shipments ({filteredShipments.length})</h3>
          </div>

          <input
            type="text"
            className="product-search"
            placeholder="Search shipments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table order-table">

            <thead>
              <tr>
                <th>SHIPMENT ID</th>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>COURIER</th>
                <th>TRACKING NUMBER</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    Loading shipments...
                  </td>
                </tr>
              ) : filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    {search
                      ? "No matching shipments found."
                      : "No shipments found."}
                  </td>
                </tr>
              ) : (
                filteredShipments.map((shipment) => (
                  <tr key={shipment._id}>
                    <td>
                      <strong>{shipment.shipmentId}</strong>
                    </td>

                    <td>{shipment.orderId || "—"}</td>

                    <td>
                      <strong>{shipment.customerName || "—"}</strong>
                    </td>

                    <td>{shipment.courierName}</td>

                    <td>{shipment.trackingNumber}</td>

                    <td>{formatDate(shipment.shipmentDate)}</td>

                    <td>
                      <span className={statusClass(shipment.status)}>
                        {shipment.status}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">
                        <button
                          type="button"
                          className="edit-product-button"
                          onClick={() => handleEdit(shipment)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-product-button"
                          onClick={() => handleDelete(shipment._id)}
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

export default ShipmentManager;
