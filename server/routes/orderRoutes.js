
const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const protectAdmin = require("../middleware/authMiddleware");

// Simulated thank-you email trigger
const sendThankYouEmail = (customer, order) => {
  console.log("\n======================================");
  console.log("       FLEXFIT THANK-YOU EMAIL");
  console.log("======================================");
  console.log(`To: ${customer.email}`);
  console.log(`Dear ${customer.name},`);
  console.log("");
  console.log("Thank you for shopping with FLEXFIT!");
  console.log("Your order has been placed successfully.");
  console.log(`Order ID: ${order._id}`);
  console.log(`Order Amount: Rs. ${order.totalAmount}`);
  console.log("");
  console.log("We appreciate your purchase!");
  console.log("Team FLEXFIT");
  console.log("======================================\n");
};

// POST: Create a new order (Public - customer checkout)
router.post("/", async (req, res) => {
  try {
    const { customer, items, totalAmount } = req.body;

    if (
      !customer?.name ||
      !customer?.email ||
      !customer?.phone ||
      !customer?.address ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !Number.isFinite(totalAmount) ||
      totalAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid order details"
      });
    }

    // Save order in MongoDB
    const order = await Order.create({
      customer,
      items,
      totalAmount
    });

    // Trigger simulated thank-you email
    sendThankYouEmail(customer, order);

    res.status(201).json({
      success: true,
      message: "Order placed successfully! Thank you email triggered.",
      order
    });

  } catch (error) {
    console.error("Order creation error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET: Retrieve all orders (Approved admin employees only)
router.get("/", protectAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders
    });

  } catch (error) {
    console.error("Fetch orders error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve orders."
    });
  }
});
module.exports = router;
