import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";
export const metadata = {
  title: "KernelKit • Linux Kernel from Scratch",
  description:
    "Learn operating systems in 30 days with C and shell labs. Configure, compile and boot your own Linux kernel.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
