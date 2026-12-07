
import { useCallback, useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Truck,
  Package,
  CheckCircle,
} from "lucide-react";

const API = apiUrl("tracking");

const emptyForm = {
  trackingId: "",
  orderId: "",
  shipmentId: "",
  carrier: "",
  currentLocation: "",
  status: "Pending",
  estimatedDelivery: "",
  notes: "",
};

function TrackingManager() {
  const [trackings, setTrackings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchTrackings = useCallback(async () => {
    try {
      const response = await apiFetch(API);

      if (!response.ok) {
        throw new Error("Unable to load tracking records.");
      }

      const data = await response.json();
      setErrorMessage("");
      setTrackings(Array.isArray(data) ? data : data.trackings || []);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrackings();
  }, [fetchTrackings]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!form.trackingId.trim() || !form.orderId.trim()) {
      setErrorMessage("Tracking ID and Order ID are required.");
      return;
    }

    try {
      const url = editingId ? `${API}/${editingId}` : API;
      const method = editingId ? "PUT" : "POST";

      const response = await apiFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save tracking record.");
      }

      setSuccessMessage(
        editingId
          ? "Tracking record updated successfully!"
          : "Tracking record added successfully!"
      );

      resetForm();
      fetchTrackings();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const handleEdit = (tracking) => {
    setForm({
      trackingId: tracking.trackingId || "",
      orderId: tracking.orderId || "",
      shipmentId: tracking.shipmentId || "",
      carrier: tracking.carrier || "",
      currentLocation: tracking.currentLocation || "",
      status: tracking.status || "Pending",
      estimatedDelivery: tracking.estimatedDelivery
        ? String(tracking.estimatedDelivery).slice(0, 10)
        : "",
      notes: tracking.notes || "",
    });

    setEditingId(tracking._id);
    setSuccessMessage("");
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this tracking record?")) {
      return;
    }

    try {
      setErrorMessage("");
      setSuccessMessage("");

      const response = await apiFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete tracking record.");
      }

      setSuccessMessage("Tracking record deleted successfully!");
      fetchTrackings();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const filteredTrackings = trackings.filter((tracking) =>
    [
      tracking.trackingId,
      tracking.orderId,
      tracking.shipmentId,
      tracking.carrier,
      tracking.currentLocation,
      tracking.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalTrackings = trackings.length;

  const inTransit = trackings.filter(
    (tracking) => tracking.status === "In Transit"
  ).length;

  const delivered = trackings.filter(
    (tracking) => tracking.status === "Delivered"
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div className="module-page inventory-page tracking-page">

      {/* PAGE HEADER */}
      <div className="module-toolbar">
        <div>
          <div className="page-breadcrumb">
            Dashboard / Tracking
          </div>

          <h2>Shipment Tracking</h2>

          <p>
            Monitor shipments and track delivery progress.
          </p>
        </div>

        <button
          className="finance-refresh-button"
          onClick={fetchTrackings}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="finance-summary">

        <div className="finance-summary-card">
          <div className="finance-summary-icon">
            <Package size={22} />
          </div>

          <div>
            <p>Total Tracking Records</p>
            <h3>{totalTrackings}</h3>
          </div>
        </div>

        <div className="finance-summary-card">
          <div className="finance-summary-icon">
            <Truck size={22} />
          </div>

          <div>
            <p>In Transit</p>
            <h3>{inTransit}</h3>
          </div>
        </div>

        <div className="finance-summary-card">
          <div className="finance-summary-icon">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Delivered</p>
            <h3>{delivered}</h3>
          </div>
        </div>

      </div>

      {/* SECTION HEADING */}
      <div className="inventory-heading">
        <div>
          <h2>Tracking Records</h2>
          <p>
            Follow shipment movement and maintain the latest tracking details.
          </p>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="inventory-message success-message">
          {successMessage}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {errorMessage && (
        <div className="order-error-message">
          {errorMessage}
        </div>
      )}

      {/* ADD / UPDATE TRACKING FORM */}
      <section className="inventory-card">

        <div className="inventory-card-title">
          <Truck size={20} />

          <h3>
            {editingId ? "Update Tracking Record" : "Add New Tracking"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="inventory-form-grid">

            <div className="inventory-field">
              <input
                type="text"
                name="trackingId"
                placeholder="Tracking ID *"
                value={form.trackingId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="orderId"
                placeholder="Order ID *"
                value={form.orderId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="shipmentId"
                placeholder="Shipment ID"
                value={form.shipmentId}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="carrier"
                placeholder="Carrier Name"
                value={form.carrier}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="currentLocation"
                placeholder="Current Location"
                value={form.currentLocation}
                onChange={handleChange}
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
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
                <option value="Delayed">Delayed</option>
              </select>
            </div>

            <div className="inventory-field">
              <input
                type="date"
                name="estimatedDelivery"
                placeholder="Estimated Delivery"
                value={form.estimatedDelivery}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="notes"
                placeholder="Additional Notes"
                value={form.notes}
                onChange={handleChange}
              />
            </div>

          </div>

          <div className="inventory-form-buttons">

            <button type="submit" className="inventory-submit-button">
              <Plus size={17} />
              {editingId ? "Update Tracking" : "Add Tracking"}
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
      </section>

      {/* TRACKING RECORDS TABLE */}
      <section className="inventory-card products-card">

        <div className="products-header">

          <div>
            <h3>
              All Tracking Records ({filteredTrackings.length})
            </h3>

            <p>
              View and manage your tracking records.
            </p>
          </div>

          <div className="product-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search tracking records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

        </div>

        <div className="inventory-table-wrapper">

          <table className="inventory-table order-table">

            <thead>
              <tr>
                <th>TRACKING ID</th>
                <th>ORDER ID</th>
                <th>SHIPMENT ID</th>
                <th>CARRIER</th>
                <th>CURRENT LOCATION</th>
                <th>STATUS</th>
                <th>ESTIMATED DELIVERY</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="8" className="empty-table">
                    Loading tracking records...
                  </td>
                </tr>
              ) : filteredTrackings.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-table">
                    No tracking records found.
                  </td>
                </tr>
              ) : (
                filteredTrackings.map((tracking) => (
                  <tr key={tracking._id}>

                    <td>{tracking.trackingId}</td>

                    <td>{tracking.orderId}</td>

                    <td>{tracking.shipmentId || "-"}</td>

                    <td>{tracking.carrier || "-"}</td>

                    <td>{tracking.currentLocation || "-"}</td>

                    <td>
                      <span
                        className={`finance-type ${
                          tracking.status === "Delivered"
                            ? "finance-income"
                            : tracking.status === "Delayed"
                            ? "finance-expense"
                            : ""
                        }`}
                      >
                        {tracking.status}
                      </span>
                    </td>

                    <td>
                      {formatDate(tracking.estimatedDelivery)}
                    </td>

                    <td>
                      <div className="inventory-actions">

                        <button
                          type="button"
                          className="inventory-edit-button"
                          onClick={() => handleEdit(tracking)}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="inventory-delete-button"
                          onClick={() => handleDelete(tracking._id)}
                          title="Delete"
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
      </section>

    </div>
  );
}

export default TrackingManager;



