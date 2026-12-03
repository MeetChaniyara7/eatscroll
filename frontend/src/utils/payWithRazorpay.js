import { payOrder, verifyPayment } from '../api/order'

// Pays for one of our orders with Razorpay (test mode). Used by the Cart page and the Orders page ("Pay now").
// Returns a promise:
//   resolves with "paid"       -> payment done and checked by our backend
//   resolves with "cancelled"  -> the user closed the popup without paying
//   rejects with an error      -> something went wrong (show it in a toast)
//
// The steps (the full story is in backend/src/services/payment.service.js):
//   a. ask OUR backend to create a Razorpay order       (POST /api/orders/:id/pay)
//   b. load Razorpay's checkout script and open the popup
//   c. the user pays; Razorpay gives us payment id + signature
//   d. send them to OUR backend, which checks the signature (POST /api/orders/:id/verify-payment)

// a. + b. Razorpay's checkout script is loaded only when someone pays (not on every page)
const loadRazorpayScript = () => {
    return new Promise((resolve, reject) => {
        if (window.Razorpay) return resolve() // already loaded

        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.onload = () => resolve()
        script.onerror = () => reject(new Error("Could not load Razorpay, check your internet connection"))
        document.body.appendChild(script)
    })
}

export const payWithRazorpay = async (orderId, account) => {

    // a. our backend creates the Razorpay order and tells us its id and the public key
    const response = await payOrder(orderId)
    const { keyId, razorpayOrderId, amount, currency } = response.data

    await loadRazorpayScript()

    return new Promise((resolve, reject) => {
        const checkout = new window.Razorpay({
            key: keyId,
            order_id: razorpayOrderId,
            amount: amount,
            currency: currency,
            name: "eatscroll",
            description: "Order #" + orderId.slice(-6).toUpperCase(),
            prefill: { name: account?.fullName, email: account?.email }, // fills the form for the user
            theme: { color: "#c2410c" },

            // c. + d. Razorpay calls this after a successful payment
            handler: async (paymentResult) => {
                try {
                    await verifyPayment(orderId, paymentResult.razorpay_payment_id, paymentResult.razorpay_signature)
                    resolve("paid")
                } catch (err) {
                    reject(err)
                }
            },

            // the popup was closed without paying
            modal: { ondismiss: () => resolve("cancelled") }
        })

        checkout.open()
    })
}
