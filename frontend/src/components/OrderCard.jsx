import React from 'react'
import { ORDER_STATUSES } from '../utils/orderStatuses'
import '../styles/orders.css'

// shows one order: who, when, what, how much, and how far it has got
// Props:
// - order: { _id, items, total, status, paymentMethod, paymentStatus, address, createdAt }
// - title: big text at the top (restaurant name for users, customer name for partners)
// - children (optional): extra buttons shown at the bottom (e.g. the partner's "Mark as ..." button)
const OrderCard = ({ order, title, children }) => {
    const stepIndex = ORDER_STATUSES.indexOf(order.status)

    return (
        <article className="order-card">
            <header className="order-card__header">
                <div>
                    <h2 className="order-card__title">{title}</h2>
                    <p className="order-card__meta">
                        {new Date(order.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                        {" · #"}{order._id.slice(-6).toUpperCase()}
                    </p>
                </div>
                <span className={`order-status order-status--${stepIndex}`}>{order.status}</span>
            </header>

            <ul className="order-card__items">
                {order.items.map((item, index) => (
                    <li key={index}>
                        <span>{item.quantity} × {item.name}</span>
                        <span>₹{item.price * item.quantity}</span>
                    </li>
                ))}
            </ul>

            <div className="order-card__total">
                <span>
                    Total
                    <span className="order-card__payment">
                        {order.paymentMethod === "online" ? "Paid online" : "Cash on delivery"}
                        {order.paymentMethod === "online" && order.paymentStatus !== "Paid" && " (" + order.paymentStatus.toLowerCase() + ")"}
                    </span>
                </span>
                <strong>₹{order.total}</strong>
            </div>

            {/* progress bar: one segment per step, filled up to the current step */}
            <ol className="order-steps" aria-label={"Order status: " + order.status}>
                {ORDER_STATUSES.map((status, index) => (
                    <li key={status} className={index <= stepIndex ? "is-done" : ""}>
                        <span className="order-steps__label">{status}</span>
                    </li>
                ))}
            </ol>

            <p className="order-card__address">📍 {order.address}</p>

            {children}
        </article>
    )
}

export default OrderCard
