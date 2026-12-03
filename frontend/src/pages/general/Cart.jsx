import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { placeOrder } from '../../api/order'
import { getErrorMessage } from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { payWithRazorpay } from '../../utils/payWithRazorpay'
import EmptyState from '../../components/EmptyState'
import '../../styles/cart.css'

// the user's cart: change quantities, remove dishes, see the total, place the order
const Cart = () => {
    const navigate = useNavigate()
    const { cart, total, changeQuantity, removeFromCart, clearCart } = useCart()
    const { account } = useAuth()
    const [ address, setAddress ] = useState('')
    const [ paymentMethod, setPaymentMethod ] = useState('cod') // "cod" or "online"
    const [ isPlacing, setIsPlacing ] = useState(false)

    const handlePlaceOrder = async (e) => {
        e.preventDefault()

        if (address.trim().length < 10) {
            toast.error("Please enter your full delivery address")
            return
        }

        // send only ids and quantities: the backend looks up the real prices
        const items = cart.items.map((item) => ({ foodId: item._id, quantity: item.quantity }))

        setIsPlacing(true)

        // 1. save the order
        let order;
        try {
            const response = await placeOrder(cart.foodPartner._id, items, address, paymentMethod)
            order = response.data.order
        } catch (err) {
            toast.error(getErrorMessage(err)) // nothing was saved, so the cart stays as it is
            setIsPlacing(false)
            return
        }

        clearCart() // the order is saved now, so the cart is done

        // 2. online payment: open Razorpay's popup (our backend checks the payment before marking the order paid)
        if (paymentMethod === "online") {
            try {
                const result = await payWithRazorpay(order._id, account)
                if (result === "paid") {
                    toast.success("Payment successful, order placed!")
                } else {
                    toast("Order saved. You can pay from your orders page.")
                }
            } catch (err) {
                toast.error(getErrorMessage(err) + " You can pay from your orders page.")
            }
        } else {
            toast.success("Order placed!")
        }

        // 3. either way, the order is on the orders page now
        setIsPlacing(false)
        navigate("/orders")
    }

    if (cart.items.length === 0) {
        return (
            <main className="cart-page">
                <EmptyState title="Your cart is empty" message="Tap “Add to cart” on a dish in the feed." action={{ to: "/feed", label: "Browse dishes" }} />
            </main>
        )
    }

    return (
        <main className="cart-page">
            <header className="cart-header">
                <h1 className="cart-title">Your cart</h1>
                <p className="cart-store">
                    from <Link to={"/food-partner/" + cart.foodPartner._id}>{cart.foodPartner.name}</Link>
                </p>
            </header>

            <ul className="cart-list">
                {cart.items.map((item) => (
                    <li key={item._id} className="cart-item">
                        <div className="cart-item__info">
                            <span className="cart-item__name">{item.name}</span>
                            <span className="cart-item__price">₹{item.price} each</span>
                        </div>

                        {/* − 2 + buttons */}
                        <div className="cart-qty" aria-label={"Quantity of " + item.name}>
                            <button type="button" onClick={() => changeQuantity(item._id, item.quantity - 1)} aria-label="One less">−</button>
                            <span>{item.quantity}</span>
                            <button type="button" onClick={() => changeQuantity(item._id, item.quantity + 1)} aria-label="One more" disabled={item.quantity >= 20}>+</button>
                        </div>

                        <span className="cart-item__total">₹{item.price * item.quantity}</span>

                        <button type="button" className="cart-item__remove" onClick={() => removeFromCart(item._id)} aria-label={"Remove " + item.name}>✕</button>
                    </li>
                ))}
            </ul>

            <section className="cart-summary">
                <div className="cart-summary__row">
                    <span>Total</span>
                    <strong>₹{total}</strong>
                </div>
                <button type="button" className="btn btn-outline" onClick={clearCart}>Empty cart</button>
            </section>

            <form className="cart-summary cart-checkout" onSubmit={handlePlaceOrder}>
                <label className="cart-field">
                    <span>Delivery address</span>
                    <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        rows={3}
                        maxLength={300}
                        placeholder="House no., street, area, city, PIN"
                        autoComplete="street-address"
                    />
                </label>
                <fieldset className="cart-payment">
                    <legend>Payment</legend>
                    <label className={`cart-payment__option ${paymentMethod === 'cod' ? 'is-selected' : ''}`}>
                        <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                        Cash on delivery
                    </label>
                    <label className={`cart-payment__option ${paymentMethod === 'online' ? 'is-selected' : ''}`}>
                        <input type="radio" name="paymentMethod" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} />
                        Pay online (UPI / card)
                    </label>
                </fieldset>
                <button type="submit" className="btn btn-primary" disabled={isPlacing}>
                    {isPlacing ? "Please wait..." : (paymentMethod === "online" ? "Pay ₹" + total : "Place order · ₹" + total)}
                </button>
            </form>
        </main>
    )
}

export default Cart
