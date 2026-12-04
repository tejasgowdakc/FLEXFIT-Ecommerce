
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const Employee = require("../models/Employee");

router.use(express.urlencoded({ extended: false }));

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD
  }
});

const hashValue = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

// 1. Employee registration and OTP email
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    if (
      !process.env.SMTP_EMAIL ||
      !process.env.SMTP_APP_PASSWORD ||
      !process.env.OWNER_EMAIL ||
      !process.env.JWT_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Email or authentication settings are missing in .env."
      });
    }

    const existingEmployee = await Employee.findOne({
      email: cleanEmail
    });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered. Please login or contact the owner."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const otp = crypto.randomInt(100000, 1000000).toString();

    const employee = await Employee.create({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      otpHash: hashValue(otp),
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    await transporter.sendMail({
      from: process.env.SMTP_EMAIL,
      to: cleanEmail,
      subject: "FLEXFIT - Verify your email",
      html: `
        <h2>Welcome to FLEXFIT</h2>
        <p>Your email verification OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP expires in 10 minutes.</p>
        <p>If you did not register, please ignore this email.</p>
      `
    });

    res.status(201).json({
      success: true,
      message: "Registration successful. Please check your email for the OTP.",
      email: employee.email
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    res.status(500).json({
      success: false,
      message: "Registration failed. Please check your email settings and try again."
    });
  }
});

// 2. Verify employee email using OTP
router.post("/verify-email", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required."
      });
    }

    const employee = await Employee.findOne({
      email: email.trim().toLowerCase()
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee account not found."
      });
    }

    if (employee.emailVerified) {
      return res.json({
        success: true,
        message: "Email is already verified."
      });
    }

    if (
      !employee.otpHash ||
      !employee.otpExpiresAt ||
      employee.otpExpiresAt <= new Date() ||
      hashValue(String(otp)) !== employee.otpHash
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP."
      });
    }

    employee.emailVerified = true;
    employee.otpHash = null;
    employee.otpExpiresAt = null;
    await employee.save();

    const approvalToken = crypto.randomBytes(32).toString("hex");

    employee.approvalTokenHash = hashValue(approvalToken);
    employee.approvalExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await employee.save();

    const serverUrl = process.env.SERVER_URL || "http://localhost:5000";
    const approvalUrl =
      `${serverUrl}/api/auth/review-request?token=${approvalToken}`;

    await transporter.sendMail({
      from: process.env.SMTP_EMAIL,
      to: process.env.OWNER_EMAIL,
      subject: "FLEXFIT - New Employee Access Request",
      html: `
        <h2>New FLEXFIT Admin Access Request</h2>
        <p>An employee has verified their email and is requesting dashboard access.</p>
        <p><b>Name:</b> ${escapeHtml(employee.name)}</p>
        <p><b>Email:</b> ${escapeHtml(employee.email)}</p>
        <p>Please verify whether this person is an employee of your company.</p>
        <a href="${approvalUrl}">Review Employee Request</a>
        <p>This approval link expires in 24 hours.</p>
      `
    });

    res.json({
      success: true,
      message: "Email verified! Your access request has been sent to the owner. Please wait for approval."
    });

  } catch (error) {
    console.error("OTP verification error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not verify email or send approval request."
    });
  }
});

// 3. Owner opens the approval email link
router.get("/review-request", async (req, res) => {
  const token = String(req.query.token || "");

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).send("Invalid approval link.");
  }

  const employee = await Employee.findOne({
    approvalTokenHash: hashValue(token),
    emailVerified: true,
    status: "pending",
    approvalExpiresAt: { $gt: new Date() }
  });

  if (!employee) {
    return res.status(400).send("This request is invalid, expired, or already reviewed.");
  }

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>FLEXFIT Employee Approval</title>
      </head>
      <body style="font-family:Arial;text-align:center;padding:40px">
        <h2>FLEXFIT Employee Access Request</h2>
        <p><b>Name:</b> ${escapeHtml(employee.name)}</p>
        <p><b>Email:</b> ${escapeHtml(employee.email)}</p>
        <p>Do you recognize this employee?</p>

        <form method="POST" action="/api/auth/review-request">
          <input type="hidden" name="token" value="${token}">
          <button name="decision" value="approve"
            style="padding:12px 22px;background:green;color:white;border:0;cursor:pointer">
            Approve
          </button>
          <button name="decision" value="reject"
            style="padding:12px 22px;background:#b00020;color:white;border:0;cursor:pointer">
            Reject
          </button>
        </form>
      </body>
    </html>
  `);
});

// 4. Owner approves or rejects employee
router.post("/review-request", async (req, res) => {
  try {
    const { token, decision } = req.body;

    if (
      !token ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      !["approve", "reject"].includes(decision)
    ) {
      return res.status(400).send("Invalid request.");
    }

    const employee = await Employee.findOne({
      approvalTokenHash: hashValue(token),
      emailVerified: true,
      status: "pending",
      approvalExpiresAt: { $gt: new Date() }
    });

    if (!employee) {
      return res.status(400).send("This request is invalid, expired, or already reviewed.");
    }

    employee.status = decision === "approve" ? "approved" : "rejected";
    employee.approvalTokenHash = null;
    employee.approvalExpiresAt = null;
    await employee.save();

    await transporter.sendMail({
      from: process.env.SMTP_EMAIL,
      to: employee.email,
      subject: "FLEXFIT - Admin Access Request Update",
      html: decision === "approve"
        ? "<h2>Your FLEXFIT admin access has been approved!</h2><p>You can now log in.</p>"
        : "<h2>Your FLEXFIT admin access request was rejected.</h2><p>Please contact the owner if you have questions.</p>"
    });

    res.send(
      decision === "approve"
        ? "<h2>Employee approved successfully!</h2>"
        : "<h2>Employee request rejected.</h2>"
    );

  } catch (error) {
    console.error("Owner review error:", error.message);
    res.status(500).send("Could not process this request.");
  }
});

// 5. Employee login - approved employees only
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const employee = await Employee.findOne({
      email: email.trim().toLowerCase()
    });

    if (!employee || !(await bcrypt.compare(password, employee.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!employee.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in."
      });
    }

    if (employee.status === "pending") {
      return res.status(403).json({
        success: false,
        message: "Your account is waiting for owner approval."
      });
    }

    if (employee.status === "rejected") {
      return res.status(403).json({
        success: false,
        message: "Your admin access request was rejected."
      });
    }

    const authToken = jwt.sign(
      {
        employeeId: employee._id,
        email: employee.email,
        role: "admin"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful.",
      token: authToken,
      employee: {
        name: employee.name,
        email: employee.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
});

module.exports = router;
