
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ShoppingCart,
  Minus,
  Plus,
  ArrowLeft,
  Check,
  Package,
  RefreshCw
} from "lucide-react";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setSelectedImage("");
        setQuantity(1);
        setMessage("");

        const response = await fetch(
          `http://localhost:5000/api/products/${id}`
        );

        const data = await response.json();

        if (!response.ok || !data.product) {
          throw new Error(data.message || "Product not found");
        }

        const item = data.product;

        // Collect all unique product images
        const productImages = [
          item.image,
          ...(Array.isArray(item.images) ? item.images : [])
        ].filter(
          (image, index, array) =>
            typeof image === "string" &&
            image.trim() !== "" &&
            array.indexOf(image) === index
        );

        const formattedProduct = {
          id: item._id,
          title: item.name,
          price:
            item.salePrice > 0
              ? item.salePrice
              : item.price,
          originalPrice: item.price,
          category:
            item.category === "Men"
              ? "Men's Sportswear"
              : item.category,
          image: productImages[0] || "",
          images: productImages,
          description: item.description
        };

        setProduct(formattedProduct);
        setSelectedImage(formattedProduct.image);

      } catch (err) {
        console.error("Product loading error:", err);
        setError(err.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    setMessage(`${quantity} item(s) added to your cart!`);
  };

  if (loading) {
    return (
      <div className="pd-message">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pd-message">
        <h2>Product Not Found</h2>
        <p>{error}</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <main className="pd-page">

      <Link to="/" className="pd-back">
        <ArrowLeft size={17} />
        Continue Shopping
      </Link>

      <div className="pd-layout">

        {/* PRODUCT IMAGE GALLERY */}
        <section className="pd-gallery">

          <div className="pd-main-image">
            <img
              key={selectedImage}
              src={selectedImage || product.image}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = product.image;
              }}
            />
          </div>

          {/* IMAGE THUMBNAILS */}
          {product.images.length > 1 && (
            <div className="pd-thumbnails">
              {product.images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={
                    selectedImage === image
                      ? "pd-thumbnail active"
                      : "pd-thumbnail"
                  }
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={selectedImage === image}
                >
                  <img
                    src={image}
                    alt={`${product.title} view ${index + 1}`}
                    onError={(e) => {
                      e.currentTarget.style.opacity = "0.3";
                    }}
                  />
                </button>
              ))}
            </div>
          )}

        </section>

        {/* PRODUCT INFORMATION */}
        <section className="pd-information">

          <span className="pd-category">
            {product.category}
          </span>

          <h1>{product.title}</h1>

          <p className="pd-description">
            {product.description}
          </p>

          <div className="pd-price">
            <strong>₹{product.price}</strong>

            {product.originalPrice > product.price && (
              <>
                <del>₹{product.originalPrice}</del>

                <span className="pd-discount">
                  {Math.round(
                    ((product.originalPrice - product.price) /
                      product.originalPrice) * 100
                  )}% OFF
                </span>
              </>
            )}
          </div>

          <div className="pd-divider" />

          <h3>SELECT QUANTITY</h3>

          <div className="pd-quantity">

            <button
              type="button"
              onClick={() =>
                setQuantity((previous) =>
                  Math.max(1, previous - 1)
                )
              }
              aria-label="Decrease quantity"
            >
              <Minus size={16} />
            </button>

            <span>{quantity}</span>

            <button
              type="button"
              onClick={() =>
                setQuantity((previous) => previous + 1)
              }
              aria-label="Increase quantity"
            >
              <Plus size={16} />
            </button>

          </div>

          <div className="pd-total">
            <span>Total Price</span>
            <strong>
              ₹{product.price * quantity}
            </strong>
          </div>

          <button
            type="button"
            className="pd-add-button"
            onClick={handleAddToCart}
          >
            <ShoppingCart size={19} />
            ADD TO CART
          </button>

          {message && (
            <p className="pd-success">
              <Check size={17} />
              {message}
            </p>
          )}

          <div className="pd-benefits">
            <p>
              <Package size={17} />
              Comfortable performance wear
            </p>

            <p>
              <Check size={17} />
              Designed for active lifestyles
            </p>

            <p>
              <RefreshCw size={17} />
              FLEXFIT quality and style
            </p>
          </div>

        </section>
      </div>
    </main>
  );
}

export default ProductDetails;
