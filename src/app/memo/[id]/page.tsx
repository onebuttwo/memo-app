import { Suspense } from "react";
import { ButtonPrimary } from "@/components/Button";
import { IconButton } from "@/components/IconButton";
import { PinButton } from "@/components/PinButton";
import { MemoDetailCard } from "@/components/MemoDetailCard";

async function MemoCard({ params }: { params: PageProps<"/memo/[id]">["params"] }) {
  const { id } = await params;
  return <MemoDetailCard id={Number(id)} />;
}

async function PinSlot({ params }: { params: PageProps<"/memo/[id]">["params"] }) {
  const { id } = await params;
  return <PinButton id={Number(id)} />;
}

async function EditSlot({ params }: { params: PageProps<"/memo/[id]">["params"] }) {
  const { id } = await params;
  return <ButtonPrimary href={`/memo/${id}/edit`}>수정하기</ButtonPrimary>;
}

export default function MemoDetail(props: PageProps<"/memo/[id]">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-space-16 px-space-16 pb-space-34 pt-space-48">
      <nav className="flex items-center justify-between">
        <IconButton icon="chevron-left" label="뒤로가기" href="/" />
        <div className="flex">
          <Suspense fallback={<IconButton icon="pin-large" label="고정" />}>
            <PinSlot params={props.params} />
          </Suspense>
          <IconButton icon="share" label="공유" />
          <IconButton icon="more" label="더보기" />
        </div>
      </nav>

      <main className="flex flex-1 flex-col gap-space-12 rounded-xl bg-surface-card px-space-20 py-space-24">
        <Suspense>
          <MemoCard params={props.params} />
        </Suspense>
      </main>

      <div className="sticky bottom-space-34">
        <Suspense fallback={<ButtonPrimary>수정하기</ButtonPrimary>}>
          <EditSlot params={props.params} />
        </Suspense>
      </div>
    </div>
  );
}
