import { usePageTitle } from "@/site/usePageTitle";
import { Town } from "@/town/Town";

/* The whole site on one page: the town, then every section. */
export default function Home({ section }: { section?: string }) {
  usePageTitle("Muhammad Abdullah, AI and full-stack developer");
  return <Town section={section} />;
}
