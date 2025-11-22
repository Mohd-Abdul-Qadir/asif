export const toggleActive = async (req, res) => {
  try {
    const user = await User.findById(req.body.userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    user.isActive = !user.isActive;

    if (user.isActive) {
      // 28 days validity
      //   user.expiresAt = new Date(Date.now() + 28 * 24 * 60 * 60 * 1000);
      user.expiresAt = new Date(Date.now() + 1 * 60 * 1000);
    } else {
      user.expiresAt = null;
    }

    await user.save();

    res.json({ message: "User updated", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
