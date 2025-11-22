const cron = require("node-cron");
const User = require("./models/User");

// Run every 1 minute
cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();

    const expiredUsers = await User.find({
      isActive: true,
      expiresAt: { $lt: now },
    });

    if (expiredUsers.length > 0) {
      for (let user of expiredUsers) {
        user.isActive = false;
        user.expiresAt = null;
        await user.save();
      }

      console.log("⛔ Auto-deactivated users:", expiredUsers.length);
    }
  } catch (error) {
    console.error("Cron Error:", error);
  }
});
