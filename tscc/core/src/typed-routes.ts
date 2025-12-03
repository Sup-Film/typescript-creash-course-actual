import { Request, Response } from 'express';
import { z } from 'zod';

export class TypedRoutes {
  post(path: string) {
    return new TypedRouteshandler(path, 'post');
  }
}

// TypedHandler รับ generic type 3 ตัว คือ Tquery, Tbody, Tparams ซึ่งแต่ละตัวจะต้องเป็น zod schema type แล้ว shape จะ return object ที่เป็น context ที่มี req และ res โดยที่ req จะมี type ของ params, body, query ที่ถูก infer มาจาก generic type ที่ส่งเข้ามา
export type TypedHandler<
  Tquery extends z.ZodTypeAny,
  Tbody extends z.ZodTypeAny,
  Tparams extends z.ZodTypeAny
> = (context: {
  req: Request<z.infer<Tparams>, any, z.infer<Tbody>, z.infer<Tquery>>;
  res: Response<any>;
}) => Promise<any>;

export class TypedRouteshandler<
  RouteQuery extends z.ZodTypeAny,
  RouteBody extends z.ZodTypeAny,
  RouteParams extends z.ZodTypeAny
> {
  // ประกาศฟิลด์ เป็น object ที่มี key เป็น query, body, params และ empty object เป็นค่าเริ่มต้น
  schema: {
    query?: z.ZodTypeAny;
    body?: z.ZodTypeAny;
    params?: z.ZodTypeAny;
  } = {};

  constructor(private readonly path: string, private readonly method: string) {}

  query<Query extends z.ZodTypeAny>(schema: Query) {
    this.schema.query = schema;
    return this;
  }

  body<Body extends z.ZodTypeAny>(schema: Body) {
    this.schema.body = schema;
    return this;
  }

  params<Params extends z.ZodTypeAny>(schema: Params) {
    this.schema.params = schema;
    return this;
  }

  // Handler รับอะไรมา และทำการ validate body และส่งออกไป
  handler(handler: TypedHandler<RouteQuery, RouteBody, RouteParams>) {
    const invokeHandler = async (req: Request, res: Response) => {
      console.log('handler', this.schema);
    };
    return invokeHandler;
  }
}
