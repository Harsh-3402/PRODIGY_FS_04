import User from "../Models/userModels.js";
import bcryptjs from "bcryptjs";
import jwtToken from "../utils/jwtwebToken.js";

export const userRegister = async (req, res) => {
  try {
    const { fullname, username, email, gender, password } = req.body;

    // 🔹 Basic validation
    if (!fullname || !username || !email || !gender || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // 🔹 Check if username OR email already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username or Email already exists",
      });
    }

    // 🔹 Hash password
    const hashPassword = bcryptjs.hashSync(password, 10);

    // 🔥 Get uploaded image (from multer)
    const image = req.file ? `/uploads/${req.file.filename}` : "";

    // 🔹 Create user
    const newUser = await User.create({
      fullname,
      username,
      email,
      password: hashPassword,
      gender,
      image,   // ✅ store uploaded image path
    });

    // 🔹 Generate JWT
    jwtToken(newUser._id, res);

    // 🔹 Response
    res.status(201).json({
      success: true,
      _id: newUser._id,
      fullname: newUser.fullname,
      username: newUser.username,
      image: newUser.image,
      email: newUser.email,
      message: "User Registered Successfully",
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Email doesn't exist. Please register.",
      });
    }

    const comparePass = bcryptjs.compareSync(password, user.password);

    if (!comparePass) {
      return res.status(400).json({
        success: false,
        message: "Email or Password doesn't match",
      });
    }

    jwtToken(user._id, res);

    res.status(200).json({
      success: true,
      _id: user._id,
      fullname: user.fullname,
      username: user.username,
      image: user.image,
      email: user.email,
      message: "Successfully Logged In",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const userLogOut = async (req, res) => {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      sameSite: "lax", // must match login cookie
      secure: false,   // true if using HTTPS in production
      path: "/",       // usually "/"
    });

    res.status(200).json({
      success: true,
      message: "User Logged Out",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};