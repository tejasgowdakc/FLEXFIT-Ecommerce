
const jwt = require("jsonwebtoken");
const Employee = require("../models/Employee");

const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login to access this resource."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.employeeId || decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required."
      });
    }

    const employee = await Employee.findById(decoded.employeeId);

    if (
      !employee ||
      !employee.emailVerified ||
      employee.status !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your admin access is not approved."
      });
    }

    req.employee = employee;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please login again."
    });
  }
};
module.exports = protectAdmin;
