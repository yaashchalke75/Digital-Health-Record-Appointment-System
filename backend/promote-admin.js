// One-shot seed: ensure an admin account exists.
// Usage: node promote-admin.js
//
// REQUIRES these env vars (put them in backend/.env or pass inline):
//   ADMIN_EMAIL=your@email.com
//   ADMIN_PASSWORD=YourStrongPassword
//   ADMIN_NAME="Your Name"
//
// Never hardcode admin credentials in this file — .env is git-ignored for a reason.

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const EMAIL = (process.env.ADMIN_EMAIL || "").toLowerCase();
const PASSWORD = process.env.ADMIN_PASSWORD || "";
const NAME = process.env.ADMIN_NAME || "Admin";

if (!EMAIL || !PASSWORD) {
  console.error(
    "\x1b[31mADMIN_EMAIL and ADMIN_PASSWORD must be set (in backend/.env or on the command line).\x1b[0m"
  );
  process.exit(1);
}

(async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set in .env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Target admin:", EMAIL);

  let user = await User.findOne({ email: EMAIL });

  if (!user) {
    user = await User.create({ name: NAME, email: EMAIL, password: PASSWORD, role: "admin" });
    console.log(`Created new admin user: ${EMAIL} (id=${user._id})`);
  } else {
    if (user.role !== "admin") {
      user.role = "admin";
      await user.save();
      console.log(`Promoted existing user to admin: ${EMAIL}`);
    } else {
      console.log(`User is already admin: ${EMAIL}`);
    }
    if (process.env.RESET_PASSWORD === "true") {
      user.password = PASSWORD;
      await user.save();
      console.log(`Reset password to ADMIN_PASSWORD.`);
    } else {
      console.log(`(password left as-is. Set RESET_PASSWORD=true to overwrite.)`);
    }
  }

  await mongoose.disconnect();
  console.log("Done.");
})().catch(async (e) => {
  console.error(e);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
