import type { Scalars } from "@prisma/orm-postgres/components/runtime";
import type { Models } from "./db-contract/contract.d.ts";

export type Project = Scalars<Models.public_Project>;
export type Article = Scalars<Models.public_Article>;
export type ContactSubmission = Scalars<Models.public_ContactSubmission>;
export type Service = Scalars<Models.public_Service>;
export type SiteSetting = Scalars<Models.public_SiteSetting>;
export type ContactStatus = ContactSubmission["status"];
