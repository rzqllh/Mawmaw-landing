import { settingsJsonSchema, type SettingsInput } from "./settings.schema";
import { writeSettings } from "./settings.repository";

export async function saveSettings(data: SettingsInput) {
  const json = settingsJsonSchema.parse({
    socials: JSON.parse(data.socialsJson),
    heroStatCards: JSON.parse(data.heroStatCardsJson),
    aboutValues: JSON.parse(data.aboutValuesJson),
  });
  await writeSettings(data,json.socials,json.heroStatCards,json.aboutValues);
}
