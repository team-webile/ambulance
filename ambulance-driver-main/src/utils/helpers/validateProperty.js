function isEmptyObject(obj) {
  return Object.keys(obj).length === 0;
}
function isEmptyArray(arr) {
  return Array.isArray(arr) && arr.length === 0;
}
function isEmptyString(str) {
  return typeof str === 'string' && str.trim() === '';
}
function isNotANumber(value) {
  return typeof value === 'number' && isNaN(value);
}
function isNull(value) {
  return value === null;
}
function isUndefined(value) {
  return typeof value === 'undefined';
}
function isArray(value) {
  return Array.isArray(value);
}
export default {
  isEmptyArray,
  isEmptyObject,
  isEmptyString,
  isNotANumber,
  isNull,
  isUndefined,
  isArray,
};
