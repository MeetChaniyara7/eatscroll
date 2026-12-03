import client from './client'

// place an order from the cart
// items: [ { foodId, quantity } ]  (prices are worked out by the backend)
// paymentMethod: "cod" (cash on delivery) or "online" (Razorpay)
export const placeOrder = (foodPartnerId, items, address, paymentMethod) =>
    client.post("/api/orders", { foodPartnerId, items, address, paymentMethod })

// your order history, newest first
export const getMyOrders = () => client.get("/api/orders/mine")

// online payment: start it (backend creates the Razorpay order) ...
export const payOrder = (orderId) => client.post(`/api/orders/${orderId}/pay`)

// ... and after paying, let the backend check Razorpay's signature
export const verifyPayment = (orderId, razorpay_payment_id, razorpay_signature) =>
    client.post(`/api/orders/${orderId}/verify-payment`, { razorpay_payment_id, razorpay_signature })


// partner: orders for your restaurant (status: "active", "Delivered" or "" for all)
export const getPartnerOrders = (status) => client.get("/api/orders/partner", { params: { status } })

// partner: move an order to the next step
export const updateOrderStatus = (orderId, status) => client.patch(`/api/orders/${orderId}/status`, { status })
