import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  verifyToken,
  type AuthTokenPayload,
} from "../utils/jwt";

/* =========================================================
   AUTHENTICATED REQUEST
========================================================= */

export interface AuthRequest
  extends Request {
  user?: AuthTokenPayload;
}

/* =========================================================
   AUTHENTICATE
========================================================= */

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  try {
    const authorization =
      req.headers.authorization;

    if (!authorization) {
      res.status(401).json({
        success: false,
        message:
          "Authentication required",
      });

      return;
    }

    if (
      !authorization.startsWith(
        "Bearer ",
      )
    ) {
      res.status(401).json({
        success: false,
        message:
          "Invalid authorization format",
      });

      return;
    }

    const token =
      authorization.substring(7).trim();

    if (!token) {
      res.status(401).json({
        success: false,
        message:
          "Authentication token is missing",
      });

      return;
    }

    const decoded =
      verifyToken(token);

    req.user = decoded;

    next();
  } catch (error) {
    console.error(
      "Authentication error:",
      error,
    );

    if (
      error instanceof Error &&
      error.name === "TokenExpiredError"
    ) {
      res.status(401).json({
        success: false,
        message:
          "Authentication token has expired. Please login again.",
      });

      return;
    }

    res.status(401).json({
      success: false,
      message:
        "Invalid authentication token",
    });
  }
}