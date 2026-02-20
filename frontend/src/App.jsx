import Login from "./login/Login.jsx";
import Register from "./register/Register.jsx";
import Home from "./home/Home.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Route, Routes, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

function App() {
  const { authUser } = useAuth(); // check login state

  return (
    <>
      <div className="p-2 w-screen h-screen flex items-center justify-center">
        <Routes>

          {/* Default Route */}
          <Route
            path="/"
            element={authUser ? <Home /> : <Navigate to="/login" />}
          />

          {/* Login */}
          <Route
            path="/login"
            element={!authUser ? <Login /> : <Navigate to="/" />}
          />

          {/* Register */}
          <Route
            path="/register"
            element={!authUser ? <Register /> : <Navigate to="/" />}
          />

        </Routes>

        <ToastContainer />
      </div>
    </>
  );
}

export default App;
