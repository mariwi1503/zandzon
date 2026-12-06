"use client";

import { useApp } from "@/components/app/context";
import { A, EmptyState } from "@/components/shop/common";
import { SearchBox } from "@/components/layout/SearchBox";

export function NotFoundPage({ message }: { message?: string }) {
  const { t } = useApp();
  return (
    <div className="px-4">
      <EmptyState title={t("notFound.title")} text={message ?? t("notFound.text")}>
        <A to="/" className="btn btn-primary">{t("notFound.home")}</A>
      </EmptyState>
      <div className="mx-auto -mt-6 max-w-md">
        <p className="mb-2 text-center text-sm text-muted">{t("notFound.search")}</p>
        <SearchBox />
      </div>
    </div>
  );
}
