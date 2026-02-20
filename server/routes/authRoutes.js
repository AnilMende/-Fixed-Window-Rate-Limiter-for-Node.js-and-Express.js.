import express from 'express';
import { handleLogin, handleRegister } from '../controllers/authControllers.js';
import { manualAuthLimiter } from '../middlewares/authMiddleware.js';

const authRouter = express.Router();

authRouter.post("/register", manualAuthLimiter, handleRegister);

authRouter.post("/login", manualAuthLimiter,  handleLogin);

export default authRouter;