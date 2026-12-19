import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { one, q, transaction, type Row } from '@/lib/db';
import { getSecret } from '@/lib/secrets';

const scrypt = promisify(crypto.scrypt) as (pw: string, salt: Buffer | string, len: number, opts: crypto.ScryptOptions) => Promise<Buffer>;

export const CUSTOMER_COOKIE = 'am_session';
export const ADMIN_COOKIE = 'am_admin';
const MFA_COOKIE = 'am_mfa';
const ENROLL_COOKIE = 'am_enroll';

export type SessionKind = 'customer' | 'admin';
export type AuthUser = { id: number; email: string; name: string; phone: string | null; role: 'customer' | 'admin'; email_verified_at: string | null; totp_enabled: boolean; session_version: number; marketing: boolean };

export async function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(pw, salt, 64, { N: 16384, r: 8, p: 5 });
  return `scrypt-v2$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

export async function checkPassword(pw: string, stored: string) {
  const [alg, salt, hash] = String(stored).split('$');
  if (alg !== 'scrypt-v2' || !salt || !hash) return false;
  const exp = Buffer.from(hash, 'base64url');
  if (exp.length !== 64) return false;
  const got = await scrypt(pw, Buffer.from(salt, 'base64url'), 64, { N: 16384, r: 8, p: 5 });
  return crypto.timingSafeEqual(exp, got);
}

// Wyrównuje czas odpowiedzi, gdy adres e-mail nie istnieje.
export async function dummyCheck() {
  await scrypt('x', 'saltsaltsaltsalt', 64, { N: 16384, r: 8, p: 5 });
}

export function passwordProblem(pw: unknown): string | null {
  if (typeof pw !== 'string' || pw.length < 10) return 'Hasło musi mieć co najmniej 10 znaków.';
  if (pw.length > 200) return 'Hasło jest za długie.';
  return null;
}

async function jwtKey() {
  return new TextEncoder().encode(await getSecret('auth'));
}

export const mfaRequired = () => process.env.ADMIN_2FA === '1';

const cookieBase = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/' };

export async function startSession(user: Row, kind: SessionKind, remember = true) {
  if (!user.email_verified_at) throw new Error('unverified');
  if (kind === 'admin' && (user.role !== 'admin' || (mfaRequired() && !user.totp_enabled))) throw new Error('incomplete_auth');
  if (kind === 'customer' && user.role === 'admin') throw new Error('wrong_portal');
  const maxAge = kind === 'admin' ? 8 * 3600 : remember ? 30 * 86400 : 12 * 3600;
  const id = crypto.randomUUID();
  const token = await new SignJWT({ uid: String(user.id), sv: user.session_version })
    .setProtectedHeader({ alg: 'HS256' }).setJti(id).setAudience(kind)
    .setIssuedAt().setExpirationTime(Math.floor(Date.now() / 1000) + maxAge).sign(await jwtKey());
  await transaction(async ({ query }) => {
    await query('DELETE FROM account_sessions WHERE expires_at <= now()');
    await query('INSERT INTO account_sessions(id,user_id,kind,expires_at) VALUES($1,$2,$3,now()+make_interval(secs=>$4))', [id, user.id, kind, maxAge]);
  });
  const jar = await cookies();
  jar.delete(MFA_COOKIE); jar.delete(ENROLL_COOKIE);
  jar.set(kind === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE, token, { ...cookieBase, maxAge });
}

async function claims(name: string, audience: string) {
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  try {
    return (await jwtVerify(token, await jwtKey(), { algorithms: ['HS256'], audience })).payload;
  } catch {
    return null;
  }
}

export async function endSession(kind: SessionKind) {
  const jar = await cookies();
  const name = kind === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE;
  const p = await claims(name, kind);
  if (p?.jti) await q('DELETE FROM account_sessions WHERE id=$1 AND user_id=$2', [p.jti, p.uid]).catch(() => {});
  jar.delete(name);
}

async function sessionUser(kind: SessionKind): Promise<AuthUser | null> {
  const p = await claims(kind === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE, kind);
  if (!p?.jti) return null;
  try {
    return await one<AuthUser>(
      `SELECT u.id, u.email, u.name, u.phone, u.role, u.email_verified_at, u.totp_enabled, u.session_version, u.marketing
       FROM users u JOIN account_sessions s ON s.user_id=u.id
       WHERE u.id=$1 AND s.id=$2 AND s.kind=$3 AND s.expires_at>now() AND u.session_version=$4 AND u.email_verified_at IS NOT NULL
       AND (($3='admin' AND u.role='admin' AND ($5::boolean OR u.totp_enabled)) OR ($3='customer' AND u.role='customer'))`,
      [p.uid, p.jti, kind, p.sv, !mfaRequired()]
    );
  } catch {
    return null;
  }
}
export const currentUser = () => sessionUser('customer');
export const currentAdmin = () => sessionUser('admin');

// Krótkie, jednozadaniowe ciasteczka dla drugiego kroku logowania administratora.
export async function setStepCookie(kind: 'mfa' | 'enroll', userId: number | string, sv: number) {
  const token = await new SignJWT({ uid: String(userId), sv })
    .setProtectedHeader({ alg: 'HS256' }).setAudience(kind).setIssuedAt().setExpirationTime('10m').sign(await jwtKey());
  (await cookies()).set(kind === 'mfa' ? MFA_COOKIE : ENROLL_COOKIE, token, { ...cookieBase, maxAge: 600 });
}
export async function stepUser(kind: 'mfa' | 'enroll') {
  const p = await claims(kind === 'mfa' ? MFA_COOKIE : ENROLL_COOKIE, kind);
  if (!p) return null;
  return one<Row>(
    `SELECT id,email,name,role,totp_secret_enc,totp_enabled,totp_last_step,session_version,email_verified_at FROM users
     WHERE id=$1 AND session_version=$2 AND role='admin' AND email_verified_at IS NOT NULL`,
    [p.uid, p.sv]
  );
}
export async function clearStepCookies() {
  const jar = await cookies();
  jar.delete(MFA_COOKIE); jar.delete(ENROLL_COOKIE);
}

export const publicUser = (u: AuthUser | null) => u && { id: Number(u.id), email: u.email, name: u.name, phone: u.phone, marketing: u.marketing };

export async function issueEmailToken(userId: number | string, purpose: 'verify' | 'reset', hours: number) {
  const raw = crypto.randomBytes(32).toString('base64url');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  await q('INSERT INTO email_tokens (token_hash, user_id, purpose, expires_at) VALUES ($1,$2,$3, now() + make_interval(hours => $4))', [hash, userId, purpose, hours]);
  return raw;
}

// Zużywa token z e-maila (jednorazowy). Dla resetu ustawia nowe hasło; zawsze podbija session_version, więc stare sesje przestają działać.
export function confirmMailbox(raw: string, purpose: 'verify' | 'reset', passwordHash: string | null = null) {
  const hash = crypto.createHash('sha256').update(String(raw)).digest('hex');
  return transaction(async ({ first, query }) => {
    const hit = await first<Row>('UPDATE email_tokens SET used_at=now() WHERE token_hash=$1 AND purpose=$2 AND used_at IS NULL AND expires_at>now() RETURNING user_id', [hash, purpose]);
    if (!hit) return null;
    await query('UPDATE email_tokens SET used_at=now() WHERE user_id=$1 AND used_at IS NULL AND purpose=$2', [hit.user_id, purpose]);
    return first<Row>(
      `UPDATE users SET email_verified_at=coalesce(email_verified_at,now()), session_version=session_version+1,
       password_hash=coalesce($2,password_hash) WHERE id=$1 RETURNING id,email,name,role,email_verified_at`,
      [hit.user_id, passwordHash]
    );
  });
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const normEmail = (s: unknown) => String(s ?? '').trim().toLowerCase().slice(0, 160);
