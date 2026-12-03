import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getMyOrders } from '../../api/order'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { payWithRazorpay } from '../../utils/payWithRazorpay'
import { connectSocket } from '../../socket'
import OrderCard from '../../components/OrderCard'
import EmptyState from '../../components/EmptyState'
import '../../styles/orders.css'
import '../../styles/skeleton.css'

// the user's order history, newest first
const Orders = () => {
    const [ orders, setOrders ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)
    const [ payingId, setPayingId ] = useState(null) // order being paid right now
    const { account } = useAuth()

    const loadOrders = () => {
        getMyOrders()
            .then(response => setOrders(response.data.orders))
            .catch(err => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }

    useEffect(loadOrders, []) // load once when the page opens

    // real-time: the restaurant moved an order on -> update its status here (the toast is shown by SocketNotifications)
    useEffect(() => {
        const socket = connectSocket()
        const updateStatus = (data) => {
            setOrders((prev) => prev.map((order) => order._id === data.orderId ? { ...order, status: data.status } : order))
        }
        socket.on("order:status", updateStatus)
        return () => socket.off("order:status", updateStatus) // stop listening when leaving the page
    }, [])

    // "Pay now" on an online order that was not paid yet (e.g. the popup was closed)
    const handlePay = async (orderId) => {
        setPayingId(orderId)
        try {
            const result = await payWithRazorpay(orderId, account)
            if (result === "paid") {
                toast.success("Payment successful!")
                loadOrders() // show the new payment status
            }
        } catch (err) {
            toast.error(getErrorMessage(err))
            loadOrders()
        } finally {
            setPayingId(null)
        }
    }

    return (
        <main className="orders-page">
            <h1 className="orders-title">Your orders</h1>

            {isLoading && [ 1, 2 ].map((n) => <span key={n} className="skeleton order-card-skeleton" />)}

            {!isLoading && orders.length === 0 && (
                <EmptyState title="No orders yet" message="Add dishes to your cart from the feed and place your first order." action={{ to: "/feed", label: "Browse dishes" }} />
            )}

            {orders.map((order) => (
                <OrderCard key={order._id} order={order} title={order.foodPartner?.name || "Restaurant"}>
                    {order.paymentMethod === "online" && order.paymentStatus !== "Paid" && (
                        <div className="order-card__actions">
                            <button type="button" className="btn btn-primary" onClick={() => handlePay(order._id)} disabled={payingId !== null}>
                                {payingId === order._id ? "Opening payment..." : "Pay now · ₹" + order.total}
                            </button>
                        </div>
                    )}
                </OrderCard>
            ))}
        </main>
    )
}

export default Orders
