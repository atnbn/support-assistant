export function isDemoAuthorized(
  authorization: string | null,
  expectedToken: string | undefined,
): boolean {
  if (expectedToken === "" || expectedToken === undefined) return false;

  return authorization === `Bearer ${expectedToken}`;
}
