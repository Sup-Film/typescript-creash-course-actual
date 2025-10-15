import path from 'path';
import fs from 'fs/promises';
import fsSync from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

const databasePrefix = 'data';

// Interface เอาไว้นิยามโครงสร้างของ object แต่จริง ๆ แล้วมันเหมือนกับการใช้ type
export interface DatabaseOptions<Entity> {
  defaultData: Entity[];
}


export class Database {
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
   */
  constructor(collectionName: string, protected options?: DatabaseOptions) {
    this.options = options;

    // แบบนี้ไม่ควรใช้
    // this.databasePath = `${databasePrefix}-${this.collectionName}.json`;

    // แบบนี้ควรใช้
    this.databasePath = path.join(databasePrefix, collectionName + '.json');
  }

  async init() {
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
    return JSON.parse(data) as any[];
  }

  async read(id: string) {
    const data = await this.readAll();
    return data.find((item) => item.id === id);
  }

  async update(input: any) {
    const data = await this.readAll();
    const index = data.findIndex((item) => item.id === input.id);
    data[index] = {
      ...data[index],
      ...input,
    } as any;
    await fs.writeFile(this.databasePath, JSON.stringify(data, null, 2));
  }

  async delete(id: string) {
    const data = await this.readAll();
    const index = data.findIndex((item) => item.id === id);
    data.splice(index, 1);
    await fs.writeFile(this.databasePath, JSON.stringify(data, null, 2));
  }

  async insert(input: any) {
    const data = await this.readAll();
    // Add a new change
    data.push({
      ...input,
      id: uuidv4(),
    } as any);
    await fs.writeFile(this.databasePath, JSON.stringify(data, null, 2));
  }
}

const database = new Database('user', { defaultData: { name: 'John' } });
console.log(database);
