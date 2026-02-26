const { tickets, beaches } = require("../data/store");
const QRCode = require("qrcode");
const axios = require("axios");

exports.book = async (req, res) => {
  const { beach_id, quantity , date } = req.body;

  const beach = beaches.find(b => b.id == beach_id);
  if (!beach) return res.status(404).json({ message: "Beach not found" });

  const ticket = {
    id: tickets.length + 1,
    beach_id,
    beachName: beach.name,
    location: beach.location,
    quantity,
    availableTickets: quantity,
    date,
    total: beach.price * quantity,
    status: "pending"
  };

  tickets.push(ticket);

  // Generate QR Code
  const qrData = `Ticket ID: ${ticket.id}\nBeach: ${ticket.beachName}\nLocation: ${ticket.location}\nDate: ${ticket.date}\nQuantity: ${ticket.quantity}\nTotal: ${ticket.total} EGP`;
  const qrCode = await QRCode.toDataURL(qrData);

  res.json({ ...ticket, qrCode });
};

exports.all = (req, res) => {
  res.json(tickets);
};
//function for buying ticket
exports.buyTicket = async (req, res) => {
  try {
    const ticket = tickets.find(t => t.id == req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (!ticket.availableTickets || ticket.availableTickets <= 0) {
      return res.status(400).json({ message: "No tickets available" });
    }

    // 1) authenticate with Paymob
    const authResponse = await axios.post("https://accept.paymob.com/api/auth/tokens", {
      api_key: process.env.PAYMOB_API_KEY,
    });
    const authToken = authResponse.data.token;

    // 2) create order
    const orderResponse = await axios.post("https://accept.paymob.com/api/ecommerce/orders", {
      auth_token: authToken,
      delivery_needed: "false",
      amount_cents: ticket.total * 100,
      currency: "EGP",
      merchant_order_id: Date.now().toString(),
      items: []
    });
    const orderId = orderResponse.data.id;

    // 3) get payment key
    const paymentKeyResponse = await axios.post(
      "https://accept.paymob.com/api/acceptance/payment_keys",
      {
        auth_token: authToken,
        amount_cents: ticket.total * 100,
        expiration: 3600,
        order_id: orderId,
        currency: "EGP",
        integration_id: parseInt(process.env.PAYMOB_INTEGRATION_ID),
        billing_data: {
          first_name: "Beach",
          last_name: "Flow",
          email: "test@beachflow.com",
          phone_number: "+201000000000",
          apartment: "NA", floor: "NA",
          street: "NA", building: "NA",
          city: "Cairo", country: "EG",
          state: "NA", postal_code: "NA"
        }
      }
    );

    const paymentToken = paymentKeyResponse.data.token;

    // نقص التذاكر المتاحة
    ticket.availableTickets -= 1;

    res.json({
      message: "Proceed to payment",
      ticketId: ticket.id,
      amount: ticket.total,
      paymentToken,
      iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentToken}`
    });

  } catch (err) {
    console.error("Payment Error:", err.response?.data || err.message);
    res.status(500).json({ message: err.message });
  }
};