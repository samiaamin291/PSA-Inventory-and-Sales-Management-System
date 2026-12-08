const express = require("express");
const crypto = require("crypto");
const User = require("../models/User");

const router = express.Router();
const iterations = 310000;

function hashPassword(password, salt) {
  return new Promise((resolve, reject) => crypto.pbkdf2(password, salt, iterations, 64, "sha512", (error, key) => error ? reject(error) : resolve(key.toString("hex"))));
}

function issueToken(userId) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

router.post("/signup", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const allowedEmails = (process.env.ALLOWED_SIGNUP_EMAILS || "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  if (!allowedEmails.includes(email)) {
    return res.status(403).json({ message: "Account creation is limited to email addresses approved by the workspace owner." });
  }
  if (name.length < 2 || name.length > 80) return res.status(400).json({ message: "Enter a name between 2 and 80 characters." });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ message: "Choose a password with at least 8 characters." });
  try {
    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists. Try signing in." });
    const passwordSalt = crypto.randomBytes(16).toString("hex");
    const passwordHash = await hashPassword(password, passwordSalt);
    const user = await User.create({ name, email, passwordSalt, passwordHash });
    return res.status(201).json({ token: issueToken(String(user._id)), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists. Try signing in." });
    return res.status(500).json({ message: "We could not create your account. Please try again." });
  }
});

router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  try {
    const user = await User.findOne({ email }).select("+passwordHash +passwordSalt");
    if (!user || !crypto.timingSafeEqual(Buffer.from(await hashPassword(password, user.passwordSalt), "hex"), Buffer.from(user.passwordHash, "hex"))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    return res.json({ token: issueToken(String(user._id)), user: publicUser(user) });
  } catch {
    return res.status(500).json({ message: "We could not sign you in. Please try again." });
  }
});

router.get("/me", async (req, res) => {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  const secret = process.env.AUTH_SECRET;
  try {
    const [encoded, signature] = (token || "").split(".");
    const expected = crypto.createHmac("sha256", secret || "").update(encoded || "").digest("base64url");
    if (!encoded || !signature || signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return res.status(401).json({ message: "Please sign in." });
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (payload.exp <= Date.now()) return res.status(401).json({ message: "Your session has expired." });
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: "This account is no longer available." });
    return res.json({ user: publicUser(user) });
  } catch {
    return res.status(401).json({ message: "Please sign in." });
  }
});

module.exports = router;
