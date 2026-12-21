export function isEmptyObject(obj) {
  return Object.keys(obj).length === 0;
}
export function isEmptyArray(arr) {
  return Array.isArray(arr) && arr.length === 0;
}
export function isEmptyString(str) {
  return typeof str === 'string' && str.trim() === '';
}
export function isNotANumber(value) {
  return typeof value === 'number' && isNaN(value);
}
export function isNull(value) {
  return value === null;
}
export function isUndefined(value) {
  return typeof value === 'undefined';
}
