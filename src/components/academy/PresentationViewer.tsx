"use client";

import dynamic from "next/dynamic";

const PresentationViewerInner = dynamic(
  () => import("./PresentationViewerInner").then((mod) => mod.PresentationViewer),
  {
    ssr: false,
    loading: () => (
      <div className="mt-8 flex aspect-video w-full items-center justify-center rounded-[24px] bg-muted text-[14px] text-muted-foreground sm:rounded-[32px]">
        Завантаження презентації…
      </div>
    ),
  },
);

type Props = {
  url: string;
};

export function PresentationViewer({ url }: Props) {
  return <PresentationViewerInner url={url} />;
}
