
import { useEffect, useState } from "react";

const API = "http://localhost:5000";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  salePrice: "",
  category: "",
  brand: "FLEXFIT",
  image: "",
  imagesText: "",
  stock: 10
};

function Admin() {
  const [token, setToken] = useState(
    localStorage.getItem("adminToken") || ""
  );

  const [screen, setScreen] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Logout
  const logout = () => {
    localStorage.removeItem("adminToken");
    setToken("");
    setProducts([]);
    setOrders([]);
    setPassword("");
    setForm(emptyForm);
    setEditingId(null);
    setScreen("login");
    setMessage("Logged out successfully.");
  };

  // Employee registration
  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(data.message);
      setScreen("verify");
      setPassword("");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Verify email OTP
  const handleVerify = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/auth/verify-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          otp
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      setMessage(data.message);
      setOtp("");
      setScreen("login");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Employee login
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      localStorage.setItem("adminToken", data.token);
      setToken(data.token);
      setPassword("");
      setMessage("Welcome to FLEXFIT Admin Dashboard!");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch dashboard data
  const fetchData = async (authToken) => {
    try {
      const headers = {
        Authorization: `Bearer ${authToken}`
      };

      const [productRes, orderRes] = await Promise.all([
        fetch(`${API}/api/products`, { headers }),
        fetch(`${API}/api/orders`, { headers })
      ]);

      const productData = await productRes.json();
      const orderData = await orderRes.json();

      if (!productRes.ok || !orderRes.ok) {
        if (
          productRes.status === 401 ||
          productRes.status === 403 ||
          orderRes.status === 401 ||
          orderRes.status === 403
        ) {
          logout();
          throw new Error("Session expired. Please login again.");
        }

        throw new Error("Unable to load dashboard data.");
      }

      setProducts(productData.products || []);
      setOrders(orderData.orders || []);

    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData(token);
    }
  }, [token]);

  // Product form changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update product with multiple images
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const additionalImages = form.imagesText
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean);

      const allImages = [
        ...new Set([
          form.image.trim(),
          ...additionalImages
        ])
      ];

      const url = editingId
        ? `${API}/api/products/${editingId}`
        : `${API}/api/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          salePrice: Number(form.salePrice || 0),
          category: form.category,
          brand: form.brand,
          image: form.image.trim(),
          images: allImages,
          stock: Number(form.stock)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product operation failed.");
      }

      setMessage(
        editingId
          ? "Product updated successfully with multiple images!"
          : "Product added successfully with multiple images!"
      );

      setForm(emptyForm);
      setEditingId(null);

      await fetchData(token);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Edit product
  const editProduct = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      salePrice: product.salePrice || 0,
      category: product.category || "",
      brand: product.brand || "FLEXFIT",
      image: product.image || "",
      imagesText: (product.images || [])
        .filter((url) => url !== product.image)
        .join("\n"),
      stock: product.stock ?? 10
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete product
  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      setMessage("Product deleted successfully!");
      await fetchData(token);

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  // Registration, OTP and login screens
  if (!token) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginForm}>
          <h1 style={{ textAlign: "center" }}>FLEXFIT</h1>

          <h2 style={{ textAlign: "center" }}>
            {screen === "register"
              ? "Employee Registration"
              : screen === "verify"
                ? "Verify Your Email"
                : "Admin Login"}
          </h2>

          <p style={{ textAlign: "center" }}>
            {screen === "register"
              ? "Create your employee account."
              : screen === "verify"
                ? `Enter the OTP sent to ${email}`
                : "Login to manage your store."}
          </p>

          {message && (
            <p style={styles.message}>{message}</p>
          )}

          {screen === "register" && (
            <form onSubmit={handleRegister} style={styles.form}>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={styles.input}
              />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={styles.input}
              />

              <input
                type="password"
                placeholder="Create Password (minimum 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                style={styles.input}
              />

              <button
                type="submit"
                disabled={loading}
                style={styles.button}
              >
                {loading ? "Registering..." : "Register"}
              </button>
            </form>
          )}

          {screen === "verify" && (
            <form onSubmit={handleVerify} style={styles.form}>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                maxLength={6}
                required
                style={styles.input}
              />

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                style={styles.button}
              >
                {loading ? "Verifying..." : "Verify Email"}
              </button>
            </form>
          )}

          {screen === "login" && (
            <form onSubmit={handleLogin} style={styles.form}>
              <input
                type="email"
                placeholder="Employee Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={styles.input}
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={styles.input}
              />

              <button
                type="submit"
                disabled={loading}
                style={styles.button}
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
          )}

          <div style={{ textAlign: "center", marginTop: "12px" }}>
            {screen === "login" && (
              <p>
                Not registered?{" "}
                <button
                  type="button"
                  style={styles.link}
                  onClick={() => {
                    setScreen("register");
                    setMessage("");
                  }}
                >
                  Create Employee Account
                </button>
              </p>
            )}

            {screen === "register" && (
              <p>
                Already registered?{" "}
                <button
                  type="button"
                  style={styles.link}
                  onClick={() => {
                    setScreen("login");
                    setMessage("");
                  }}
                >
                  Login
                </button>
              </p>
            )}

            {screen === "verify" && (
              <button
                type="button"
                style={styles.link}
                onClick={() => {
                  setScreen("register");
                  setMessage("");
                }}
              >
                Back to Registration
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1>FLEXFIT Admin Dashboard</h1>
          <p>Manage products and customer orders.</p>
        </div>

        <button onClick={logout} style={styles.logout}>
          Logout
        </button>
      </div>

      {message && <p style={styles.message}>{message}</p>}

      <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <textarea
          name="description"
          placeholder="Product Description"
          value={form.description}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          name="price"
          type="number"
          min="0"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          name="salePrice"
          type="number"
          min="0"
          placeholder="Sale Price"
          value={form.salePrice}
          onChange={handleChange}
          style={styles.input}
        />

        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <input
          name="brand"
          placeholder="Brand"
          value={form.brand}
          onChange={handleChange}
          style={styles.input}
        />

        <label style={styles.fieldLabel}>
          Main Product Image URL
        </label>

        <input
          name="image"
          type="url"
          placeholder="Paste main product image URL"
          value={form.image}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <label style={styles.fieldLabel}>
          Additional Product Images
        </label>

        <textarea
          name="imagesText"
          placeholder={"Paste additional image URLs here.\nUse one image URL per line."}
          value={form.imagesText}
          onChange={handleChange}
          rows={6}
          style={styles.input}
        />

        <p style={styles.hint}>
          Add different views of the same product, such as front,
          back, side and fabric details. The main image is included
          automatically.
        </p>

        <button
          type="submit"
          disabled={loading}
          style={styles.button}
        >
          {loading
            ? "Saving..."
            : editingId
              ? "Update Product"
              : "Add Product"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            style={styles.cancel}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <hr />

      <h2>Product Management ({products.length})</h2>

      {products.map((product) => (
        <div key={product._id} style={styles.card}>
          <img
            src={product.image}
            alt={product.name}
            style={styles.image}
          />

          <div style={{ flex: 1 }}>
            <h3>{product.name}</h3>
            <p>Category: {product.category}</p>
            <p>Price: ₹{product.price}</p>
            <p>Stock: {product.stock}</p>
            <p>
              Product Images: {
                Math.max(1, (product.images || []).length)
              }
            </p>
          </div>

          <button
            onClick={() => editProduct(product)}
            style={styles.button}
          >
            Edit
          </button>

          <button
            onClick={() => deleteProduct(product._id)}
            style={styles.delete}
          >
            Delete
          </button>
        </div>
      ))}

      <hr />

      <h2>Customer Orders ({orders.length})</h2>

      {orders.length === 0 ? (
        <p>No orders available.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} style={styles.card}>
            <div>
              <h3>{order.customer.name}</h3>
              <p>Email: {order.customer.email}</p>
              <p>Phone: {order.customer.phone}</p>
              <p>Address: {order.customer.address}</p>
              <p>Total: ₹{order.totalAmount}</p>
              <p>Status: {order.status}</p>
              <p>Order ID: {order._id}</p>

              <h4>Products:</h4>

              {order.items.map((item, index) => (
                <p key={item._id || index}>
                  {item.name} × {item.quantity}
                </p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "1100px",
    margin: "30px auto",
    padding: "20px",
    color: "#222"
  },

  loginContainer: {
    minHeight: "75vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px"
  },

  loginForm: {
    width: "100%",
    maxWidth: "400px",
    display: "grid",
    gap: "15px",
    padding: "30px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)"
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px"
  },

  form: {
    display: "grid",
    gap: "12px",
    marginBottom: "20px"
  },

  input: {
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "5px",
    width: "100%",
    boxSizing: "border-box"
  },

  fieldLabel: {
    fontWeight: "bold",
    marginBottom: "-5px"
  },

  hint: {
    color: "#666",
    fontSize: "13px",
    lineHeight: "1.5",
    marginTop: "-5px"
  },

  button: {
    padding: "10px 15px",
    background: "black",
    color: "white",
    border: "none",
    cursor: "pointer",
    borderRadius: "5px"
  },

  logout: {
    padding: "10px 18px",
    background: "#dc2626",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
  },

  delete: {
    padding: "10px 15px",
    background: "#dc2626",
    color: "white",
    border: "none",
    cursor: "pointer",
    borderRadius: "5px"
  },

  cancel: {
    padding: "10px",
    background: "#777",
    color: "white",
    border: "none",
    cursor: "pointer",
    borderRadius: "5px"
  },

  link: {
    background: "none",
    border: "none",
    color: "#2563eb",
    cursor: "pointer",
    textDecoration: "underline"
  },

  message: {
    color: "#2563eb",
    fontWeight: "bold",
    lineHeight: "1.5"
  },

  card: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "15px",
    padding: "15px",
    marginBottom: "15px",
    border: "1px solid #ddd",
    borderRadius: "8px"
  },

  image: {
    width: "90px",
    height: "90px",
    objectFit: "cover"
  }
};
export default Admin;
