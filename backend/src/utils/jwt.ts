import jwt from "jsonwebtoken";

const JWT_SECRET: string = process.env.JWT_SECRET || "";

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined");
}

export interface AuthTokenPayload {
  userId: number;
  email: string;
  role: string;
}

export function generateToken(
  payload: AuthTokenPayload
): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyToken(
  token: string
): AuthTokenPayload {
  const decoded = jwt.verify(token, JWT_SECRET);

  return decoded as AuthTokenPayload;
}