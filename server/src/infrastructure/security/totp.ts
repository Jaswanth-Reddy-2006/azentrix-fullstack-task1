import crypto from 'crypto';

/**
 * Decodes a base32 encoded string into a Buffer.
 * Standard Base32 decoding mapping.
 */
function decodeBase32(base32Str: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleanStr = base32Str.toUpperCase().replace(/=+$/, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < cleanStr.length; i++) {
    const idx = alphabet.indexOf(cleanStr[i]);
    if (idx === -1) {
      throw new Error('Invalid base32 character');
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/**
 * Generates a random base32 TOTP secret and corresponding provisioning URI.
 */
export function generateTOTPSecret(email: string, issuer = 'BudgetFlow'): { secret: string; otpauthUrl: string } {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let secret = '';
  const randomBytes = crypto.randomBytes(16);
  for (let i = 0; i < 16; i++) {
    secret += alphabet[randomBytes[i] % 32];
  }

  const encodedIssuer = encodeURIComponent(issuer);
  const encodedEmail = encodeURIComponent(email);
  const otpauthUrl = `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;

  return { secret, otpauthUrl };
}

/**
 * Verifies a 6-digit TOTP code using the base32 secret.
 * Supports time window tolerance (drift window).
 */
export function verifyTOTP(secret: string, code: string, windowTolerance = 1): boolean {
  try {
    const key = decodeBase32(secret);
    const timeStep = 30;
    const currentCounter = Math.floor(Date.now() / 1000 / timeStep);

    for (let i = -windowTolerance; i <= windowTolerance; i++) {
      const counter = currentCounter + i;
      const counterBuffer = Buffer.alloc(8);
      // Write 64-bit integer big-endian representation
      counterBuffer.writeUInt32BE(0, 0);
      counterBuffer.writeUInt32BE(counter, 4);

      const hmac = crypto.createHmac('sha1', key).update(counterBuffer).digest();
      const offset = hmac[hmac.length - 1] & 0x0f;
      const binary =
        ((hmac[offset] & 0x7f) << 24) |
        ((hmac[offset + 1] & 0xff) << 16) |
        ((hmac[offset + 2] & 0xff) << 8) |
        (hmac[offset + 3] & 0xff);

      const calculatedCode = (binary % 1000000).toString().padStart(6, '0');
      if (calculatedCode === code) {
        return true;
      }
    }
    return false;
  } catch (err) {
    return false;
  }
}
