import { AUTHOR } from "./seed";
import type { SiteSettings } from "./types";

/** Default fixed site settings (editable in Studio → Settings). */
export const DEFAULT_SETTINGS: SiteSettings = {
  title: "Krittin",
  subtitle: "IOD Consulting and Training",
  email: AUTHOR.email,
  phone: AUTHOR.phone,
  address: AUTHOR.address,
  line_id: AUTHOR.line,
  facebook_url: "",
  company_th: AUTHOR.companyTh,
  company_en: AUTHOR.companyEn,
  name: AUTHOR.name,
  role: AUTHOR.role,
  socials: [],
};
