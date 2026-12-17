import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  validateLogin,
  validateLogout,
  validateRefresh,
  validateRegister,
} from '../middleware/validate.middleware.js';

const router = Router();

router.post('/register', validateRegister, AuthController.register);
router.post('/login', validateLogin, AuthController.login);
router.post('/refresh', validateRefresh, AuthController.refresh);
router.post('/logout', validateLogout, AuthController.logout);
router.get('/me', authenticate, AuthController.me);

export default router;
