// app/product/[id]/page.jsx
import OtherForm from "@/components/otherEmiForm";
import ProductInteractive from "@/components/productInteractive";
import RealmeForm from "@/components/realmeEmiForm";
import SamsungForm from "@/components/samsungEmiForm";
import { notFound } from "next/navigation";
import BlackNavBar from "@/components/blackNavbar";


// EMI is switched off for now. Set NEXT_PUBLIC_EMI_ENABLED=true to bring this page back.
export const metadata = { robots: { index: false, follow: false } };

export default async function ProductPage({ params }) {
  if (process.env.NEXT_PUBLIC_EMI_ENABLED !== "true") notFound();
  const { id } = await params;
  const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}shop/api/${id}/`;
  let product = {};
  
  // Fetch product data from backend. { cache: "no-store" } ensures fresh data.
  try {
  const res = await fetch(backendUrl);
  if (!res.ok) {
    notFound();
  }
  product = await res.json();
  if (!product) {
    notFound();
  }
}
catch (error) {
    console.error(error);
}


  
  return (
    <div className="min-h-screen bg-gray-800 font-sans">
      <BlackNavBar color="inherit"/>
      {/* Pass product data to a client component for interactivity */}
      {product.brandName==="Samsung" && <SamsungForm product={product} />}
      {product.brandName === "Apple" && <SamsungForm product={product} />}
    </div>
  );
}
