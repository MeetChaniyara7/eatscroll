import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

// CartContext shares the cart with every page (no backend needed)
// the cart is saved in localStorage, so it is still there after a page refresh
//
// cart = {
//   foodPartner: { _id, name },                 // a cart holds dishes from ONE restaurant only
//   items: [ { _id, name, price, quantity } ]
// }
const CartContext = createContext(null)

const STORAGE_KEY = "eatscroll-cart"
const EMPTY_CART = { foodPartner: null, items: [] }

// read the saved cart (or an empty one if nothing is saved / the saved text is broken)
const loadCart = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)
        return saved ? JSON.parse(saved) : EMPTY_CART
    } catch {
        return EMPTY_CART
    }
}

export const CartProvider = ({ children }) => {
    const { role, loading } = useAuth()
    const [ cart, setCart ] = useState(loadCart)

    // save the cart every time it changes
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
    }, [ cart ])

    // only users have a cart: empty it when nobody (or a partner) is logged in, e.g. after logout
    useEffect(() => {
        if (!loading && role !== "user") {
            setCart(EMPTY_CART)
        }
    }, [ role, loading ])

    // add one of this food to the cart
    // returns false if the user said "no" to replacing a cart from another restaurant
    const addToCart = (food) => {
        const partner = food.foodPartner

        // the cart has dishes from another restaurant: ask first
        if (cart.foodPartner && cart.foodPartner._id !== partner._id) {
            const replace = window.confirm(
                `Your cart has dishes from ${cart.foodPartner.name}. Empty it and add this dish from ${partner.name} instead?`
            )
            if (!replace) return false

            setCart({
                foodPartner: { _id: partner._id, name: partner.name },
                items: [ { _id: food._id, name: food.name, price: food.price, quantity: 1 } ]
            })
            return true
        }

        setCart((prev) => {
            const alreadyInCart = prev.items.find((item) => item._id === food._id)

            const items = alreadyInCart
                ? prev.items.map((item) => item._id === food._id ? { ...item, quantity: item.quantity + 1 } : item) // one more
                : [ ...prev.items, { _id: food._id, name: food.name, price: food.price, quantity: 1 } ]           // new dish

            return { foodPartner: { _id: partner._id, name: partner.name }, items }
        })
        return true
    }

    // set the quantity of a dish (0 removes it)
    const changeQuantity = (foodId, quantity) => {
        setCart((prev) => {
            const items = quantity <= 0
                ? prev.items.filter((item) => item._id !== foodId)
                : prev.items.map((item) => item._id === foodId ? { ...item, quantity } : item)

            // the last dish was removed: the cart no longer belongs to a restaurant
            return items.length === 0 ? EMPTY_CART : { ...prev, items }
        })
    }

    const removeFromCart = (foodId) => changeQuantity(foodId, 0)

    const clearCart = () => setCart(EMPTY_CART)

    // numbers worked out from the items (not saved separately, so they can never be out of date)
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0)
    const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    return (
        <CartContext.Provider value={{ cart, itemCount, total, addToCart, changeQuantity, removeFromCart, clearCart }}>
            {children}
        </CartContext.Provider>
    )
}

// use this in any component: const { cart, addToCart, itemCount } = useCart()
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
