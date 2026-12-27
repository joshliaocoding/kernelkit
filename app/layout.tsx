import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";
export const metadata = {
  title: "KernelKit • Linux Kernel from Scratch",
  description:
    "Configure, compile and boot your first Linux kernel in eight interactive chapters.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
