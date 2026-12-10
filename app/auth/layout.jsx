// Sign-in and account pages have nothing for search engines
export const metadata = {
  title: "Your account | Digitech",
  robots: { index: false, follow: true },
};

export default function AuthLayout({ children }) {
  return children;
}
