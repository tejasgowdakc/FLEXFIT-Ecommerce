
const mongoose = require("mongoose");

const loginRequestSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true
  },
  approvalTokenHash: {
    type: String,
    required: true
  },
  approved: {
    type: Boolean,
    default: false
  },
  consumed: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    required: true
  }
}, { timestamps: true });

loginRequestSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("LoginRequest", loginRequestSchema);
