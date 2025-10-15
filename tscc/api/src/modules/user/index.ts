// รวมการ export ไว้ในไฟล์เดียว เพื่อให้ผู้ใช้ module import ทุกอย่างจาก index.ts ได้สะดวก
// เราตั้งชื่อ userRoutes เพื่อให้ไฟล์อื่น import เป็นชื่อเฉพาะ แทนการใช้ default export จาก user.route.ts โดยตรง
export { default as userRoutes } from './user.route';
