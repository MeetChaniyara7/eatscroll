import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getPartnerOrders, updateOrderStatus } from '../../api/order'
import { getErrorMessage } from '../../api/client'
import { ORDER_STATUSES } from '../../utils/orderStatuses'
import { connectSocket } from '../../socket'
import OrderCard from '../../components/OrderCard'
import EmptyState from '../../components/EmptyState'
import '../../styles/orders.css'
import '../../styles/skeleton.css'

// filter tabs at the top
const FILTERS = [
    { key: "active", label: "Active" },
    { key: "Delivered", label: "Delivered" },
    { key: "", label: "All" }
]

// the food partner's orders: see new orders and move them along
// Pending -> Preparing -> Out for delivery -> Delivered
const PartnerOrders = () => {
    const [ filter, setFilter ] = useState("active")
    const [ orders, setOrders ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)
    const [ updatingId, setUpdatingId ] = useState(null)

    // load again every time the filter changes
    useEffect(() => {
        setIsLoading(true)
        getPartnerOrders(filter)
            .then(response => setOrders(response.data.orders))
            .catch(err => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [ filter ])

    // real-time: a new order arrives -> put it at the top of the list (the toast is shown by SocketNotifications)
    useEffect(() => {
        const socket = connectSocket()
        const addNewOrder = (data) => {
            if (filter !== "Delivered") setOrders((prev) => [ data.order, ...prev ])
        }
        socket.on("order:new", addNewOrder)
        return () => socket.off("order:new", addNewOrder) // stop listening when leaving the page
    }, [ filter ])

    const handleNextStep = async (order, nextStatus) => {
        setUpdatingId(order._id)
        try {
            const response = await updateOrderStatus(order._id, nextStatus)
            const updated = response.data.order

            // on the "Active" tab a delivered order leaves the list, otherwise just update it
            setOrders((prev) => (filter === "active" && updated.status === "Delivered")
                ? prev.filter((o) => o._id !== updated._id)
                : prev.map((o) => o._id === updated._id ? updated : o))

            toast.success(response.data.message)
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setUpdatingId(null)
        }
    }

    return (
        <main className="orders-page">
            <h1 className="orders-title">Orders</h1>

            <div className="orders-filters" role="tablist" aria-label="Filter orders">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        type="button"
                        role="tab"
                        aria-selected={filter === f.key}
                        className={`orders-filter ${filter === f.key ? 'is-active' : ''}`}
                        onClick={() => setFilter(f.key)}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {isLoading && [ 1, 2 ].map((n) => <span key={n} className="skeleton order-card-skeleton" />)}

            {!isLoading && orders.length === 0 && (
                <EmptyState
                    title={filter === "active" ? "No active orders" : "No orders here"}
                    message="New orders show up here. Online orders appear once they are paid."
                />
            )}

            {!isLoading && orders.map((order) => {
                // the step after the current one (none if already delivered)
                const nextStatus = ORDER_STATUSES[ ORDER_STATUSES.indexOf(order.status) + 1 ]

                return (
                    <OrderCard key={order._id} order={order} title={order.user?.fullName || "Customer"}>
                        {nextStatus && (
                            <div className="order-card__actions">
                                <button type="button" className="btn btn-primary" onClick={() => handleNextStep(order, nextStatus)} disabled={updatingId === order._id}>
                                    {updatingId === order._id ? "Updating..." : "Mark as " + nextStatus}
                                </button>
                            </div>
                        )}
                    </OrderCard>
                )
            })}
        </main>
    )
}

export default PartnerOrders
