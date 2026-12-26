const crypto = require('crypto');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });

const md5 = s => crypto.createHash('md5').update(s).digest('hex').toUpperCase();
const MERCHANT = process.env.PAYHERE_MERCHANT_ID || '1240298';
const SITE = process.env.SITE_URL || 'https://allivo-v2.vercel.app';
const FEES = { 'Pickup (free)': 0, 'Standard delivery': 400, 'Allivo Express': 900 };
// Amount is worked out on the server, never taken from the browser
const amountOf = o => (Number(o.total) + (FEES[o.way] ?? o.fee)).toFixed(2);
const secretHash = () => {
  if (!process.env.PAYHERE_SECRET) throw Error('PAYHERE_SECRET is missing');
  return md5(process.env.PAYHERE_SECRET);
};
module.exports = { md5, MERCHANT, SITE, amountOf, secretHash, getAuth, getFirestore };
