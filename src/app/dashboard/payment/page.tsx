import OneMonthCheckout from '@/components/OneMonthCheckout'

export default function PaymentPage() {
  return (
    <main className="min-h-screen bg-[#f5f7f9] px-4 pb-16 pt-28 sm:px-6 sm:pt-32">
      <h1 className="sr-only">Checkout</h1>
      <div className="mx-auto max-w-[440px]">
        <OneMonthCheckout />
      </div>
    </main>
  )
}
