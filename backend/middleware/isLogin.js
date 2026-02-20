import jwt from "jsonwebtoken";
import User from "../Models/userModels.js";

const isLogin = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    if (!token)
      return res.status(401).send({
        success: false,
        message: "User Unauthorized",
      });

    const decode = jwt.verify(token, process.env.JWT_SECRET);

    if (!decode)
      return res.status(401).send({
        success: false,
        message: "Invalid Token",
      });

    // ⭐ IMPORTANT FIX
    const user = await User.findById(decode.userId).select("-password");

    if (!user)
      return res.status(401).send({
        success: false,
        message: "User not found",
      });

    req.user = user;   // ⭐ now real user object
    next();
  } catch (error) {
    console.log(`error in isLogin middleware ${error.message}`);
    res.status(500).send({
      success: false,
      message: error.message,
    });
  }
};

export default isLogin;
