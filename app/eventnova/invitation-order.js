export function packageOrderUrl(contactEmail, packageName, price) {
  const subject = encodeURIComponent(`EventNova ${packageName} invitation enquiry`);
  const body = encodeURIComponent(`Hello EventNova,\n\nI’m interested in the ${packageName} digital invitation package (${price}). Please share the order details.\n\nOccasion:\nEvent date:\nPreferred design or style:\n\nThank you.`);
  return `mailto:${contactEmail}?subject=${subject}&body=${body}`;
}
