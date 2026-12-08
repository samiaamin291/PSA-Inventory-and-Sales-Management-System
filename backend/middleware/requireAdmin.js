const User = require("../models/User");

const adminEmails = () => new Set(
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
);

module.exports = async function requireAdmin(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("email");
    if (!user) return res.status(401).json({ message: "Please sign in to continue." });
    if (!adminEmails().has(user.email.toLowerCase())) {
      return res.status(403).json({ message: "Only a workspace administrator can change these settings." });
    }
    return next();
  } catch {
    return res.status(500).json({ message: "We could not check your permissions. Please try again." });
  }
};
