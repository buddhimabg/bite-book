/** "Emily", "Johnson" -> "EJ". Falls back to the first letter of the username. */
export const initials = (
  firstName?: string | null,
  lastName?: string | null,
  fallback = '?',
): string => {
  const letters = [firstName, lastName]
    .map(part => part?.trim().charAt(0) ?? '')
    .join('')
    .toUpperCase();
  return letters || fallback.charAt(0).toUpperCase();
};
