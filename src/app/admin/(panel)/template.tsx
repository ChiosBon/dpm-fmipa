import type { ReactNode } from "react";

export default function AdminPanelTemplate({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="admin-konten-masuk">{children}</div>;
}
