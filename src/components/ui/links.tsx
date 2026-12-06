import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandWhatsapp,
  IconBrandX,
  IconLink,
  IconMail,
  IconWorld,
  type Icon,
} from "@tabler/icons-react";
import type { LinkKey } from "@/mocks/types";

/** Tabler outline glyphs for each social link (spec section 9, Icons). */
export const LINK_META: Record<LinkKey, { label: string; Icon: Icon }> = {
  linkedin: { label: "LinkedIn", Icon: IconBrandLinkedin },
  instagram: { label: "Instagram", Icon: IconBrandInstagram },
  whatsapp: { label: "WhatsApp", Icon: IconBrandWhatsapp },
  x: { label: "X", Icon: IconBrandX },
  github: { label: "GitHub", Icon: IconBrandGithub },
  portfolio: { label: "Portfolio", Icon: IconWorld },
  email: { label: "Email", Icon: IconMail },
  custom: { label: "Link", Icon: IconLink },
};

/** Default icon stroke for every Tabler icon in the app. */
export const ICON_STROKE = 1.75;
