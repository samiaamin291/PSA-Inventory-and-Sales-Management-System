const crypto = require("crypto");

module.exports = function requireAuth(req, res, next) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return res.status(401).json({ message: "Please sign in to continue." });

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
  const expected = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) {
    return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (payload.exp <= Date.now()) return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
  }
};
