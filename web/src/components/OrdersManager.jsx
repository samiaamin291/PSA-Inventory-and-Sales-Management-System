
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";

const ORDER_API = apiUrl("orders");
const PRODUCT_API = apiUrl("products");

const emptyForm = {
  customerName: "",
  customerPhone: "",
  productId: "",
  quantity: "1",
  orderDate: new Date().toISOString().slice(0, 10),
  status: "Pending",
};

function OrdersManager() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const selectedProduct = products.find(
    (product) => product._id === form.productId
  );

  const totalAmount =
    selectedProduct && Number(form.quantity) > 0
      ? Number(selectedProduct.price) * Number(form.quantity)
      : 0;

  const loadData = async () => {
    try {
      const [orderResponse, productResponse] = await Promise.all([
        apiFetch(ORDER_API),
        apiFetch(PRODUCT_API),
      ]);

      if (!orderResponse.ok || !productResponse.ok) {
        throw new Error("Could not load orders or products.");
      }

      setErrorMessage("");

      const orderData = await orderResponse.json();
      const productData = await productResponse.json();

      setOrders(Array.isArray(orderData) ? orderData : []);
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (error) {
      setErrorMessage(
        "Unable to connect to the server. Check that the backend is running."
      );
      console.error(error);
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

    if (!form.customerName.trim() || !form.productId || !form.quantity) {
      setErrorMessage("Please fill all required fields.");
      return;
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) < 1
    ) {
      setErrorMessage(
        "Quantity must be a whole number greater than zero."
      );
      return;
    }

    const orderData = {
      customerName: form.customerName.trim(),
      customerPhone: form.customerPhone.trim(),
      productId: form.productId,
      quantity: Number(form.quantity),
      orderDate: form.orderDate,
      status: form.status,
    };

    try {
      const response = await apiFetch(
        editingId ? `${ORDER_API}/${editingId}` : ORDER_API,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(orderData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save order.");
      }

      setMessage(
        editingId
          ? "Order updated successfully."
          : "Order added successfully."
      );

      resetForm();
      await loadData();
    } catch (error) {
      setErrorMessage(error.message);
      console.error(error);
    }
  };

  const handleEdit = (order) => {
    setEditingId(order._id);

    setForm({
      customerName: order.customerName || "",
      customerPhone: order.customerPhone || "",
      productId:
        typeof order.product === "object"
          ? order.product?._id || ""
          : order.product || "",
      quantity: String(order.quantity || 1),
      orderDate: order.orderDate
        ? new Date(order.orderDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      status: order.status || "Pending",
    });

    setMessage("");
    setErrorMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) {
      return;
    }

    try {
      const response = await apiFetch(`${ORDER_API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete order.");
      }

      setMessage("Order deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    return (
      order.orderId?.toLowerCase().includes(searchText) ||
      order.customerName?.toLowerCase().includes(searchText) ||
      order.productName?.toLowerCase().includes(searchText) ||
      order.status?.toLowerCase().includes(searchText)
    );
  });

  const formatCurrency = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="module-page inventory-page">
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Orders</strong>
          </div>
          <h2>Order Management</h2>
          <p>Manage customer orders, sales, and fulfillment status.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            {orders.length} Orders
          </span>
        </div>
      </div>

      <div className="inventory-heading">
        <div>
          <h2>Order Overview</h2>
          <p>Create and manage customer orders and fulfillment status.</p>
        </div>
      </div>

      {message && <div className="inventory-message">{message}</div>}

      {errorMessage && (
        <div className="order-error-message">{errorMessage}</div>
      )}

      <div className="inventory-card">
        <div className="inventory-card-title">
          <h3>{editingId ? "Edit Order" : "Create New Order"}</h3>
        </div>

        {products.length === 0 && !loading && (
          <div className="order-error-message">
            No products found. Add a product in Inventory before creating an order.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="inventory-form-grid">
            <div className="inventory-field">
              <input
                type="text"
                name="customerName"
                placeholder="Customer Name *"
                value={form.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="tel"
                name="customerPhone"
                placeholder="Customer Phone"
                value={form.customerPhone}
                onChange={handleChange}
              />
            </div>

            <div className="inventory-field">
              <select
                name="productId"
                value={form.productId}
                onChange={handleChange}
                required
                className="order-select"
              >
                <option value="">Select Product *</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} — Rs. {product.price} (Stock: {product.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="inventory-field">
              <input
                type="number"
                name="quantity"
                placeholder="Quantity *"
                min="1"
                step="1"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="date"
                name="orderDate"
                value={form.orderDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="inventory-field">
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="order-select"
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="order-total-preview">
            <span>Calculated Total Amount</span>
            <strong>{formatCurrency(totalAmount)}</strong>
          </div>

          <div className="inventory-form-buttons">
            <button
              type="submit"
              className="inventory-add-button"
              disabled={products.length === 0}
            >
              {editingId ? "Update Order" : "Add Order"}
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
            <h3>All Orders ({filteredOrders.length})</h3>
          </div>

          <input
            type="text"
            className="product-search"
            placeholder="Search orders..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table order-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>PRODUCT</th>
                <th>QUANTITY</th>
                <th>TOTAL AMOUNT</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    {search ? "No matching orders found." : "No orders found."}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td><strong>{order.orderId}</strong></td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <br />
                      {order.customerPhone || "—"}
                    </td>
                    <td>{order.productName}</td>
                    <td>{order.quantity}</td>
                    <td>{formatCurrency(order.totalAmount)}</td>
                    <td>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`order-status status-${order.status?.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <div className="inventory-actions">
                        <button
                          type="button"
                          className="edit-product-button"
                          onClick={() => handleEdit(order)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="delete-product-button"
                          onClick={() => handleDelete(order._id)}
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

export default OrdersManager;

