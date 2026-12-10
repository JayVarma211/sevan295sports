import { jwtVerify, SignJWT } from "jose";

import type { AuthUser } from "../types.js";

const encoder = new TextEncoder();

export async function signToken(secret: string, user: AuthUser): Promise<string> {
  return new SignJWT({ email: user.email, name: user.name, roles: user.roles })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encoder.encode(secret));
}

export async function verifyToken(secret: string, token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, encoder.encode(secret));
  const roles = Array.isArray(payload.roles) ? payload.roles.map((role) => String(role)) : [];

  return {
    id: String(payload.sub),
    email: String(payload.email),
    name: String(payload.name),
    roles,
  };
}
