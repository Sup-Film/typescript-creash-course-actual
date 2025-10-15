import express, { Router } from 'express';
import { userController } from './user.bootstrap';

const router: Router = express.Router();

router.get('/', userController.getAll);

export default router;