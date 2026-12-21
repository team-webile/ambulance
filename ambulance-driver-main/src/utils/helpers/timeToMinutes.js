export function timeToMinutes(time) {
  // Split the time string into hours and minutes
  const [hours, minutes] = time.split(':').map(Number);

  // Convert the hours to minutes and add the minutes
  const totalMinutes = hours * 60 + minutes;

  return totalMinutes;
}
