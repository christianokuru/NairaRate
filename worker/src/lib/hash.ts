/** Short hex SHA-256 digest, used as the ETag. */
export async function sha256Hex(input: string, bytes = 16): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(digest).slice(0, bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
