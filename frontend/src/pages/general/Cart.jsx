import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import EmptyState from '../../components/EmptyState'
import '../../styles/cart.css'

// the user's cart: change quantities, remove dishes, see the total
const Cart = () => {
    const { cart, total, changeQuantity, removeFromCart, clearCart } = useCart()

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
        </main>
    )
}

export default Cart
