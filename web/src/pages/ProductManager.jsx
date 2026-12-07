import { useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../api";

const API_URL = apiUrl("products");

function ProductManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "",
    description: "",
  });

  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Load products
  const loadProducts = async () => {
    try {
      const response = await apiFetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load products.");
      }

      const data = await response.json();
      setProducts(data);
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
    loadProducts();
  }, []);

  // Input change
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add / Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name ||
      !form.category ||
      form.price === "" ||
      form.quantity === ""
    ) {
      setMessage("Please fill all required fields.");
      return;
    }

    try {
      const productData = {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        quantity: Number(form.quantity),
        description: form.description,
      };

      let response;

      if (editingId) {
        response = await apiFetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        });
      } else {
        response = await apiFetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      if (editingId) {
        setMessage("Product updated successfully.");
      } else {
        setMessage("Product added successfully.");
      }

      setForm({
        name: "",
        category: "",
        price: "",
        quantity: "",
        description: "",
      });

      setEditingId(null);

      await loadProducts();
    } catch (error) {
      setMessage(error.message);
      console.error(error);
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      category: product.category || "",
      price: product.price ?? "",
      quantity: product.quantity ?? "",
      description: product.description || "",
    });

    setMessage("");
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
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
        throw new Error(data.message || "Failed to delete product.");
      }

      setMessage("Product deleted successfully.");

      if (editingId === id) {
        setEditingId(null);

        setForm({
          name: "",
          category: "",
          price: "",
          quantity: "",
          description: "",
        });
      }

      await loadProducts();
    } catch (error) {
      setMessage(error.message);
      console.error(error);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);

    setForm({
      name: "",
      category: "",
      price: "",
      quantity: "",
      description: "",
    });

    setMessage("");
  };

  // Search
  const filteredProducts = products.filter((product) => {
    const text = search.toLowerCase();

    return (
      product.name?.toLowerCase().includes(text) ||
      product.category?.toLowerCase().includes(text) ||
      product.productId?.toLowerCase().includes(text)
    );
  });

  return (
    <div className="module-page inventory-page">

      {/* Breadcrumb */}
      <div className="module-toolbar">
        <div>
          <div className="breadcrumb">
            Page <span>/</span> <strong>Inventory</strong>
          </div>

          <h2>Inventory</h2>

          <p>Welcome to inventory management.</p>
        </div>

        <div className="inventory-toolbar-right">
          <span className="inventory-count">
            {products.length} Products
          </span>
        </div>
      </div>

      {/* Page heading */}
      <div className="inventory-heading">
        <div>
          <h2>Inventory Management</h2>
          <p>Manage your products and stock.</p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className="inventory-message">
          {message}
        </div>
      )}

      {/* Add Product Card */}
      <div className="inventory-card">

        <div className="inventory-card-title">
          <h3>
            {editingId ? "Edit Product" : "Add New Product"}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="inventory-form-grid">

            {/* Product Name */}
            <div className="inventory-field">
              <input
                type="text"
                name="name"
                placeholder="Product Name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            {/* Category */}
            <div className="inventory-field">
              <input
                type="text"
                name="category"
                placeholder="Category"
                value={form.category}
                onChange={handleChange}
              />
            </div>

            {/* Price */}
            <div className="inventory-field">
              <input
                type="number"
                name="price"
                placeholder="Price"
                min="0"
                value={form.price}
                onChange={handleChange}
              />
            </div>

            {/* Quantity */}
            <div className="inventory-field">
              <input
                type="number"
                name="quantity"
                placeholder="Quantity"
                min="0"
                value={form.quantity}
                onChange={handleChange}
              />
            </div>

          </div>

          {/* Description */}
          <div className="inventory-field inventory-description">
            <textarea
              name="description"
              placeholder="Product Description"
              value={form.description}
              onChange={handleChange}
              rows="3"
            ></textarea>
          </div>

          {/* Buttons */}
          <div className="inventory-form-buttons">

            <button type="submit" className="inventory-add-button">
              {editingId ? "Update Product" : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                className="inventory-cancel-button"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Products Card */}
      <div className="inventory-card products-card">

        <div className="products-header">

          <div>
            <h3>All Products ({filteredProducts.length})</h3>
          </div>

          <div>
            <input
              type="text"
              className="product-search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

        </div>

        {/* Table */}
        <div className="inventory-table-wrapper">

          <table className="inventory-table">

            <thead>
              <tr>
                <th>PRODUCT ID</th>
                <th>PRODUCT NAME</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STOCK</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="inventory-empty">
                    {search
                      ? "No matching products found."
                      : "No products found."}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product._id}>

                    <td>
                      {product.productId}
                    </td>

                    <td>
                      <strong>{product.name}</strong>
                    </td>

                    <td>
                      {product.category}
                    </td>

                    <td>
                      ${Number(product.price).toFixed(2)}
                    </td>

                    <td>
                      <span
                        className={
                          product.quantity <= 5
                            ? "stock-low"
                            : "stock-good"
                        }
                      >
                        {product.quantity}
                      </span>
                    </td>

                    <td>
                      <div className="inventory-actions">

                        <button
                          type="button"
                          className="edit-product-button"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-product-button"
                          onClick={() => handleDelete(product._id)}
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

export default ProductManager;
