import express from "express"
import { userLogOut, userLogin, userRegister } from "../routControlers/userroutControler.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/register", upload.single("image"), userRegister);

router.post('/login',userLogin)

router.post('/logout',userLogOut)

export default router