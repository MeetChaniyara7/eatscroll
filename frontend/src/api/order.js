import client from './client'

// place an order from the cart
// items: [ { foodId, quantity } ]  (prices are worked out by the backend)
export const placeOrder = (foodPartnerId, items, address) =>
    client.post("/api/orders", { foodPartnerId, items, address })

// your order history, newest first
export const getMyOrders = () => client.get("/api/orders/mine")
