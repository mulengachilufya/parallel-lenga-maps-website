/** New customer submissions only. Admin review of previous payments stays available. */
export function manualCheckoutUnavailable(): Response | null {
  if (process.env.MANUAL_PAYMENT_CHECKOUT_ENABLED === 'true') return null
  return Response.json(
    { error: 'Manual payments are paused. Use Selar on the payment page to buy a pass.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
