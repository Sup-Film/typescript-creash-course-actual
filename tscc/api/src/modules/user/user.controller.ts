import type { Request } from 'express';
import { UserRepository } from './user.repository';
import { BaseController } from '@tscc/core';
import { BaseResponse } from '@tscc/core';
import { UserModel } from './user.model';
import { z } from 'zod';
import { route } from './user.bootstrap';

export class UserController extends BaseController {
  constructor(public userRepository: UserRepository) {
    // เวลามีการทำ Inheritance (extends) เราต้องเรียก super() ก่อนเสมอ
    super();
  }

  /**
   * Read a list of users
   */
  // method getAll กำหนด type เป็น Promise ที่จะ return ค่า BaseResponse ที่มี data เป็น array ของ UserModel
  async getAll(): Promise<BaseResponse<UserModel[]>> {
    return {
      data: await this.userRepository.getAll(),
    };
  }

  /**
   * Read a single user
   */
  async get(req: Request): Promise<BaseResponse<UserModel>> {
    return {
      data: await this.userRepository.get(req.params.id),
    };
  }

  /**
   * Create a new user
   */
  // async create(req: Request): Promise<BaseResponse> {
  //   console.log(req.body);
  //   await this.userRepository.create(req.body);
  //   return {
  //     message: 'User created successfully',
  //   };
  // }
  create = route
    .post('/')
    .body(
      z.object({
        username: z.string(),
        email: z.string(),
        password: z.string().min(4),
      })
    )
    .handler((req) => {
      req.body.username;
      req.body.email;
      req.body.password;

      return this.userRepository.create(req.body);
    });

  /**
   * Update a user
   */
  async update(req: Request): Promise<BaseResponse> {
    await this.userRepository.update({
      ...req.body,
      id: req.params.id,
    });
    return {
      message: 'User updated successfully',
    };
  }

  /**
   * Delete a user
   */
  async delete(req: Request): Promise<BaseResponse> {
    await this.userRepository.delete(req.params.id);
    return {
      message: 'User deleted successfully',
    };
  }
}
