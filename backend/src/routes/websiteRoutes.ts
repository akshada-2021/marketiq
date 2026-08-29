import express from "express";

import {
  getUserWebsites,
} from "../controllers/websiteController";

import {
  authenticate,
} from "../middleware/authMiddleware";

const router = express.Router();

/* =========================================================
   GET USER WEBSITES
========================================================= */

router.get(
  "/",
  authenticate,
  getUserWebsites,
);

export default router;