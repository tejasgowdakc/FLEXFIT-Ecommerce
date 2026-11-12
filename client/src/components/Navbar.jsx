
import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, ChevronDown, Menu, X } from "lucide-react";
import { useCart } from "../context/CartContext";

function Navbar() {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { cartItems } = useCart();

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const categories = [
    "Men's Sportswear",
    "Women's Sportswear",
    "Yoga Wear",
    "Gym Wear",
    "Running & Activewear"
  ];

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={() => setMobileOpen(false)}>
        FLEXFIT<span>.</span>
      </Link>

      <button
        className="mobile-menu-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        {mobileOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      <div className={`nav-links ${mobileOpen ? "active" : ""}`}>
        <Link to="/" onClick={() => setMobileOpen(false)}>
          Home
        </Link>

        <div
          className="category-menu"
          onMouseEnter={() => setCategoryOpen(true)}
          onMouseLeave={() => setCategoryOpen(false)}
        >
          <button
            className="category-trigger"
            onClick={() => setCategoryOpen(!categoryOpen)}
            aria-expanded={categoryOpen}
          >
            Categories <ChevronDown size={16} />
          </button>

          {categoryOpen && (
            <div className="category-dropdown">
              {categories.map((category) => (
                <Link
                  key={category}
                  to="/"
                  onClick={() => {
                    setCategoryOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  {category}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link to="/" onClick={() => setMobileOpen(false)}>
          Shop
        </Link>

        <Link to="/" onClick={() => setMobileOpen(false)}>
          About
        </Link>
      </div>

      <Link to="/cart" className="cart-link">
        <ShoppingCart size={22} />
        <span>Cart</span>
        {cartCount > 0 && (
          <span className="cart-count">{cartCount}</span>
        )}
      </Link>
    </nav>
  );
}

export default Navbar;
