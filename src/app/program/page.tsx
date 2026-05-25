import { Suspense } from "react";
import { ProgramHubPageModule } from "@/modules/ProgramHubPageModule";
import Loading from "./loading";

export const metadata = {
  title: "Program Hub | Boundless",
  description: "Temukan program studi S2 aktif sesuai kebutuhan akademik dan kariermu",
};

export default function ProgramHubPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ProgramHubPageModule />
    </Suspense>
  );
}
