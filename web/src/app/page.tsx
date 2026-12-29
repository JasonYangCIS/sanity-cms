import { redirect } from "next/navigation";

// Temporary until the Builder home page is migrated.
export default function Home() {
  redirect("/collections/all");
}
