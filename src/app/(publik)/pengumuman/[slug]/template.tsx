import type { ReactNode } from "react";
import { TransisiHalaman } from "@/components/transisi-halaman";

export default function DetailPengumumanTemplate({
  children,
}: {
  children: ReactNode;
}) {
  return <TransisiHalaman>{children}</TransisiHalaman>;
}
