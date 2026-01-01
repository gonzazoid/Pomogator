// outdated!!!

export type Item = {
  title: string;
  description: string;
  sell: boolean;
  price: number;
  capacity: number;
  active: boolean;
}

export const isItem = (entry: any): entry is Item => {
  if (!entry) return false;
  if (typeof entry !== "object") return false;
  if (typeof entry?.description !== "string") return false;
  if (typeof entry?.sell !== "boolean") return false;
  if (typeof entry?.price !== "number") return false; // NaN, less then 0, is Int
  if (typeof entry?.capacity !== "number") return false;
  if (typeof entry?.active !== "boolean") return false;

  return true;
}
