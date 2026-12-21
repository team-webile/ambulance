export default truncateText = (text, limit = 1) => {
  if (typeof text !== "string") return ""; // Ensure text is a string
  const words = text.split(" "); // Split text into words

  // Return the text as is if the number of words is within the limit
  if (words.length <= limit) return text;

  // Otherwise, truncate and add ellipsis
  return `${words.slice(0, limit).join(" ")}...`;
};
