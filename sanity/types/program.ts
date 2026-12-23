import type {Image} from "sanity";

export type Program = {
  _id: string;
  name: string;
  description: string;
  placement?: "card" | "partnership";
  images?: (Image & {_key: string; alt: string})[] | null;
  links?: {_key: string; _type?: "programLink"; label: string; url: string}[] | null;
  sortOrder: number;
};
