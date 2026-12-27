import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/500.css";
import "./style.css";
export const metadata = {
  title: "KernelKit • Linux Contributor Course",
  description:
    "Study operating systems, boot Linux and learn to test, review and prepare kernel contributions in 26 hands-on weeks.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
