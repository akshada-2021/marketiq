import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  verifyToken,
} from "../utils/jwt";

/* ========================================
   AUTH REQUEST
======================================== */

export interface AuthRequest
  extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

/* ========================================
   AUTHENTICATE
======================================== */

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const authHeader =
      req.headers.authorization;

    /* ----------------------------------------
       CHECK AUTH HEADER
    ---------------------------------------- */

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
      });
    }

    /* ----------------------------------------
       SPLIT BEARER TOKEN
    ---------------------------------------- */

    const [
      scheme,
      token,
    ] = authHeader.split(" ");

    if (
      scheme !== "Bearer" ||
      !token
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid authorization format",
      });
    }

    /* ----------------------------------------
       VERIFY JWT
    ---------------------------------------- */

    const decoded =
      verifyToken(token);

    /* ----------------------------------------
       ATTACH USER
    ---------------------------------------- */

    req.user = decoded;

    /* ----------------------------------------
       CONTINUE
    ---------------------------------------- */

    next();
  } catch (error) {
    console.error(
      "Authentication error:",
      error,
    );

    return res.status(401).json({
      success: false,
      message:
        "Invalid or expired token",
    });
  }
}