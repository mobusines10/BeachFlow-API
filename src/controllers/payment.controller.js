// دفع تجريبي لبوابة الدفع Paymob egypt
const axios = require("axios");
const crypto = require("crypto");

exports.createPaymobOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    // 1) authenticate with Paymob
    const authResponse = await axios.post("https://accept.paymob.com/api/auth/tokens", {
      api_key: process.env.PAYMOB_API_KEY,
    });
    const authToken = authResponse.data.token;

    // 2) create order
    const orderResponse = await axios.post("https://accept.paymob.com/api/ecommerce/orders", {
      auth_token: authToken,
      delivery_needed: "false",
      amount_cents: amount * 100,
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
        amount_cents: amount * 100,
        expiration: 3600,
        order_id: orderId,
        currency: "EGP",
        integration_id: parseInt(process.env.PAYMOB_INTEGRATION_ID),
        billing_data: {
          first_name: "Beach",
          last_name: "Flow",
          email: "test@beachflow.com",
          phone_number: "+201000000000",
          apartment: "NA",
          floor: "NA",
          street: "NA",
          building: "NA",
          city: "Cairo",
          country: "EG",
          state: "NA",
          postal_code: "NA"
        }
      }
    );

    const paymentToken = paymentKeyResponse.data.token;
    res.json({ 
      token: paymentToken,
      iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentToken}`
    });

  } catch (error) {
    console.error("Paymob Error:", error.response?.data || error.message);
    res.status(500).json({ message: "Payment failed" });
  }
};
exports.handleWebhook = async (req, res) => {
  try {
    const { obj } = req.body;
    if (!req.query.hmac){
      return res.status(401).json({ message: "Unauthorized"});
    }
    // تأكد إن الدفع نجح
    if (obj?.success === true) {
      const orderId = obj.order?.id;
      const amountCents = obj.amount_cents;

      console.log(`✅ Payment successful! Order: ${orderId}, Amount: ${amountCents / 100} EGP`);


    }

    res.status(200).json({ message: "Webhook received" });
  } catch (err) {
    console.error("Webhook error:", err.message);
    res.status(500).json({ message: err.message });
  }
};