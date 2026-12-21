import moment from 'moment';
export function formatTransactionDate(inputDate) {
  const currentDate = moment();
  const targetDate = moment(inputDate);

  // Check if the date is today
  if (currentDate.isSame(targetDate, 'day')) {
    return `Today, ${targetDate.format('MMM Do, YYYY')}`;
  }

  // Check if the date is yesterday
  if (currentDate.subtract(1, 'days').isSame(targetDate, 'day')) {
    return `Yesterday, ${targetDate.format('MMM Do, YYYY')}`;
  }

  // If the date is not today or yesterday, display the formatted date
  return targetDate.format('MMM Do, YYYY');
}
export function formatEventDate(inputDate) {
  const currentDate = moment();
  const targetDate = moment(inputDate);

  // Check if the date is today
  if (currentDate.isSame(targetDate, 'day')) {
    return `Today, ${targetDate.format('MMMM - YYYY')}`;
  }

  // Check if the date is yesterday
  if (currentDate.subtract(1, 'days').isSame(targetDate, 'day')) {
    return `Yesterday, ${targetDate.format('MMMM - YYYY')}`;
  }

  // If the date is not today or yesterday, display the formatted date
  return targetDate.format('MMMM / YYYY');
}
