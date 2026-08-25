import { Router } from "express";

import {
  authenticate,
  AuthRequest,
} from "../middleware/authMiddleware";

const router = Router();

router.get(
  "/profile",
  authenticate,
  (req: AuthRequest, res) => {
    return res.status(200).json({
      success: true,
      message:
        "Protected route accessed successfully",
      user: req.user,
    });
  },
);

export default router;