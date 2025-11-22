import express from "express";
import { toggleActive } from "../controllers/authController.js";

const router = express.Router();

router.post("/toggle-active", toggleActive);

export default router;
