import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { BaseResponse } from './response';
import { MaybePromise } from './types';

// สร้าง Type เอาไว้กำหนด type อื่น ๆ ได้เช่น กำหนด type ให้กับ shape ของฟังก์ชันได้ เพื่อบอกว่า เราต้องการ function ที่หน้าตาแบบนี้เท่านั้นนะ และ function นี้จะต้อง return ค่าเป็น Object ที่มีโครงสร้างตาม BaseResponse เท่านั้น *นี่คือตัวอย่างการสร้าง type*
export type RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => MaybePromise<BaseResponse>;

/**
 *
 * @param fn (fn: (...args: any[]) => any) หมายความว่ารับฟังก์ชันอะไรก็ตาม
 * @returns => (req: Request, res: Response, next: NextFunction) และจะ return shape ของ express เสร็จแล้วนำ Function ตัวนั้นมาหุ้มด้วย Promise.resolve เพื่อจัดการกับฟังก์ชันที่อาจจะเป็น asynchronous ได้ และ catch ให้แล้วก็ pass error ไปยัง next อัตโนมัติไปยัง payload ของ middleware ตัวถัดไปเพื่อไม่ให้มัน catch จริง ๆ
 */
export const catchAsync =
  (fn: (...args: any[]) => any) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch((err) => next(err));
  };

export class Router {
  constructor(public readonly instance: express.Router = express.Router()) {}

  private extractHandlers(handlers: RequestHandler[]) {
    const handler = handlers[handlers.length - 1];
    const middlewares = handlers.slice(0, handlers.length - 1);
    return { handler, middlewares };
  }

  /**
   * ฟังก์ชัน higher-order ที่รับ handler จริงของเรา แล้วสร้าง middleware ใหม่ขึ้นมาหุ้ม
   * เพื่อให้ทุก response วิ่งผ่าน preRequest ก่อนเสมอ ผลลัพธ์ที่ handler return ออกมา
   * จะถูก map ให้เป็น BaseResponse อย่างชัดเจน (เพิ่ม success/message เอง) แทนการให้ handler
   * ส่ง res.json() ตรง ๆ ทำให้ format ของ response อยู่ในมาตรฐานเดียวทั้งระบบ
   *
   * คำว่า Higher-Order Function (HOF) หมายถึงฟังก์ชันที่รับฟังก์ชันอื่นเป็นพารามิเตอร์ หรือคืนค่าเป็นฟังก์ชันใหม่
   * ซึ่ง preRequest ทำทั้งสองอย่าง: รับ handler เข้ามาเก็บไว้ใน closure และ return middleware function
   * ให้ Express ใช้งานต่อ ทำให้เราควบคุมพฤติกรรมของ handler ได้จากส่วนกลาง
   *
   * นอกจากนี้ preRequest ยังถูกครอบด้วย catchAsync อีกชั้น เพื่อจัดการ Promise ที่ reject
   * แล้วส่ง error ต่อให้ next() ซึ่งตรงกับ pattern ของ Express ในการไหลไปยัง error middleware
   * อัตโนมัติ โดยที่ handler ไม่ต้องเขียน try/catch เอง
   */
  private preRequest(handler: RequestHandler) {
    const invokedHandler = async (
      req: Request,
      res: Response,
      next: NextFunction
    ) => {
      const result = await handler(req, res, next);
      return res.send({
        success: true,
        message: 'Request successful',
        ...result,
      } satisfies BaseResponse);
    };
    return catchAsync(invokedHandler);
  }

  // เดิมทีแล้วของ express เมื่อเราต้องการจะใส่ middlewares เราจะทำการใส่ไว้ด้านหน้าของ route handler เสมอ ดังนั้นเวลาเราต้องการเขียน interface ครอบตัว Router ของ express เราก็จะต้องเขียน RequestHandler[] ซึ่งจริง ๆ แล้ว express มี RequestHandler ให้อยู่แล้ว แต่ในกรณีนี้เราไม่ต้องการ Interface เดิมของ express เพราะว่ามันไม่มีการระบุ Type ที่แน่นพอ ซึ่งการเขียน Interface ใหม่นี้ใน RequestHandler[] นี้จะรับฟังก์ชันเป็น Array และใช้ spread เพื่อรับว่า parameters ตัวแรกเป็น string และตัวถัด ๆ ไปเป็น Function กี่ตัวก็ได้
  get(path: string, ...handlers: RequestHandler[]) {
    const { handler, middlewares } = this.extractHandlers(handlers);
    this.instance.get(path, middlewares, this.preRequest(handler));
  }

  post(path: string, ...handlers: RequestHandler[]) {
    const { handler, middlewares } = this.extractHandlers(handlers);
    this.instance.post(path, middlewares, this.preRequest(handler));
  }

  put(path: string, ...handlers: RequestHandler[]) {
    const { handler, middlewares } = this.extractHandlers(handlers);
    this.instance.put(path, middlewares, this.preRequest(handler));
  }

  delete(path: string, ...handlers: RequestHandler[]) {
    const { handler, middlewares } = this.extractHandlers(handlers);
    this.instance.delete(path, middlewares, this.preRequest(handler));
  }
}
