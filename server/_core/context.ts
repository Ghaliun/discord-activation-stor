import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import mysql from "mysql2/promise";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  db?: any;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Authentication is optional for public procedures.
    user = null;
  }

  // Add db connection to request
  if (!(opts.req as any).db) {
    try {
      (opts.req as any).db = await mysql.createConnection(process.env.DATABASE_URL || "");
    } catch (error) {
      console.error("Failed to create DB connection:", error);
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
    db: (opts.req as any).db,
  };
}
