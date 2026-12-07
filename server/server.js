// bazaar.oseu / Bizarre Bazaar — custom backend.
// No SaaS checkout platform: this talks to Stripe and Mercado Pago (Pix)
// directly, with a clearly marked integration point for crypto (BTCPay Server).
//
// Prices always come from products.json on the server — never trust a price
// the client sends, or anyone could buy a R$4.990 moon ticket for R$0,01.

require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const PRODUCTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'));
const productById = new Map(PRODUCTS.map((p) => [p.id, p]));

const stripe = process.env.STRIPE_SECRET_KEY
  ? require('stripe')(process.env.STRIPE_SECRET_KEY)
  : null;

const mercadopago = process.env.MERCADOPAGO_ACCESS_TOKEN ? require('mercadopago') : null;
const mpClient = mercadopago
  ? new mercadopago.MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN })
  : null;

const PORT = process.env.PORT || 3000;
const SITE_URL = process.env.SITE_URL || `http://localhost:${PORT}`;

const app = express();

// Stripe webhooks need the raw body for signature verification, so that
// route is registered with express.raw() BEFORE the global json() parser.
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);

app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// ---------------------------------------------------------------------
// Shared helper: validate a cart payload against the real product list
// and compute the real total. Used by every checkout route so Stripe,
// Pix and crypto all price things the same way.
// ---------------------------------------------------------------------
function resolveCart(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Carrinho vazio.');
  }
  let total = 0;
  const resolved = items.map(({ id, qty }) => {
    const product = productById.get(Number(id));
    const quantity = Math.max(1, Math.min(99, Number(qty) || 1));
    if (!product) throw new Error(`Produto inválido: ${id}`);
    total += product.price * quantity;
    return { product, quantity };
  });
  return { resolved, total: Math.round(total * 100) / 100 };
}

app.get('/api/products', (req, res) => {
  res.json(PRODUCTS);
});

// ---------------------------------------------------------------------
// Stripe — cards. Fully wired: creates a real multi-item Checkout Session.
// ---------------------------------------------------------------------
app.post('/api/checkout/stripe', async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ error: 'Stripe não configurado (defina STRIPE_SECRET_KEY no .env).' });
  }
  try {
    const { resolved } = resolveCart(req.body.items);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: resolved.map(({ product, quantity }) => ({
        quantity,
        price_data: {
          currency: 'brl',
          unit_amount: Math.round(product.price * 100),
          product_data: { name: product.name },
        },
      })),
      success_url: `${SITE_URL}/?checkout=success`,
      cancel_url: `${SITE_URL}/?checkout=cancelled`,
    });
    res.json({ url: session.url });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

function handleStripeWebhook(req, res) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).send('Stripe webhook não configurado.');
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers['stripe-signature'],
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Assinatura inválida: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    recordPaidOrder({ provider: 'stripe', reference: session.id, amount: session.amount_total / 100 });
    // TODO once digital assets (GIF/audio/NFT) exist: look up what was
    // bought and trigger delivery (signed download link, NFT mint
    // allowlisting, etc). Stripe gives line items via
    // stripe.checkout.sessions.listLineItems(session.id).
  }

  res.json({ received: true });
}

