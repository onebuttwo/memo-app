import { Suspense } from "react";
import { MemoEditLoader } from "@/components/MemoEditLoader";

async function Editor({ params }: { params: PageProps<"/memo/[id]/edit">["params"] }) {
  const { id } = await params;
  return <MemoEditLoader id={Number(id)} />;
}

export default function MemoEdit(props: PageProps<"/memo/[id]/edit">) {
  return (
    <Suspense>
      <Editor params={props.params} />
    </Suspense>
  );
}
