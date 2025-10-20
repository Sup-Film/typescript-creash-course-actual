import type { Request, Response } from 'express';
import { UserRepository } from './user.repository';
import { BaseController } from '@tscc/core';

export class UserController extends BaseController {
  constructor(public userRepository: UserRepository)  {
    // เวลามีการทำ Inheritance (extends) เราต้องเรียก super() ก่อนเสมอ
    super();
  }

  /**
   * Read a list of users
   */
  async getAll(req: Request, res: Response) {
    return res.json({
      data: await this.userRepository.getAll(),
    });
  }

  /**
   * Read a single user
   */
  async get(req: Request, res: Response) {
    return res.json({
      data: await this.userRepository.get(req.params.id),
    });
  }

  /**
   * Create a new user
   */
  async create(req: Request, res: Response) {
    console.log(req.body);
    await this.userRepository.create(req.body);
    return res.json({
      message: 'User created successfully',
    });
  }

  /**
   * Update a user
   */
  async update(req: Request, res: Response) {
    await this.userRepository.update({
      ...req.body,
      id: req.params.id,
    });
    return res.json({
      message: 'User updated successfully',
    });
  }

  /**
   * Delete a user
   */
  async delete(req: Request, res: Response) {
    await this.userRepository.delete(req.params.id);
    return res.json({
      message: 'User deleted successfully',
    });
  }
}
