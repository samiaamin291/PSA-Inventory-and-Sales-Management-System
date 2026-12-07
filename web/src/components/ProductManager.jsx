
import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  RefreshCw,
  Boxes,
} from "lucide-react";

const API = apiUrl("products");

const emptyForm = {
  productId: "",
  name: "",
  category: "",
  price: "",
  quantity: "",
  description: "",
};

function ProductManager() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      const response = await apiFetch(API);
      setError("");

      if (!response.ok) {
        throw new Error("Unable to load products.");
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Async API data updates are required to populate this screen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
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

    if (
      !form.productId.trim() ||
      !form.name.trim() ||
      !form.category.trim() ||
      form.price === "" ||
      form.quantity === ""
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const productData = {
      ...form,
      productId: form.productId.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
      description: form.description.trim(),
    };

    try {
      const response = await apiFetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save product.");
      }

      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (product) => {
    setForm({
      productId: product.productId || "",
      name: product.name || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
      description: product.description || "",
    });

    setEditingId(product._id);
    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await apiFetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete product.");
      }

      setMessage("Product deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredProducts = products.filter((product) =>
    [
      product.productId,
      product.name,
      product.category,
      product.description,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalStock = products.reduce(
    (total, product) => total + Number(product.quantity || 0),
    0
  );

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.price || 0) * Number(product.quantity || 0),
    0
  );

  const lowStock = products.filter(
    (product) => Number(product.quantity || 0) <= 5
  ).length;

  return (
    <div className="module-page inventory-page">

      {/* PAGE HEADER */}
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Inventory</strong>
          </div>

          <h2>Inventory Management</h2>
          <p>Manage products, stock quantities and product prices.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            <Package size={17} />
            {products.length} Products
          </span>
        </div>
      </div>

      {/* INVENTORY HEADING */}
      <div className="inventory-heading">
        <div>
          <h2>Product Catalog</h2>
          <p>Review product details, availability, and stock levels.</p>
        </div>

        <button
          type="button"
          className="inventory-add-button"
          onClick={() => {
            resetForm();
            document
              .getElementById("product-form")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* FEEDBACK */}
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

      {/* SUMMARY CARDS */}
      <section className="inventory-summary-grid">

        <div className="inventory-summary-card">
          <Package size={22} />
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div className="inventory-summary-card">
          <Boxes size={22} />
          <span>Total Stock</span>
          <strong>{totalStock}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Inventory Value</span>
          <strong>Rs. {inventoryValue.toLocaleString()}</strong>
        </div>

        <div className="inventory-summary-card">
          <span>Low Stock Products</span>
          <strong>{lowStock}</strong>
        </div>

      </section>

      {/* ADD / UPDATE PRODUCT FORM */}
      <section className="inventory-card" id="product-form">

        <div className="inventory-card-header">
          <div>
            <h3>
              {editingId ? "Update Product" : "Add New Product"}
            </h3>
            <p>Enter the product information below.</p>
          </div>

          <Package size={23} />
        </div>

        <form onSubmit={handleSubmit}>

          <div className="inventory-form-grid">

            <div className="inventory-field">
              <input
                type="text"
                name="productId"
                value={form.productId}
                onChange={handleChange}
                placeholder="Product ID *"
                required
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Product Name *"
                required
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Category *"
                required
                autoComplete="off"
              />
            </div>

            <div className="inventory-field">
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Price (Rs.) *"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="Stock Quantity *"
                min="0"
                required
              />
            </div>

            <div className="inventory-field">
              <input
                type="text"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Description"
                autoComplete="off"
              />
            </div>

          </div>

          <div className="inventory-form-buttons">

            <button type="submit" className="inventory-add-button">
              <Plus size={17} />
              {editingId ? "Update Product" : "Save Product"}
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

      {/* PRODUCT RECORDS */}
      <section className="products-card">

        <div className="products-header">

          <div>
            <h3>
              All Inventory Records ({filteredProducts.length})
            </h3>
            <p>View and manage your inventory records.</p>
          </div>

          <div className="product-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

        </div>

        <div className="inventory-table-wrapper">

          <table className="inventory-table order-table">

            <thead>
              <tr>
                <th>PRODUCT ID</th>
                <th>PRODUCT NAME</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>QUANTITY</th>
                <th>STOCK STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    {search
                      ? "No matching products found."
                      : "No products found."}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (

                  <tr key={product._id}>

                    <td>
                      <strong>{product.productId}</strong>
                    </td>

                    <td>{product.name}</td>

                    <td>{product.category}</td>

                    <td>
                      Rs. {Number(product.price || 0).toLocaleString()}
                    </td>

                    <td>{product.quantity}</td>

                    <td>
                      <span
                        className={
                          Number(product.quantity) <= 5
                            ? "stock-status low"
                            : "stock-status available"
                        }
                      >
                        {Number(product.quantity) <= 5
                          ? "Low Stock"
                          : "Available"}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">

                        <button
                          type="button"
                          className="edit-product-button"
                          onClick={() => handleEdit(product)}
                          title="Edit Product"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="delete-product-button"
                          onClick={() => handleDelete(product._id)}
                          title="Delete Product"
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

        {/* REFRESH ROW */}
        <div className="inventory-refresh-row">

          <span>
            Showing {filteredProducts.length} of {products.length} products
          </span>

          <button
            type="button"
            className="inventory-cancel-button"
            onClick={fetchProducts}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

        </div>

      </section>

      {/* INVENTORY PAGE STYLING */}
      <style>{`

        .inventory-page {
          font-size: 14px;
        }

        .inventory-page h2 {
          font-size: 22px;
          font-weight: 700;
        }

        .inventory-page h3 {
          font-size: 16px;
          font-weight: 600;
        }

        .inventory-page p,
        .inventory-page .breadcrumb,
        .inventory-page .inventory-count,
        .inventory-page .inventory-summary-card span,
        .inventory-page .inventory-refresh-row {
          font-size: 13px;
        }

        .inventory-page input,
        .inventory-page button,
        .inventory-page select {
          font-size: 14px;
        }

        .inventory-page th {
          font-size: 12px;
        }

        .inventory-page td {
          font-size: 13px;
        }

        .inventory-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }

        .inventory-summary-card {
          background: var(--card-bg, #fff);
          border: 1px solid var(--border-color, #e5e7eb);
          border-radius: 12px;
          padding: 19px;
          display: flex;
          flex-direction: column;
          gap: 9px;
          color: var(--text-color, #334155);
        }

        .inventory-summary-card strong {
          font-size: 22px;
          overflow-wrap: anywhere;
        }

        .inventory-feedback {
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 14px;
        }

        .inventory-feedback.success {
          background: #dcfce7;
          color: #166534;
        }

        .inventory-feedback.error {
          background: #fee2e2;
          color: #991b1b;
        }

        .stock-status {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .stock-status.available {
          background: #dcfce7;
          color: #166534;
        }

        .stock-status.low {
          background: #fee2e2;
          color: #b91c1c;
        }

        .inventory-refresh-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 15px 20px;
          border-top: 1px solid #e5e7eb;
          color: #64748b;
        }

        .inventory-refresh-row button {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        @media (max-width: 900px) {
          .inventory-summary-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 520px) {
          .inventory-summary-grid {
            grid-template-columns: 1fr;
          }
        }

      `}</style>

    </div>
  );
}

export default ProductManager;


