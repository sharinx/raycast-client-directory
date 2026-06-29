import { getPreferenceValues } from "@raycast/api";

export interface Preferences {
  accounts: string;
  departments: string;
  brands: string;
  markets: string;
}

export const preferences = getPreferenceValues<Preferences>();

export function parsePreference(preference: string): Array<{ value: string; label: string }> {
  return preference
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .map((item) => ({ value: item, label: item }));
}
