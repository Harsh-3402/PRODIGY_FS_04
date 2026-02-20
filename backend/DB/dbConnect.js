import mongoose from "mongoose";

const dbConnect = async () => {
  console.log(process.env.MONGODB_URL);
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("DB connected Successfully");
  } catch (error) {
    console.error("DB Connection Error:", error.message);
    process.exit(1); // stop server if DB fails
  }
};

export default dbConnect;
