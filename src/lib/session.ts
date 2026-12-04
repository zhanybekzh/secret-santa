import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(secret);
}

const HOST_COOKIE = "host_session";
const SESSION_TTL = "30d";

export async function createHostSession(hostId: string) {
  const token = await new SignJWT({ hostId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(secretKey());

  const store = await cookies();
  store.set(HOST_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getHostId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(HOST_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return (payload.hostId as string) ?? null;
  } catch {
    return null;
  }
}

export async function clearHostSession() {
  const store = await cookies();
  store.delete(HOST_COOKIE);
}

function participantCookieName(roomCode: string) {
  return `p_session_${roomCode}`;
}

export async function createParticipantSession(roomCode: string, participantId: string, roomId: string) {
  const token = await new SignJWT({ participantId, roomId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(secretKey());

  const store = await cookies();
  store.set(participantCookieName(roomCode), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getParticipantId(roomCode: string): Promise<{ participantId: string; roomId: string } | null> {
  const store = await cookies();
  const token = store.get(participantCookieName(roomCode))?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return {
      participantId: payload.participantId as string,
      roomId: payload.roomId as string,
    };
  } catch {
    return null;
  }
}

const ADMIN_COOKIE = "admin_session";

export async function createAdminSession() {
  const token = await new SignJWT({ admin: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(secretKey());

  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.admin === true;
  } catch {
    return false;
  }
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
