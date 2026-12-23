import { Router } from "express";
import jwt from "jsonwebtoken";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../../lib/auth.js";
import { verifyToken } from "../../middleware/auth.js";

const router = Router();

// Exchange an active BetterAuth session for a short-lived JWT for protected APIs.
router.post("/jwt", async (req, res) => {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session?.user) {
      return res.status(401).json({ success: false, message: "Not signed in" });
    }

    const secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "JWT secret is not configured" });
    }

    const token = jwt.sign(
      {
        email: session.user.email,
        id: session.user.id,
        role: (session.user as any).role || "user",
      },
      secret,
      { expiresIn: "7d" }
    );

    res.json({ success: true, token, user: session.user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not create token" });
  }
});

router.get("/me", verifyToken, (req, res) => {
  res.json({ success: true, data: req.user });
});

export default router;
