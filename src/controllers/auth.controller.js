const { users } = require("../data/store");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sendOTPEmail = require("../utils/sendOTPEmail");

// ================== REGISTER ==================
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  // validation
  if (!name || !email  || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // check email
  const exists = users.find(u => u.email === email);
  if (exists) {
    return res.status(409).json({ message: "User already exists" });
  }

  // hash password
  const hashed = bcrypt.hashSync(password, 10);

  // generate OTP 6 digits
  const otp = Math.floor(100000 + Math.random() * 900000);

  // create user | admin object
  const user = {
    id: users.length + 1,
    name,
    email,
    password: hashed,
    role: email === "motexas10@gmail.com" ? "admin" : "user", // إيميلك هو الأدمن
    verified: false,
    otp,
    otpExpires: Date.now() + 5 * 60 * 1000 // 10 دقائق صلاحية OTP
  };

  users.push(user);

  // send OTP email
  try {
    await sendOTPEmail(email, otp);
  } catch (error) {
    return res.status(500).json({ message: "Failed to send OTP email" });
  }

  res.status(201).json({
    message: "Registered successfully. Check your email for OTP",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

// ================== VERIFY OTP ==================
exports.verifyOTP = (req, res) => {
  const { email, otp } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.otp !== Number(otp)) return res.status(400).json({ message: "Invalid OTP" });
  if (Date.now() > user.otpExpires) return res.status(400).json({ message: "OTP expired" });

  user.verified = true;
  delete user.otp;
  delete user.otpExpires;

  res.json({ message: "Account verified successfully ✅" });
};

// ================== LOGIN ==================
exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // check verified
  if (!user.verified) {
    return res.status(403).json({ message: "Please verify your email first" });
  }

  const ok = bcrypt.compareSync(password, user.password);
  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({ token });
};