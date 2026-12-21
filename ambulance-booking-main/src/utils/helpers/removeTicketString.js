export function removeTicket(str) {
  // Replace "ticket" with an empty string globally (i.e., all occurrences)
  return str.replace(/ticket/gi, '').trim();
}
