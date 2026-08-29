import jwt, {
  type Secret,
  type SignOptions,
} from "jsonwebtoken";

/* =========================================================
   JWT SECRET
========================================================= */

const JWT_SECRET: Secret = (() => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }

  return secret;
})();

/* =========================================================
   TOKEN PAYLOAD
========================================================= */

export interface AuthTokenPayload {
  userId: number;
  email: string;
  role: string;
}

/* =========================================================
   GENERATE TOKEN
========================================================= */

export function generateToken(
  payload: AuthTokenPayload,
): string {
  const options: SignOptions = {
    expiresIn: "7d",
  };

  return jwt.sign(
    payload,
    JWT_SECRET,
    options,
  );
}

/* =========================================================
   VERIFY TOKEN
========================================================= */

export function verifyToken(
  token: string,
): AuthTokenPayload {
  const decoded = jwt.verify(
    token,
    JWT_SECRET,
  );

  if (
    typeof decoded !== "object" ||
    decoded === null
  ) {
    throw new Error(
      "Invalid JWT payload",
    );
  }

  const payload = decoded as Record<
    string,
    unknown
  >;

  if (
    typeof payload.userId !== "number" ||
    typeof payload.email !== "string" ||
    typeof payload.role !== "string"
  ) {
    throw new Error(
      "Invalid JWT payload structure",
    );
  }

  return {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
  };
}