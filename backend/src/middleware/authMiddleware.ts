import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { verifyToken } from "../utils/jwt";

/* ========================================
   AUTH REQUEST
======================================== */

export interface AuthRequest extends Request {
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
  next: NextFunction
) {
  try {
    const authHeader =
      req.headers.authorization;

    /* ----------------------------------------
       CHECK AUTHORIZATION HEADER
    ---------------------------------------- */

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    /* ----------------------------------------
       READ BEARER TOKEN
    ---------------------------------------- */

    const [scheme, token] =
      authHeader.split(" ");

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

    const decoded = verifyToken(token);

    /* ----------------------------------------
       VALIDATE USER ID
    ---------------------------------------- */

    if (
      !decoded ||
      typeof decoded.userId !== "number"
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid authentication token",
      });
    }

    /* ----------------------------------------
       ATTACH USER
    ---------------------------------------- */

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    /* ----------------------------------------
       CONTINUE
    ---------------------------------------- */

    next();
  } catch (error) {
    console.error(
      "Authentication error:",
      error
    );

    return res.status(401).json({
      success: false,
      message:
        "Invalid or expired token",
    });
  }
}