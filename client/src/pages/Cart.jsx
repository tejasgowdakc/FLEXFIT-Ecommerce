
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    decreaseQuantity,
    addToCart,
    totalPrice
  } = useCart();

  return (
    <div style={{ padding: "40px" }}>
      <h1 style={{ textAlign: "center" }}>
        Your Shopping Cart
      </h1>

      <p style={{ textAlign: "center" }}>
        Products in cart: {cartItems.length}
      </p>

      {cartItems.length === 0 ? (
        <div style={{ textAlign: "center" }}>
          <p>Your cart is currently empty.</p>
          <Link to="/">Continue Shopping</Link>
        </div>
      ) : (
        <>
          {cartItems.map((item) => (
            <div
              key={item.id}
              style={{
                borderBottom: "1px solid #ddd",
                padding: "20px",
                margin: "10px 5%"
              }}
            >
              <h3>{item.title}</h3>

              <p>Price: ₹{item.price}</p>

              <p>Subtotal: ₹{item.price * item.quantity}</p>

              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "15px"
              }}>
                <button
                  onClick={() => decreaseQuantity(item.id)}
                >
                  −
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() => addToCart(item)}
                >
                  +
                </button>
              </div>

              <br />

              <button
                onClick={() => removeFromCart(item.id)}
                style={{
                  backgroundColor: "red",
                  color: "white",
                  padding: "10px",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                Remove Product
              </button>
            </div>
          ))}

          <h2 style={{ textAlign: "right" }}>
            Total: ₹{totalPrice}
          </h2>

          <div style={{ textAlign: "right" }}>
            <Link to="/checkout">
              <button>Proceed to Checkout</button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
export default Cart;
