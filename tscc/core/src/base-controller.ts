import autoBind from "auto-bind";

export abstract class BaseController {
  constructor() {

    /**
     * Auto bind all methods to the instance
     * เพื่อให้เราไม่ต้อง bind this ในทุก ๆ method เอง
     * โดย auto-bind จะ bind this ให้กับทุก method ที่เป็น function ของ class นี้
     * ยกเว้น constructor
     */
    autoBind(this);
  }
}