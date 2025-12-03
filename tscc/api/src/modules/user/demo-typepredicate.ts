/**
 * ถ้าเราไม่รู้ว่า Type ของ value ที่เข้ามาเป็นอะไรให้เรากำหนดเป็น type unknown
 * และให้ทำการ Guard Type เพื่อตรวจสอบ Type ของ value ได้
 */
function converToUpperCase(value: unknown) {
  if (typeof value === 'string') {
    return value.toUpperCase();
  }

  return value;
}

console.log(converToUpperCase('test'));

/**
 * ในการ Refactor โค้ดเป็น Type script เราจะต้องใช้สิ่งที่เรียกว่า Type Predicate
 * เพื่อช่วยให้ TypeScript รู้ว่าในเงื่อนไขนั้น ๆ ตัวแปรมี Type อะไร
 * ตัวอย่างเช่น
 * ถ้าเราต้องการตรวจสอบว่า value เป็น string หรือไม่
 * เราสามารถสร้างฟังก์ชันที่มี Type Predicate ได้ดังนี้
 */
function isString(value: unknown): value is string {
  // value is string คือการบอกกับ TypeScript ว่า ถ้าฟังก์ชันนี้ return true แสดงว่า value มี type เป็น string
  return typeof value === 'string';
}

function convertToLowerCase(value: unknown) {
  // ใช้ฟังก์ชัน isString เป็น Guard Type เพื่อตรวจสอบว่า value เป็น string หรือไม่
  // ถ้าเราไม่ทำ Type Predicate TypeScript จะไม่รู้ว่า value เป็น string ในบล็อกนี้ และ จะเกิด error ขึ้นเมื่อเราพยายามเรียกใช้เมธอด toLowerCase() เพราะมันไม่แน่ใจว่า value เป็น string จริงหรือไม่
  if (isString(value)) {
    return value.toLowerCase();
  }

  return value;
}
console.log(convertToLowerCase('TEST'));

import { z } from 'zod';

const arraySchema = z.array(z.number());

function isNumberOfArray(value: unknown): value is number[] {
  return arraySchema.safeParse(value).success;
}

function multipleDouble(value: unknown) {
  if (isNumberOfArray(value)) {
    return value.map((value) => value * 2);
  }

  return value;
}

console.log(multipleDouble([1, 2, 3]));
