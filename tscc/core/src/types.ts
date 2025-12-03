// เป็น Utility Type ที่เราประกาศ type มาตัวนึงตั่งชื่อว่า MaybePromise และรับ Generic Type มา 1 ตัวชื่อว่า T โดยที่ result ของมันจะเป็น T หรือเป็น Promise ของ T ก็ได้
export type MaybePromise<T> = T | Promise<T>;

// type A = MaybePromise<string>; // A จะเป็น string หรือ Promise<string>