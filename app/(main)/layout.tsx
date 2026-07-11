/**
 * Shell for the main app screens (quiz + browse). Adds the persistent
 * bottom tab bar and reserves space so content never sits under it.
 */
import { TabBar } from "@/components/TabBar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col pb-24">
      {children}
      <TabBar />
    </div>
  );
}
