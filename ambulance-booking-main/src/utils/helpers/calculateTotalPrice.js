export const calculateTotalPrice = tickets => {
  let totalPrice = 0;

  for (const ticketId in tickets) {
    if (tickets.hasOwnProperty(ticketId)) {
      const ticket = tickets[ticketId];
      totalPrice += ticket?.price * ticket?.quantity;
    }
  }

  return totalPrice?.toFixed(2);
};

export const calculateSpecificEventTotalPrice = (tickets, targetEventId) => {
  let totalPrice = 0;

  for (const ticketId in tickets) {
    if (tickets.hasOwnProperty(ticketId)) {
      const ticket = tickets[ticketId];

      // Check if the ticket has the target eventId
      if (ticket.attributes && ticket.attributes.eventId === targetEventId) {
        totalPrice += ticket?.price * ticket?.quantity;
      }
    }
  }

  return totalPrice?.toFixed(2);
};
