/**
 * Typescript เราสามารถตั่งค่า Default Generic Type ได้
 * โดยการใส่ = ตามด้วย Type ที่ต้องการ
 * ในที่นี้เราตั้งค่า Default Generic Type ของ BaseResponse เป็น unknown เป็นค่าที่เราไม่รู้ว่ามันคืออะไร
 * ทำให้ถ้าเราไม่ระบุ Generic Type ตอนใช้งาน BaseResponse
 * มันจะใช้ unknown เป็นค่า Default แทน
 */

export interface BaseResponse<T = unknown> {
  message?: string;
  success?: boolean;
  data?: T;
  traceStack?: string;
}
