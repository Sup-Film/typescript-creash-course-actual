import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../errors';
import { BaseResponse } from '../response';

export function globalErrorHanlder(
  error: unknown,
  request: Request,
  response: Response<BaseResponse>,
  next: NextFunction
) {
  let statusCode = 500;
  let message = '';

  if (error instanceof HttpError) {
    statusCode = error.statusCode;
    message = error.message;
  }

  if (error instanceof Error) {
    console.log(`${error.name}: ${error.message}`);
    message = error.message;
  } else {
    console.log('An unknown error occurred');
    // เมื่ออยู่ในเงื่อนไข else เรารู้ว่า error ไม่ใช่ type ของ Error แน่นอน
    // ดังนั้นเราสามารถแปลง error เป็น string ได้อย่างปลอดภัย
    // เป็นสิ่งที่ควรทำเมื่อเราต้องการ log ข้อความของ error ที่ไม่รู้จัก
    message = `An unknown error occurred: ${String(error)}`;
  }

  response.status(statusCode).send({
    success: false,
    data: null,
    message,
    traceStack:
      process.env.NODE_ENV === 'development' && error instanceof Error
        ? error.stack
        : undefined,
  });
}

/**
 * @description
 * ทุกครั้งที่เรามีการใช้ if else ไปครอบกับ data ที่มีความเป็นไปได้มากกว่า 1 ค่า
 * ทุกครั้งที่เราทำ Guard Type มันจะช่วยลดความเป็นไปได้ของ data ลง
 * ทำให้ภายในบล็อคนั้น data จะมีความเป็นไปได้ที่น้อยลง
 *
 * ตัวอย่างเช่น
 * data มีความเป็นไปได้ 4 ค่า คือ 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
 * เมื่อเราทำ if (data === 'UP') {...} else {...}
 * ภายในบล็อก if data จะมีความเป็นไปได้แค่ 'UP'
 * ภายในบล็อก else data จะมีความเป็นไปได้แค่ 'DOWN' | 'LEFT' | 'RIGHT'
 *
 * ซึ่ง TypeScript จะช่วยลดความเป็นไปได้ของ data ให้อัตโนมัติ
 *
 * แต่ถ้าเราต้องการให้ data มีความเป็นไปได้แค่ 2 ค่าในบล็อก else
 * เราสามารถใช้การทำ Guard Type ซ้อนกันได้
 *
 * เช่น
 * if (data === 'UP') {
 *   data เป็น 'UP'
 * } else if (data === 'DOWN') {
 *   data เป็น 'DOWN'
 * } else {
 *   data เป็น 'LEFT' | 'RIGHT'
 * }
 */
// type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

// function main(data: Direction) {
//   if (data === 'UP') {
//     data;
//   } else if (data === 'DOWN') {
//     data;
//   } else {
//     data;
//   }
// }
