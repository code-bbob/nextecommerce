import { cache } from "react";
import { getRecommendations } from "@/components/recs/getRecs";
import { PairsWell, StepUp, Similar, MoreToConsider } from "@/components/recs/Recommendations.client";

// One fetch per request, shared by every block on the page
const recsFor = cache((id, name, category, price) => getRecommendations({ product_id: id, name, category, price }));

export async function PairsBlock({ product }) {
  const { pairs } = await recsFor(product.product_id, product.name, product.category, product.price);
  if (!pairs.length) return null;
  return <PairsWell product={{ category: product.category }} items={pairs} />;
}

export async function MoreBlock({ product }) {
  const { stepUp, similar } = await recsFor(product.product_id, product.name, product.category, product.price);
  if (!stepUp.length && !similar.length) return null;
  // With only a few of each, one combined row reads better than two thin sections
  if (stepUp.length + similar.length <= 4) {
    return <MoreToConsider product={{ price: product.price }} stepUp={stepUp} similar={similar} />;
  }
  return (
    <div className="flex flex-col gap-20 max-[960px]:gap-14">
      {stepUp.length > 0 && <StepUp product={{ price: product.price }} items={stepUp} />}
      {similar.length > 0 && <Similar items={similar} />}
    </div>
  );
}
