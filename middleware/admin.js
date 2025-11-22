function adminMiddleware(req, res, next) {
  if (!req.userDoc) return res.status(401).json({ message: "Unauthorized" });
  if (req.userDoc.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

module.exports = adminMiddleware;
