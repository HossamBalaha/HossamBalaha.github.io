// Resolves the top bar page title from the current location.
//
// Kept in its own module (outside NavConfig.jsx) so the fast-refresh rule
// stays satisfied: NavConfig exports the navigation constants while this
// file exports the lookup helper. The titles come from the shared route
// registry, so a new page is titled automatically.
import { Pages } from "@/Data/NavIndex";

// Resolve the page title for the top bar from the current location.
export function FindPageTitle(pathname) {
  // Look the path up in the registry.
  const page = Pages.find((item) => item.To === pathname);
  return page ? page.Label : "Hossam Magdy Balaha";
}
