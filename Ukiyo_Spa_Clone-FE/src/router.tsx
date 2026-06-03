import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router-dom';
// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
// Client Routes
import Home from './pages/Home/Home';
import Services from './pages/Services/Services';
import DetailCategory from './pages/DetailCategory/DetailCategory';
import DetailService from './pages/DetailService/DetailService';
import NotFound from './pages/NotFound';
// Admin Routes
import AdminLogin from './pages/Admin/AdminLogin';
import ManageServices from './pages/Admin/Services/ManagerServices';
import ManageCategories from './pages/Admin/Categories/ManageCategories';
import ManageRoles from './pages/Admin/Roles/ManageRoles';

import ProtectedRoute from './components/ProtectedRoute';
import ManageAccounts from './pages/Admin/Accounts/ManageAccounts';
import ManageCustomers from './pages/Admin/Customers/ManageCustomers';
import ManageStaffs from './pages/Admin/Staffs/ManageStaffs';
import ManagePromotions from './pages/Admin/Promotions/ManagePromotions';
import ManageBookings from './pages/Admin/Bookings/ManageBookings';
import ManagePayments from './pages/Admin/Payments/ManagePayments';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';


import ClientProtectedRoute from './components/ClientProtectedRoute';
import BookingFlow from './pages/Booking/BookingFlow';
import ProfileLayout from './layouts/ProfileLayout';
import Profile from './pages/Profile/Profile';
import ManageGalleries from './pages/Admin/Gallery/ManageGallery';
import ManageSpecialties from './pages/Admin/Specialties/ManageSpecialties';
import BookingHistory from './pages/Profile/BookingHistory';
import PaymentHistory from './pages/Profile/PaymentHistory';

import SkinAnalysis from './pages/Services/SkinAnalysis';
import Dashboard from './pages/Admin/Dashboard/Dashboard';

export const router = createBrowserRouter(
    createRoutesFromElements(
        <>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* --- KHU VỰC KHÁCH HÀNG --- */}
            <Route path="/" element={<MainLayout />}>
                <Route index element={<Home />} />
                <Route path="soi-da" element={<SkinAnalysis />} />
                <Route path="dich-vu">
                    <Route index element={<Services />} />
                    <Route path=":categorySlug" element={<DetailCategory />} />
                    <Route path=":categorySlug/:serviceSlug" element={<DetailService />} />
                </Route>
            </Route>

            {/* Profile */}
            <Route element={<ClientProtectedRoute />}>
                <Route path="/booking" element={<BookingFlow />} />
                <Route element={<ProfileLayout />}>
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/booking-history" element={<BookingHistory />} />
                    <Route path="/payment-history" element={<PaymentHistory />} />
                </Route>
            </Route>

            {/* --- TRANG LOGIN ADMIN --- */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* --- KHU VỰC ADMIN --- */}
            <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="categories" element={<ManageCategories />} />
                    <Route path="services" element={<ManageServices />} />
                    <Route path="galleries" element={<ManageGalleries />} />
                    <Route path="roles" element={<ManageRoles />} />
                    <Route path="accounts" element={<ManageAccounts />} />
                    <Route path="customers" element={<ManageCustomers />} />
                    <Route path="staffs" element={<ManageStaffs />} />
                    <Route path="specialties" element={<ManageSpecialties />} />
                    <Route path="promotions" element={<ManagePromotions />} />
                    <Route path="bookings" element={<ManageBookings />} />
                    <Route path="payments" element={<ManagePayments />} />
                </Route>
            </Route>

            {/* LỖI 404 */}
            <Route path="*" element={<NotFound />} />
        </>
    )
);