import express, { Router } from 'express';
import { userController } from './user.bootstrap';

const router: Router = express.Router();

router.get('/', userController.getAll);
router.get('/:id', userController.get);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.delete('/:id', userController.delete);

export default router;
