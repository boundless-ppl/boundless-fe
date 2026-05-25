import { Suspense } from "react";
import { ProgramDetailPageModule } from "@/modules/ProgramDetailPageModule";
import Loading from "./loading";

type Props = {
  params: Promise<{ id: string }>;
};

export const metadata = {
  title: "Detail Program | Boundless",
};

export default async function ProgramDetailPage({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense fallback={<Loading />}>
      <ProgramDetailPageModule programId={id} />
    </Suspense>
  );
}
