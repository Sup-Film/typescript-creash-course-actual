import path from 'path';
import fs from 'fs/promises';
import fsSync from 'fs';
import { v4 as uuidv4 } from 'uuid';

const databasePrefix = 'data';

// Interface เอาไว้นิยามโครงสร้างของ object แต่จริง ๆ แล้วมันเหมือนกับการใช้ type
export interface DatabaseOptions<Entity> {
  // เนื่องจากเรากำหนด defaultData เป็น Array Entity เราจึงต้องใส่เป็น Entity[] Array of Entity
  defaultData: Entity[];
}

/**
 * Generic Type
 * Generic Type ชื่อ Entity เป็นการกำหนด type parameter ที่เราสามารถกำหนด type อะไรก็ได้ให้กับ Database class ตอนที่เราสร้าง instance ของ Database class ขึ้นมา
 * เช่น new Database<'user'> แบบนี้ก็จะทำให้ Entity เป็น type 'user' หรือ new Database<'product'> แบบนี้ก็จะทำให้ Entity เป็น type 'product'
 * เราสามารถใช้ Entity type parameter นี้ไปกำหนด type ของ method ต่าง ๆ ใน Database class ได้ เช่น readAll(): Entity[] แบบนี้ก็จะทำให้ readAll() return เป็น array ของ type 'user' หรือ 'product' ตามที่เรากำหนดตอนสร้าง instance ของ Database class ขึ้นมา
 *
 * extends object เป็นการจำกัด type parameter ให้ต้องเป็น object เท่านั้น ไม่สามารถเป็น primitive type เช่น string, number, boolean ได้
 */
export class Database<Entity extends object & { id: string }> {
  private databasePath: string;

  /**
   *
   * @param collectionName เป็นการเขียน Short form constructor โดยรวม 4 บรรทัดที่ต้องเขียนด้านล่างนี้ไว้ในด้วยกัน
   *
   * public collectionName: string;
   * constructor(collectionName: string) {
   *   this.collectionName = collectionName;
   * }
   *
   * object type ของ options เราจะสามารถใส่อะไรเข้าไปก็ได้เช่น { max: 100 } หรือ { max: 100, min: 1 } ถ้าเรากำหนด options: object แต่เราสามารถระบุได้ว่าอยากให้ options มี property อะไรบ้าง โดยการกำหนด options: { defaultData: object } แบบนี้ ก็จะทำให้ options ต้องมี property ที่ชื่อ defaultData เท่านั้น
   *
   * ถ้าเราอยากกำหนดให้เป็น optional property คือ อาจจะมีหรือไม่มี property นี้ก็ได้ เราก็สามารถใส่เครื่องหมาย ? ต่อท้ายชื่อ property ได้ เช่น options: { defaultData?: object } แบบนี้ก็จะทำให้ options อาจจะมีหรือไม่มี property ที่ชื่อ defaultData ก็ได้ หรือจะกำหนดให้ parameter options เป็น optional parameter ไปเลยก็ได้ เช่น options?: { defaultData: object } แบบนี้ก็จะทำให้ options อาจจะมีหรือไม่มี parameter นี้ก็ได้
   *
   * การที่เรากำหนด private ไว้ที่ constructor parameter แบบนี้ ถ้าภายใน class นี้เราไม่ได้มี method อะไรที่เรียกใช้ property ตัวนี้เลย มันจะแจ้งว่า property นี้ไม่ได้ถูกใช้งาน (property is declared but its value is never read) ซึ่งถ้าเราอยากให้มันไม่แจ้งเตือน เราสามารถเปลี่ยนจาก private เป็น protected แทนได้ หรือให้เอา private ออกไปเลยก็ได้
   *
   * การใช้ as
   * - เป็นคำสั่งที่ช่วยทำให้เราสามารถระบุ type ของตัวแปรได้อย่างชัดเจนมากขึ้น แต่ข้อควรระวังคือการใช้ as จะใช้ในกรณีที่เรารู้ว่า data type ที่เรากำหนดนั้นถูกต้องแน่นอน เป็นการหลอก TypeScript ให้เชื่อว่า data type นั้นถูกต้อง
   * - มีทางออกคือกานใช้ lib zod ในการ validate data ก่อนที่จะเอาไปใช้ เหมือนใน readAll() method ด้านล่าง
   */
  constructor(
    collectionName: string,
    protected options?: DatabaseOptions<Entity>
  ) {
    this.options = options;

    // แบบนี้ไม่ควรใช้
    // this.databasePath = `${databasePrefix}-${this.collectionName}.json`;

    // แบบนี้ควรใช้
    this.databasePath = path.join(databasePrefix, collectionName + '.json');
  }

  async init() {
    // ถ้า options เป็น undefined เราจะใช้ defaultData เป็น empty array แทน
    const defaultData = this.options?.defaultData ?? [];
    if (!fsSync.existsSync(this.databasePath)) {
      await fs.mkdir(databasePrefix, { recursive: true });
      await fs.writeFile(
        this.databasePath,
        JSON.stringify(defaultData, null, 2),
        'utf8'
      );
    }
    return this;
  }

  async readAll() {
    await this.init();
    const data = await fs.readFile(this.databasePath, 'utf-8');
    return JSON.parse(data) as Entity[];
  }

  async read(id: string) {
    const data = await this.readAll();
    return data.find((item) => item.id === id);
  }

  async update(input: Entity) {
    const data = await this.readAll();
    const index = data.findIndex((item) => item.id === input.id);
    data[index] = {
      ...data[index],
      ...input,
    } as Entity;
    await fs.writeFile(this.databasePath, JSON.stringify(data, null, 2));
  }

  async delete(id: string) {
    const data = await this.readAll();
    const index = data.findIndex((item) => item.id === id);
    data.splice(index, 1);
    await fs.writeFile(this.databasePath, JSON.stringify(data, null, 2));
  }

  async insert(input: Entity) {
    const data = await this.readAll();
    // Add a new change
    data.push({
      ...input,
      id: uuidv4(),
    } as Entity);
    await fs.writeFile(this.databasePath, JSON.stringify(data, null, 2));
  }
}
