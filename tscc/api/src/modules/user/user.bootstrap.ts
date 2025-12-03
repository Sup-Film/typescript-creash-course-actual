import { UserController } from './user.controller';
import { UserModel } from './user.model';
import { UserRepository } from './user.repository';
import { Database } from '@tscc/core';
import { v4 as uuidv4 } from 'uuid';
import { TypedRoutes } from '@tscc/core';

export const route = new TypedRoutes();

// DB
// เราสร้าง instance ของ Database class ขึ้นมา โดยกำหนด generic type เป็น UserModel เพื่อให้ Database class รู้ว่าเราจะเก็บข้อมูลในรูปแบบไหน เพื่อให้ตรงกับ UserModel ที่เราสร้างไว้ และ UserRepository จะได้ใช้ Database instance นี้ในการจัดการข้อมูลผู้ใช้ได้อย่างถูกต้อง
const db = new Database<UserModel>('user', {
  defaultData: [
    {
      id: uuidv4(),
      username: 'John Doe',
      email: 'john@example.com',
      password: '1234',
    },
    {
      id: uuidv4(),
      username: 'Jane Doe',
      email: 'jane@example.com',
      password: '1234',
    },
  ],
});

// Inject dependencies
const userRepository = new UserRepository(db);
export const userController = new UserController(userRepository);
