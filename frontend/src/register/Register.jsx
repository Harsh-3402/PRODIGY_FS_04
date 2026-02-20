import axios from "axios";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { setAuthUser } = useAuth();

  const [loading, setLoading] = useState(false);

  const [inputData, setInputData] = useState({
    fullname: "",
    username: "",
    email: "",
    password: "",
    confpassword: "",
    gender: "",
  });

  const handelInput = (e) => {
    setInputData({
      ...inputData,
      [e.target.id]: e.target.value,
    });
  };

  const selectGender = (gender) => {
    setInputData((prev) => ({
      ...prev,
      gender,
    }));
  };

  const handelSubmit = async (e) => {
    e.preventDefault();

    if (inputData.password !== inputData.confpassword) {
      return toast.error("Passwords do not match");
    }

    if (!inputData.gender) {
      return toast.error("Please select gender");
    }

    try {
      setLoading(true);

      const response = await axios.post("/api/auth/register", {
        fullname: inputData.fullname,
        username: inputData.username,
        email: inputData.email,
        password: inputData.password,
        gender: inputData.gender,
      });

      const data = response.data;

      toast.success(data?.message || "Registered Successfully!");
      localStorage.setItem("chatapp", JSON.stringify(data));
      setAuthUser(data);

      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4  from-[#0f2027] via-[#203a43] to-[#2c5364]">
      <div className="w-full max-w-md p-6 rounded-2xl shadow-xl backdrop-blur-lg bg-white/10 border border-white/20 text-white">
        
        <h1 className="text-3xl font-bold text-center mb-6">
          Register <span className="text-sky-300">Chatters</span>
        </h1>

        <form onSubmit={handelSubmit} className="flex flex-col gap-4">

          {/* Inputs */}
          {["fullname", "username", "email", "password", "confpassword"].map((field) => (
            <input
              key={field}
              id={field}
              type={field.includes("password") ? "password" : field === "email" ? "email" : "text"}
              value={inputData[field]}
              onChange={handelInput}
              placeholder={field === "confpassword" ? "Confirm Password" : field}
              required
              className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 outline-none placeholder-white/70"
            />
          ))}

          {/* Gender */}
          <div className="flex gap-4 justify-center">
            <button
              type="button"
              onClick={() => selectGender("male")}
              className={`px-4 py-2 rounded-lg border ${
                inputData.gender === "male"
                  ? "bg-sky-500 text-white"
                  : "bg-white/20"
              }`}
            >
              Male
            </button>

            <button
              type="button"
              onClick={() => selectGender("female")}
              className={`px-4 py-2 rounded-lg border ${
                inputData.gender === "female"
                  ? "bg-sky-500 text-white"
                  : "bg-white/20"
              }`}
            >
              Female
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-black hover:bg-gray-900 transition"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="text-center text-sm mt-4">
          Already have account?{" "}
          <Link to="/login" className="text-sky-300 font-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
