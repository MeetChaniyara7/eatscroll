import React, { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import UserRegister from '../pages/auth/UserRegister';
import ChooseRegister from '../pages/auth/ChooseRegister';
import UserLogin from '../pages/auth/UserLogin';
import FoodPartnerRegister from '../pages/auth/FoodPartnerRegister';
import FoodPartnerLogin from '../pages/auth/FoodPartnerLogin';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import VerifyEmail from '../pages/auth/VerifyEmail';
import Landing from '../pages/general/Landing';
import Home from '../pages/general/Home';
import Saved from '../pages/general/Saved';
import Search from '../pages/general/Search';
import UserProfile from '../pages/general/UserProfile';
import Cart from '../pages/general/Cart';
import Orders from '../pages/general/Orders';
import NearMe from '../pages/general/NearMe';
import NotFound from '../pages/general/NotFound';
import BottomNav from '../components/BottomNav';
import PartnerNav from '../components/PartnerNav';
import ProtectedRoute from '../components/ProtectedRoute';
import GuestRoute from '../components/GuestRoute';
import CreateFood from '../pages/food-partner/CreateFood';
import Profile from '../pages/food-partner/Profile';
import PartnerOrders from '../pages/food-partner/PartnerOrders';
import AdminPage from '../pages/admin/AdminPage';
import { useAuth } from '../context/AuthContext';

// the dashboard uses the big chart library (recharts), so it's loaded only when a partner opens it
// this keeps the app fast for diners, who never see the dashboard
const Dashboard = lazy(() => import('../pages/food-partner/Dashboard'));

// a store page can be opened by anyone, so show the nav that matches who is logged in
const NavForRole = () => {
    const { role } = useAuth()

    if (role === "partner") return <PartnerNav />
    if (role === "user") return <BottomNav />
    return null
}

// all the pages of the app
// key={location.pathname} makes the page fade in again every time the URL changes
const AllRoutes = () => {
    const location = useLocation()

    return (
        <div key={location.pathname} className="page-fade">
            <Routes>
                {/* landing, login and register pages: only for people who are NOT logged in */}
                <Route path="/" element={<GuestRoute><Landing /></GuestRoute>} />
                <Route path="/register" element={<GuestRoute><ChooseRegister /></GuestRoute>} />
                <Route path="/user/register" element={<GuestRoute><UserRegister /></GuestRoute>} />
                <Route path="/user/login" element={<GuestRoute><UserLogin /></GuestRoute>} />
                <Route path="/food-partner/register" element={<GuestRoute><FoodPartnerRegister /></GuestRoute>} />
                <Route path="/food-partner/login" element={<GuestRoute><FoodPartnerLogin /></GuestRoute>} />

                <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
                <Route path="/reset-password" element={<GuestRoute><ResetPassword /></GuestRoute>} />

                {/* opened from the email: works logged in or not */}
                <Route path="/verify-email" element={<VerifyEmail />} />

                {/* user pages */}
                <Route path="/feed" element={<ProtectedRoute role="user"><Home /><BottomNav /></ProtectedRoute>} />
                <Route path="/search" element={<ProtectedRoute role="user"><Search /><BottomNav /></ProtectedRoute>} />
                <Route path="/saved" element={<ProtectedRoute role="user"><Saved /><BottomNav /></ProtectedRoute>} />
                <Route path="/nearby" element={<ProtectedRoute role="user"><NearMe /><BottomNav /></ProtectedRoute>} />
                <Route path="/cart" element={<ProtectedRoute role="user"><Cart /><BottomNav /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute role="user"><Orders /><BottomNav /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute role="user"><UserProfile /><BottomNav /></ProtectedRoute>} />

                {/* food partner pages */}
                <Route path="/dashboard" element={<ProtectedRoute role="partner"><Suspense fallback={<p className="page-loading">Loading...</p>}><Dashboard /></Suspense><PartnerNav /></ProtectedRoute>} />
                <Route path="/partner/orders" element={<ProtectedRoute role="partner"><PartnerOrders /><PartnerNav /></ProtectedRoute>} />
                <Route path="/create-food" element={<ProtectedRoute role="partner"><CreateFood /><PartnerNav /></ProtectedRoute>} />

                {/* admin page */}
                <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPage /></ProtectedRoute>} />

                {/* public page */}
                <Route path="/food-partner/:id" element={<><Profile /><NavForRole /></>} />

                {/* any other URL */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </div>
    )
}

const AppRoutes = () => {
    return (
        <Router>
            <AllRoutes />
        </Router>
    )
}

export default AppRoutes
