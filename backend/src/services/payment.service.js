// everything that talks to Razorpay is in this one file
//
// HOW AN ONLINE PAYMENT WORKS (Razorpay test mode)
// 1. The user places an order on our site            -> we save it with paymentStatus "Pending"
// 2. Our backend asks Razorpay to create a "Razorpay order" for the same amount  (createRazorpayOrder)
// 3. The frontend opens Razorpay's checkout popup with that Razorpay order id
// 4. The user pays inside the popup. Razorpay gives the frontend 3 values:
//      razorpay_order_id, razorpay_payment_id, razorpay_signature
// 5. The frontend sends them to our backend. The backend checks the signature  (isValidSignature)
//    The signature can only be made with our SECRET key, which never leaves the server,
//    so if it matches, the payment really happened and nobody faked it in the browser.
// 6. Only then do we mark the order as "Paid".

const Razorpay = require('razorpay');
const crypto = require('crypto');


// are the Razorpay keys in .env?
function isPaymentConfigured() {
    return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
}


// step 2: ask Razorpay to create an order
// amountInRupees: e.g. 399  ->  Razorpay wants the smallest unit (paise), so 39900
async function createRazorpayOrder(amountInRupees, receipt) {

    const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    })

    return razorpay.orders.create({
        amount: Math.round(amountInRupees * 100),
        currency: "INR",
        receipt: receipt // our own order id, so we can match them up in the Razorpay dashboard
    })
}


// step 5: check the signature sent back from the checkout popup
// Razorpay makes it like this:  HMAC-SHA256( razorpay_order_id + "|" + razorpay_payment_id , secret )
// we make it again with our secret and compare
function isValidSignature(razorpayOrderId, razorpayPaymentId, signature) {

    if (!razorpayOrderId || !razorpayPaymentId || !signature) {
        return false
    }

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(razorpayOrderId + "|" + razorpayPaymentId)
        .digest("hex")

    // timingSafeEqual compares in a way that doesn't leak how many characters matched
    const expected = Buffer.from(expectedSignature)
    const received = Buffer.from(String(signature))

    return expected.length === received.length && crypto.timingSafeEqual(expected, received)
}


module.exports = {
    isPaymentConfigured,
    createRazorpayOrder,
    isValidSignature
}
