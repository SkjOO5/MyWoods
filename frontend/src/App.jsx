// App.jsx
import { Routes, Route, Navigate } from "react-router";
import About from "./routes/About";
import Contact from "./routes/Contact";
import Woods from "./routes/Woods/pages";
import Home from "./routes/Home";
import CMS from "./routes/cms";
import Login from "./routes/Login";
import Header from "./components/compound/Header";
import Footer from "./components/compound/Footer";
import { AuthProvider, useAuth } from "./context/AuthContext";

// ─── Protected Route wrapper ─────────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null; // Wait for auth to restore from localStorage
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// ─── App inner (needs AuthProvider above) ────────────────────────────────────
function AppInner() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/woods" element={<Woods />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/cms"
          element={
            <ProtectedRoute>
              <CMS />
            </ProtectedRoute>
          }
        />
        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;