
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";

const defaultCategories = [
  "Men's Sportswear",
  "Women's Sportswear",
  "Yoga Wear",
  "Gym Wear",
  "Running & Activewear",
];

const brands = [
  "NIKE",
  "ADIDAS",
  "PUMA",
  "UNDER ARMOUR",
  "FLEXFIT",
  "REEBOK",
];

// Convert common Admin category names into homepage category names
const normalizeCategory = (category) => {
  const value = String(category || "").trim();

  const mappings = {
    men: "Men's Sportswear",
    "men's sportswear": "Men's Sportswear",
    "mens sportswear": "Men's Sportswear",
    women: "Women's Sportswear",
    "women's sportswear": "Women's Sportswear",
    "womens sportswear": "Women's Sportswear",
    yoga: "Yoga Wear",
    "yoga wear": "Yoga Wear",
    gym: "Gym Wear",
    "gym wear": "Gym Wear",
    running: "Running & Activewear",
    "running & activewear": "Running & Activewear",
    activewear: "Running & Activewear",
  };

  return mappings[value.toLowerCase()] || value;
};

function Home() {
  const { addToCart, cartItems } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/products"
      );

      if (!response.ok) {
        throw new Error("Unable to fetch products");
      }

      const data = await response.json();

      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
        ? data.products
        : [];

      const formattedProducts = productList.map((product) => ({
        id: product._id,
        title: product.name,
        price:
          Number(product.salePrice) > 0
            ? Number(product.salePrice)
            : Number(product.price),
        originalPrice: Number(product.price),
        image: product.image,
        images: product.images || [],
        category: normalizeCategory(product.category),
        description: product.description,
      }));

      // Include categories already present and new categories from Admin
      const databaseCategories = formattedProducts
        .map((product) => product.category)
        .filter(Boolean);

      const allCategories = [
        ...new Set([
          ...defaultCategories,
          ...databaseCategories,
        ]),
      ];

      setProducts(formattedProducts);
      setCategories(allCategories);
    } catch (err) {
      console.error("Product loading error:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const getCategoryProducts = (category) =>
    products.filter(
      (product) => product.category === category
    );

  const getCategoryId = (category) =>
    category.replace(/[^a-zA-Z0-9]/g, "");

  const scrollToCategory = (category) => {
    document.getElementById(getCategoryId(category))?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main className="ff-home">

      {/* HERO SECTION */}
      <section className="ff-hero">
        <div className="ff-hero-content">
          <span className="ff-eyebrow">
            <Zap size={16} /> PERFORMANCE MEETS STYLE
          </span>

          <h1>
            PUSH YOUR
            <br />
            <span>LIMITS.</span>
          </h1>

          <p>
            Train harder. Move better. Feel stronger.
            Discover performance wear designed for every move.
          </p>

          <div className="ff-hero-actions">
            <a href="#shop" className="ff-primary-btn">
              SHOP COLLECTION <ArrowRight size={18} />
            </a>

            <span className="ff-hero-note">
              BUILT FOR EVERY BODY.
            </span>
          </div>
        </div>

        <div className="ff-hero-side">
          <span>01 / PERFORMANCE</span>
          <span>MOVE WITHOUT LIMITS</span>
        </div>
      </section>

      {/* PROMOTION STRIP */}
      <section className="ff-promo">
        <span>NEW SEASON. NEW ENERGY.</span>
        <strong>UPGRADE YOUR WORKOUT WARDROBE</strong>
        <span>EXPLORE FLEXFIT →</span>
      </section>

      {/* CATEGORY SECTION */}
      <section className="ff-category-section" id="shop">
        <div className="ff-section-heading">
          <div>
            <span className="ff-section-label">FIND YOUR FIT</span>
            <h2>SHOP BY CATEGORY</h2>
          </div>

          <p>Find the perfect gear for your next workout.</p>
        </div>

        <div className="ff-category-list">
          {categories.map((category, index) => (
            <button
              key={category}
              className="ff-category-btn"
              onClick={() => scrollToCategory(category)}
            >
              <span>
                {String(index + 1).padStart(2, "0")}
              </span>

              {category}

              <ArrowRight size={17} />
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCT SECTION */}
      <section className="ff-products-area">
        <div className="ff-section-heading">
          <div>
            <span className="ff-section-label">OUR COLLECTION</span>
            <h2>GEAR UP & GO</h2>
          </div>

          <div className="ff-cart-status">
            <ShoppingBag size={18} />

            {cartItems.reduce(
              (total, item) => total + item.quantity,
              0
            )}{" "}
            ITEMS IN YOUR BAG
          </div>
        </div>

        {loading && (
          <p className="ff-message">Loading products...</p>
        )}

        {error && (
          <p className="ff-error">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="ff-message">
            No products available yet.
          </p>
        )}

        {!loading &&
          !error &&
          categories.map((category) => {
            const categoryProducts =
              getCategoryProducts(category);

            if (categoryProducts.length === 0) return null;

            return (
              <section
                key={category}
                id={getCategoryId(category)}
                className="ff-product-section"
              >
                <div className="ff-category-heading">
                  <h3>{category}</h3>
                  <span>
                    {categoryProducts.length} PRODUCTS
                  </span>
                </div>

                <div className="ff-product-grid">
                  {categoryProducts.map((product) => (
                    <article
                      key={product.id}
                      className="ff-product-card"
                    >
                      <Link
                        to={`/product/${product.id}`}
                        className="ff-product-image"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500";
                          }}
                        />

                        {product.originalPrice > product.price && (
                          <span className="ff-sale-badge">
                            SALE
                          </span>
                        )}
                      </Link>

                      <div className="ff-product-info">
                        <span className="ff-product-category">
                          {product.category}
                        </span>

                        <Link
                          to={`/product/${product.id}`}
                          className="ff-product-title"
                        >
                          {product.title}
                        </Link>

                        <div className="ff-product-price">
                          <strong>₹{product.price}</strong>

                          {product.originalPrice > product.price && (
                            <del>
                              ₹{product.originalPrice}
                            </del>
                          )}
                        </div>

                        <button
                          className="ff-add-btn"
                          onClick={() => addToCart(product)}
                        >
                          ADD TO CART <ShoppingBag size={16} />
                        </button>

                        <Link
                          to={`/product/${product.id}`}
                          className="ff-view-link"
                        >
                          VIEW PRODUCT <ArrowRight size={15} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
      </section>

      {/* BRAND SLIDER */}
      <section className="ff-brands-section">
        <span className="ff-section-label">
          THE WORLD OF SPORTSWEAR
        </span>

        <h2>BRANDS WE LOVE</h2>

        <div className="ff-brands-slider">
          {brands.map((brand) => (
            <div className="ff-brand-item" key={brand}>
              {brand}
            </div>
          ))}
        </div>

        <p className="ff-brands-note">
          Explore the world of performance and style.
        </p>
      </section>

      {/* BOTTOM BANNER */}
      <section className="ff-bottom-banner">
        <span>YOUR WORKOUT. YOUR RULES.</span>

        <h2>
          MAKE EVERY
          <br />
          MOVE COUNT.
        </h2>

        <a href="#shop" className="ff-primary-btn">
          EXPLORE COLLECTION <ArrowRight size={18} />
        </a>
      </section>

    </main>
  );
}
export default Home;
