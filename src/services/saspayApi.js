// src/services/saspayApi.js
import api from './api';

export async function createBookingCheckout(bookingId) {
  const res = await api.post(`/saspay/checkout/booking/${encodeURIComponent(bookingId)}`);
  return res.data;
}

export async function createSubscriptionCheckout(planCode) {
  const res = await api.post('/saspay/checkout/subscription', { plan_code: planCode });
  return res.data;
}

export async function verifySasPayTransaction(txId) {
  const res = await api.get(`/saspay/verify/${encodeURIComponent(txId)}`);
  return res.data;
}

export async function cancelSasPayTransaction(txId) {
  const res = await api.post(`/saspay/cancel/${encodeURIComponent(txId)}`);
  return res.data;
}

export async function retrySasPayTransaction(txId) {
  const res = await api.post(`/saspay/retry/${encodeURIComponent(txId)}`);
  return res.data;
}
