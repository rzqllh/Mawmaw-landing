import { config } from "dotenv";
import { definePrismaConfig } from "prisma/config";
import { defineConfig, postgres15, postgresDriver, prisma7Schema } from "@prisma/orm-postgres/config";
import { getDirectDatabaseUrl } from "./src/config/env.ts";

config({ path: ".env.local" });

export default definePrismaConfig({
  orm: defineConfig({
    contract: prisma7Schema("prisma/schema.prisma", {
      requiredCapabilities: [...postgres15, ...postgresDriver],
    }),
    output: "src/shared/db-contract",
    db: { connection: getDirectDatabaseUrl() },
  }),
});
