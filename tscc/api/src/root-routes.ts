import type { Request, Response, Router } from 'express';
import express from 'express';
import { userRoutes } from './modules/user';

const router: Router = express.Router();

router.use('/users', userRoutes);

router.use('/', (req: Request, res: Response) => {
  res.json({ message: 'Hello API' });
});


export default router;
