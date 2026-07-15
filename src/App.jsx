import { Route, Routes } from "react-router-dom";
import RootLayout from "./layouts/RootLayout.jsx";
import ProtectedAdminRoute from "./admin/components/ProtectedAdminRoute.jsx";
import AdminLayout from "./admin/layouts/AdminLayout.jsx";
import AdminDashboard from "./admin/pages/AdminDashboard.jsx";
import UsersPage from "./admin/pages/UsersPage.jsx";
import BooksPage from "./admin/pages/BooksPage.jsx";
import ReportsPage from "./admin/pages/ReportsPage.jsx";
import AnalyticsPage from "./admin/pages/AnalyticsPage.jsx";
import ExchangesPage from "./admin/pages/ExchangesPage.jsx";
import NotificationsPage from "./admin/pages/NotificationsPage.jsx";
import Home from "./pages/Home.jsx";
import Browse from "./pages/Browse.jsx";
import AddBook from "./pages/AddBook.jsx";
import MyBooks from "./pages/MyBooks.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Exchanges from "./pages/Exchanges.jsx";
import Notifications from "./pages/Notifications.jsx";
import Messages from "./pages/Messages.jsx";
import BookDetails from "./pages/BookDetails.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import Terms from "./pages/Terms.jsx";

/**
 * Single root layout keeps Lenis + optional home loader in one place.
 * Nested routes let us pass outlet context (homeReady) to Home-only sections.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<ProtectedAdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="books" element={<BooksPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="exchanges" element={<ExchangesPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
      </Route>
      <Route element={<RootLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/books/:id" element={<BookDetails />} />
        <Route path="/add-book" element={<AddBook />} />
        <Route path="/my-books" element={<MyBooks />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/exchanges" element={<Exchanges />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/messages/:conversationId" element={<Messages />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
      </Route>
    </Routes>
  );
}
