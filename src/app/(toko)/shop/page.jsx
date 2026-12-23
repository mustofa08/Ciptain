import { Suspense } from "react";
import Katalog from "@/components/toko/Katalog";
import { Loading } from "@/components/ui";
import { cheapestPrice, listActiveTemplates, listCategories, listFavoriteIds } from "@/lib/queries";
import { getViewer } from "@/lib/session";

export const metadata = { title: "Template" };

export default async function Page() {
  const viewer = await getViewer();
  const [templates, categories, favoriteIds, startPrice] = await Promise.all([
    listActiveTemplates(),
    listCategories(),
    listFavoriteIds(viewer),
    cheapestPrice(),
  ]);
  return (
    <Suspense fallback={<Loading text="Memuat template..." />}>
      <Katalog
        viewer={viewer}
        templates={templates}
        categories={categories}
        favoriteIds={favoriteIds}
        startPrice={startPrice}
      />
    </Suspense>
  );
}
