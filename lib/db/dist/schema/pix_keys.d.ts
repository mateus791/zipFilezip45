import { z } from "zod/v4";
export declare const pixKeysTable: import("drizzle-orm/pg-core").PgTableWithColumns<{
    name: "pix_keys";
    schema: undefined;
    columns: {
        id: import("drizzle-orm/pg-core").PgColumn<{
            name: "id";
            tableName: "pix_keys";
            dataType: "number";
            columnType: "PgSerial";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: true;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        userId: import("drizzle-orm/pg-core").PgColumn<{
            name: "user_id";
            tableName: "pix_keys";
            dataType: "number";
            columnType: "PgInteger";
            data: number;
            driverParam: string | number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        keyType: import("drizzle-orm/pg-core").PgColumn<{
            name: "key_type";
            tableName: "pix_keys";
            dataType: "string";
            columnType: "PgText";
            data: "email" | "cpf" | "phone" | "random";
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: ["cpf", "email", "phone", "random"];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        keyValue: import("drizzle-orm/pg-core").PgColumn<{
            name: "key_value";
            tableName: "pix_keys";
            dataType: "string";
            columnType: "PgText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        createdAt: import("drizzle-orm/pg-core").PgColumn<{
            name: "created_at";
            tableName: "pix_keys";
            dataType: "date";
            columnType: "PgTimestamp";
            data: Date;
            driverParam: string;
            notNull: true;
            hasDefault: true;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
    };
    dialect: "pg";
}>;
export declare const insertPixKeySchema: z.ZodObject<{
    userId: z.ZodInt;
    keyType: z.ZodEnum<{
        email: "email";
        cpf: "cpf";
        phone: "phone";
        random: "random";
    }>;
    keyValue: z.ZodString;
}, {
    out: {};
    in: {};
}>;
export type InsertPixKey = z.infer<typeof insertPixKeySchema>;
export type PixKey = typeof pixKeysTable.$inferSelect;
//# sourceMappingURL=pix_keys.d.ts.map