import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Import Portal Pages (matching your folder structure)
import ForgotPassword from './pages/auth/ForgotPassword';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Catalog from './pages/portal/Catalog';
import Product from './pages/portal/Product';
import Cart from './pages/portal/Cart';
import Checkout from './pages/portal/Checkout';
import Profile from './pages/portal/Profile';

function App() {
  return (
    <Router>
      <Routes>
        {/* Redirect the root URL to the Catalog for now */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/catalog" />} />

        {/* Customer Portal Routes */}
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/product" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}

export default App;