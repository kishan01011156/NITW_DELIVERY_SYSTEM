import { getSessionUser } from "@/lib/auth/session";
import { Navbar } from "@/components/Navbar";

export async function NavbarWrapper() {
  const user = await getSessionUser();
  return <Navbar user={user} />;
}
