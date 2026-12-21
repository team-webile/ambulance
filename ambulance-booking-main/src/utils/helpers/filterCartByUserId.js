export function filterCartByUserId(cart, userId) {
  const filteredCart = {};

  for (const itemId in cart) {
    if (cart.hasOwnProperty(itemId)) {
      const item = cart[itemId];
      if (item.attributes && item.attributes.user_id === userId) {
        filteredCart[itemId] = item;
      }
    }
  }

  return filteredCart;
}
