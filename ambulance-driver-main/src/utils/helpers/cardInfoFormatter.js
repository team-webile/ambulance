export default formatCardNumber = (text) => {
  const cleanedInput = text.replace(/\D/g, "");
  const formattedInput = cleanedInput.match(/\d{1,4}/g)?.join(" ");

  return formattedInput?.substr(0, 19);
};

export const formatCardExpiryDate = (text) => {
  text = text.replace(/[^\d]/g, "").slice(0, 4);
  if (text.length >= 3) {
    // Add a slash (/) between the month and year
    text = `${text.slice(0, 2)} / ${text.slice(2)}`;
  }

  return text;
};