// ---------------------------------------------------------------------
// Pix — Mercado Pago Checkout Pro. Creates a payment preference
// restricted to Pix (bank_transfer) only — cards and boleto excluded,
// since those already have their own buttons — and returns a redirect
// URL, same shape as the Stripe route above. Mercado Pago notifies
// /api/webhooks/mercadopago on payment status changes.
// ---------------------------------------------------------------------
app.post('/api/checkout/pix', async (req, res) => {
  if (!mpClient) {
    return res.status(503).json({ error: 'Pix não configurado (defina MERCADOPAGO_ACCESS_TOKEN no .env).' });
  }
  try {
    const { resolved } = resolveCart(req.body.items);
    const preference = new mercadopago.Preference(mpClient);
    const result = await preference.create({
      body: {
        items: resolved.map(({ product, quantity }) => ({
          title: product.name,
          quantity,
          unit_price: product.price,
          currency_id: 'BRL',
        })),
        payment_methods: {
          excluded_payment_types: [
            { id: 'credit_card' },
            { id: 'debit_card' },
            { id: 'ticket' },
            { id: 'atm' },
          ],
        },
        back_urls: {
          success: `${SITE_URL}/?checkout=success`,
          failure: `${SITE_URL}/?checkout=failure`,
          pending: `${SITE_URL}/?checkout=pending`,
        },
        auto_return: 'approved',
        notification_url: `${SITE_URL}/api/webhooks/mercadopago`,
      },
    });
    res.json({ url: result.init_point });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/webhooks/mercadopago', express.json(), async (req, res) => {
  const dataId = req.query['data.id'] || req.query.id || (req.body.data && req.body.data.id);
  const topic = req.query.type || req.query.topic || req.body.type;

  // Same spirit as the Stripe webhook above: verify before trusting anything.
  if (process.env.MERCADOPAGO_WEBHOOK_SECRET) {
    try {
      mercadopago.WebhookSignatureValidator.validate({
        xSignature: req.headers['x-signature'],
        xRequestId: req.headers['x-request-id'],
        dataId,
        secret: process.env.MERCADOPAGO_WEBHOOK_SECRET,
        toleranceSeconds: 300,
      });
    } catch (err) {
      return res.status(400).send(`Assinatura inválida: ${err.message}`);
    }
  }

  try {
    if (topic === 'payment' && dataId && mpClient) {
      const payment = new mercadopago.Payment(mpClient);
      const data = await payment.get({ id: dataId });
      if (data.status === 'approved') {
        recordPaidOrder({ provider: 'mercadopago', reference: String(data.id), amount: data.transaction_amount });
      }
    }
  } catch (err) {
    console.error('Erro ao processar webhook do Mercado Pago:', err.message);
  }

  res.json({ received: true });
});

// ---------------------------------------------------------------------
// Crypto — placeholder integration point (BTCPay Server recommended:
// self-hosted, no platform fee beyond network fees, native Tor support).
// ---------------------------------------------------------------------
app.post('/api/checkout/crypto', async (req, res) => {
  try {
    const { total } = resolveCart(req.body.items);
    if (!process.env.BTCPAY_URL || !process.env.BTCPAY_API_KEY) {
      return res.status(503).json({
        error: 'Cripto ainda não configurado. Defina BTCPAY_URL e BTCPAY_API_KEY no .env e implemente a chamada real aqui.',
        wouldCharge: total,
      });
    }
    // Real implementation: POST to your BTCPay Server instance's
    // /api/v1/stores/{storeId}/invoices with amount = total, currency
    // 'BRL' (BTCPay converts at checkout time), then return the
    // invoice's checkoutLink to the frontend. Register a webhook on the
    // BTCPay store pointed at /api/webhooks/btcpay to call
    // recordPaidOrder() on the "InvoiceSettled" event.
    res.status(501).json({ error: 'Integração cripto real ainda não implementada.' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/webhooks/btcpay', express.json(), (req, res) => {
  // TODO: verify the BTCPay webhook signature (BTCPAY-SIG header) once
  // BTCPAY_WEBHOOK_SECRET is set, same spirit as the Stripe handler above.
  res.json({ received: true });
});

// ---------------------------------------------------------------------
// Orders ledger — a flat JSON file is genuinely enough at this scale.
// Swap for a real database only once order volume justifies it.
// ---------------------------------------------------------------------
const ORDERS_FILE = path.join(__dirname, 'orders.json');

function recordPaidOrder({ provider, reference, amount }) {
  const orders = fs.existsSync(ORDERS_FILE) ? JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')) : [];
  orders.push({
    id: crypto.randomUUID(),
    provider,
    reference,
    amount,
    paidAt: new Date().toISOString(),
  });
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

app.listen(PORT, () => {
  console.log(`bazaar.oseu backend rodando em ${SITE_URL}`);
});
