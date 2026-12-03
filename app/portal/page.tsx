import { redirect } from "next/navigation";
import { STUDENT_PORTAL } from "@/lib/academy/navigation";

export default function PortalPage() {
  redirect(STUDENT_PORTAL);
}
