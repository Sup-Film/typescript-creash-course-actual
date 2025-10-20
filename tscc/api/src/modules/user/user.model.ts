export interface UserModel {
  id: string;
  username: string;
  email: string;
  password: string;
}

// ถ้าต้องการให้ UserModel มัน return แค่บาง field เช่น id, username, email โดยไม่เอา password ออกไป เราสามารถสร้าง type ใหม่ขึ้นมาได้ เช่น
// Omit เป็นการตัด field ที่ไม่ต้องการออก ถ้าต้องการจะตัดหลาย field ให้ใช้ union type เช่น 'password' | 'email'
export type ShowUser = Omit<UserModel, 'password' | 'email'>;
// หรือจะใช้ Pick ก็ได้ เช่น
export type ShowUser2 = Pick<UserModel, 'id' | 'username' | 'email'>;
// การใช้ & (intersection) เป็นการรวมฟิลด์ทุก ๆ ฟิลด์เข้าด้วยกัน หรือ จะเป็นการรวม type เข้าด้วยกัน เช่น
export type ValidatePasswordSame = UserModel & {
  // เพิ่ม field ที่ไม่มีใน UserModel เข้าไป
  confirmPassword: string;
};