import { settingsJsonSchema, type SettingsInput } from "./settings.schema";
import { writeSettings } from "./settings.repository";
import type { Prisma } from "@prisma/client";

export async function saveSettings(data: SettingsInput) {
  const json = settingsJsonSchema.parse({
    socials: JSON.parse(data.socialsJson),
    heroStatCards: JSON.parse(data.heroStatCardsJson),
    aboutValues: JSON.parse(data.aboutValuesJson),
  });
  await writeSettings(data,json.socials,json.heroStatCards as Prisma.InputJsonArray,json.aboutValues as Prisma.InputJsonArray);
}
