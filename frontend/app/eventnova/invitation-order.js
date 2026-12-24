export function packageOrderUrl(_contactEmail, packageName) {
  return `/order?plan=${encodeURIComponent(packageName)}`;
}
