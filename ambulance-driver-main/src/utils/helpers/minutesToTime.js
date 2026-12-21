export function minutesToTime(minutes) {
  // Calculate the number of hours and remaining minutes
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  // Pad the hours and minutes with leading zeros if necessary
  const formattedHours = String(hours).padStart(2, '0');
  const formattedMinutes = String(remainingMinutes).padStart(2, '0');

  // Combine hours and minutes into 24-hour time format
  return `${formattedHours}:${formattedMinutes}`;
}
