
import { Link } from "react-router-dom";

function OrderSuccess() {
  const order = JSON.parse(
    localStorage.getItem("flexfit-last-order") || "null"
  );

  return (
    <div style={{textAlign:"center", padding:50}}>
      <h1>Order Placed Successfully!</h1>
      <h2>Thank you for shopping with FLEXFIT!</h2>

      {order && (
        <>
          <p>Customer: {order.customer.name}</p>
          <p>Email: {order.customer.email}</p>
          <p>Total: ₹{order.total}</p>
          <p>Order Date: {order.date}</p>
        </>
      )}

      <Link to="/">Continue Shopping</Link>
    </div>
  );
}
export default OrderSuccess;
