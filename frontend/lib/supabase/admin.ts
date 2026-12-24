const DEFAULT_ADMIN_EMAILS = ['ahmaddeveloper0370@gmail.com'];

export function isAdminEmail(email: string | undefined | null) {
  if (!email) return false;

  const configuredEmails = process.env.ADMIN_EMAILS
    ?.split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  const adminEmails = configuredEmails?.length
    ? configuredEmails
    : DEFAULT_ADMIN_EMAILS;

  return adminEmails.includes(email.trim().toLowerCase());
}
