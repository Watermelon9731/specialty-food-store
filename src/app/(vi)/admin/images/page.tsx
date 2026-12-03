"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { AdminImage, ImageUsage } from "@/app/api/admin/images/route";

const QUERY_KEY = ["admin", "images"] as const;

type ListResponse = {
  images: AdminImage[];
  pagination: { page: number; totalPages: number; total: number };
};

const KIND_LABEL: Record<ImageUsage["kind"], string> = {
  post: "Bài viết",
  doc: "Studio",
  product: "Sản phẩm",
  category: "Danh mục",
};

async function fetchImages(page: number): Promise<ListResponse> {
  const res = await fetch(`/api/admin/images?page=${page}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? res.statusText);
  return json;
}

const kb = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);

export default function ImagesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AdminImage | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: [...QUERY_KEY, page],
    queryFn: () => fetchImages(page),
    placeholderData: (prev) => prev,
  });
  const pagination = data?.pagination;

  return (
    <div className="grid gap-4 p-4 sm:px-6 sm:py-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Thư viện ảnh</h1>
        <p className="text-sm text-muted-foreground">
          Ảnh đã upload (sản phẩm và blog). Ảnh đang được dùng sẽ hiện nơi dùng; xoá ảnh đó sẽ
          làm ảnh trên trang bị lỗi, nên cần xác nhận.
          {pagination && ` Tổng ${pagination.total} ảnh.`}
        </p>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="size-6" />
        </div>
      )}
      {error && <p className="text-sm text-red-600">{(error as Error).message}</p>}

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {data?.images.map((img) => (
          <div key={img.id} className="rounded-xl border bg-white overflow-hidden flex flex-col">
            <a href={img.url} target="_blank" rel="noreferrer" className="block aspect-square bg-stone-100">
              {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN thumb, already resized */}
              <img
                src={`${img.url}?w=400&h=400&fit=crop&auto=format`}
                alt={img.filename}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </a>
            <div className="p-2 flex-1 flex flex-col gap-1 text-xs">
              <p className="truncate font-medium" title={img.filename}>
                {img.filename}
              </p>
              <p className="text-muted-foreground">
                {img.width && `${img.width}×${img.height} · `}
                {kb(img.size)} · {new Date(img.createdAt).toLocaleDateString("vi-VN")}
              </p>
              <UsageList usages={img.usages} />
              <Button
                size="sm"
                variant="ghost"
                className="mt-auto h-7 justify-start px-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => setTarget(img)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Xoá
              </Button>
            </div>
          </div>
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Trang {pagination.page}/{pagination.totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {target && (
        <DeleteDialog
          image={target}
          onClose={() => setTarget(null)}
          onDeleted={() => {
            setTarget(null);
            queryClient.invalidateQueries({ queryKey: QUERY_KEY });
          }}
        />
      )}
    </div>
  );
}

function UsageList({ usages }: { usages: ImageUsage[] }) {
  if (!usages.length) return <p className="text-emerald-700">Chưa dùng ở đâu</p>;
  return (
    <ul className="space-y-0.5">
      {usages.map((u, i) => (
        <li key={i} className="flex items-center gap-1 text-amber-800">
          <span className="shrink-0 rounded bg-amber-100 px-1">{KIND_LABEL[u.kind]}</span>
          {u.href ? (
            <a href={u.href} target="_blank" rel="noreferrer" className="truncate underline" title={u.title}>
              {u.title}
            </a>
          ) : (
            <span className="truncate" title={u.title}>
              {u.title}
            </span>
          )}
          {u.draft && <span className="shrink-0 text-muted-foreground">(nháp)</span>}
          {u.editHref && (
            <a href={u.editHref} target="_blank" rel="noreferrer" title="Sửa" className="shrink-0">
              <Pencil className="h-3 w-3" />
            </a>
          )}
          {u.href && <ExternalLink className="h-3 w-3 shrink-0" />}
        </li>
      ))}
    </ul>
  );
}

// Step 2 of delete. Images used by a Sanity document can't be deleted here (Sanity blocks it
// too); images used by products/categories need the "I understand" tick.
function DeleteDialog({
  image,
  onClose,
  onDeleted,
}: {
  image: AdminImage;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [ack, setAck] = useState(false);
  const blocked = image.usages.some((u) => u.kind === "post" || u.kind === "doc");
  const used = image.usages.length > 0;

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(
        `/api/admin/images?id=${encodeURIComponent(image.id)}${used ? "&confirm=1" : ""}`,
        { method: "DELETE" },
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? res.statusText);
    },
    onSuccess: onDeleted,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] w-[95vw] rounded-2xl [&>*]:min-w-0">
        <DialogHeader>
          <DialogTitle>Xoá ảnh này?</DialogTitle>
          <DialogDescription>
            Xoá vĩnh viễn khỏi thư viện, không hoàn tác được.
          </DialogDescription>
        </DialogHeader>
        {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN thumb */}
        <img
          src={`${image.url}?w=480&h=240&fit=crop&auto=format`}
          alt={image.filename}
          className="h-40 w-full rounded-lg object-cover"
        />
        {used ? (
          <div className="space-y-2 rounded-lg bg-amber-50 p-3 text-sm">
            <p className="font-medium text-amber-900">
              {blocked
                ? "Ảnh đang dùng trong bài viết. Gỡ ảnh khỏi bài trong Studio (nút bút chì) rồi mới xoá được."
                : "Ảnh đang được dùng ở đây. Xoá thì ảnh ở các trang này sẽ bị lỗi:"}
            </p>
            <UsageList usages={image.usages} />
            {!blocked && (
              <label className="flex items-center gap-2 pt-1">
                <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                Tôi hiểu, vẫn xoá ảnh này
              </label>
            )}
          </div>
        ) : (
          <p className="text-sm text-emerald-700">Ảnh chưa được dùng ở đâu.</p>
        )}
        {mutation.error && <p className="text-sm text-red-600">{mutation.error.message}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Huỷ
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white"
            disabled={blocked || (used && !ack) || mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? "Đang xoá…" : "Xoá vĩnh viễn"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
