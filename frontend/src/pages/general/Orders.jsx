import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getMyOrders } from '../../api/order'
import { getErrorMessage } from '../../api/client'
import OrderCard from '../../components/OrderCard'
import EmptyState from '../../components/EmptyState'
import '../../styles/orders.css'
import '../../styles/skeleton.css'

// the user's order history, newest first
const Orders = () => {
    const [ orders, setOrders ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)

    useEffect(() => {
        getMyOrders()
            .then(response => setOrders(response.data.orders))
            .catch(err => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [])

    return (
        <main className="orders-page">
            <h1 className="orders-title">Your orders</h1>

            {isLoading && [ 1, 2 ].map((n) => <span key={n} className="skeleton order-card-skeleton" />)}

            {!isLoading && orders.length === 0 && (
                <EmptyState title="No orders yet" message="Add dishes to your cart from the feed and place your first order." action={{ to: "/feed", label: "Browse dishes" }} />
            )}

            {orders.map((order) => (
                <OrderCard key={order._id} order={order} title={order.foodPartner?.name || "Restaurant"} />
            ))}
        </main>
    )
}

export default Orders
