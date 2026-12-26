const { md5, MERCHANT, SITE, amountOf, secretHash, getAuth, getFirestore } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const user = await getAuth().verifyIdToken(token);
    const id = String(req.body?.order || '');
    if (!/^[A-Za-z0-9_-]{1,50}$/.test(id)) return res.status(400).json({ error: 'Bad order' });
    const db = getFirestore();
    const o = (await db.collection('orders').doc(id).get()).data();
    if (!o || o.uid !== user.uid) return res.status(403).json({ error: 'Not your order' });
    if (o.paid) return res.status(400).json({ error: 'Already paid' });
    const item = (await db.collection('items').doc(o.item).get()).data();
    if (o.pay !== 'Card' || !item || item.type === 'rent') return res.status(400).json({ error: 'Card payment not available' });

    const amount = amountOf(o), currency = 'LKR';
    const name = ((await db.collection('users').doc(user.uid).get()).data()?.name || 'Allivo User').split(' ');
    res.json({
      merchant_id: MERCHANT, order_id: id, items: o.title, amount, currency,
      hash: md5(MERCHANT + id + amount + currency + secretHash()),
      return_url: SITE + '/', cancel_url: SITE + '/', notify_url: SITE + '/api/notify',
      first_name: name[0], last_name: name.slice(1).join(' ') || '-',
      email: user.email, phone: o.phone, address: o.ship, city: item.place, country: 'Sri Lanka'
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Payment could not start' });
  }
};
