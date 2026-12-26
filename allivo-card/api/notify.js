const { md5, MERCHANT, amountOf, secretHash, getFirestore } = require('./_lib');

// PayHere calls this after a payment. Only a correctly signed message marks an order paid.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const b = req.body || {};
    const sig = md5(`${b.merchant_id}${b.order_id}${b.payhere_amount}${b.payhere_currency}${b.status_code}${secretHash()}`);
    if (b.merchant_id !== MERCHANT || sig !== b.md5sig) return res.status(400).end('bad signature');
    if (String(b.status_code) === '2') {
      const ref = getFirestore().collection('orders').doc(String(b.order_id));
      const o = (await ref.get()).data();
      if (!o || b.payhere_currency !== 'LKR' || Number(b.payhere_amount).toFixed(2) !== amountOf(o))
        return res.status(400).end('amount mismatch');
      await ref.update({ paid: true, paymentId: String(b.payment_id) });
    }
    res.status(200).end('ok');
  } catch (e) {
    console.error(e);
    res.status(500).end();
  }
};
