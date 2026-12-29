import { config } from "dotenv";
import { definePrismaConfig } from "prisma/config";
import { defineConfig } from "@prisma/orm-postgres/config";
import { getDirectDatabaseUrl } from "./src/config/env.ts";

config({ path: ".env.local" });

export default definePrismaConfig({
  orm: defineConfig({
    contract: "prisma/contract.prisma",
    output: "src/shared/db-contract",
    db: { connection: getDirectDatabaseUrl() },
  }),
});
