"use client";

import { useState, type ReactNode } from "react";
import { useApp, useStoreVersion } from "@/components/app/context";
import * as api from "@/lib/api";
import { formatDate, formatMoney } from "@/lib/format";
import type { Address, Lang } from "@/lib/types";
import { A, Breadcrumbs, EmptyState, PageContainer } from "@/components/shop/common";
import { AddressFields, AddressText, EMPTY_ADDRESS, useAddressForm } from "@/components/shop/AddressForm";
import { OrderStatusBadge } from "@/components/shop/OrderBits";
import { Modal } from "@/components/ui/Overlay";
import { DownloadIcon, HeartIcon, PinIcon, PlusIcon, TrashIcon, UserIcon } from "@/components/ui/icons";


export function AccountLayout({ title, children }: { title: string; children: ReactNode }) {
  useStoreVersion();
  const { t, route } = useApp();
  const user = api.currentUser();
  if (!user) {
    return (
      <EmptyState title={t("account.title")} text={t("account.loginRequired")} icon={<UserIcon size={26} />}>
        <A to="/login" query={{ next: route.path }} className="btn btn-primary">{t("nav.login")}</A>
        <A to="/register" className="btn btn-outline">{t("auth.register")}</A>
      </EmptyState>
    );
  }
  return (
    <PageContainer className="pt-6 md:pt-8">
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("account.title"), to: route.path === "/account" ? undefined : "/account" }, ...(route.path !== "/account" ? [{ label: title }] : [])]} />
      <h1 className="mb-6 text-4xl md:text-5xl">{title}</h1>
      {children}
    </PageContainer>
  );
}

export function OrderRow({ orderId }: { orderId: string }) {
  const { t } = useApp();
  const order = api.getOrder(orderId);
  const catalog = api.getCatalog();
  if (!order) return null;
  const items = order.parcels.flatMap((p) => p.items);
  const brandIds = [...new Set(items.map((it) => it.brandId ?? catalog.products.find((pr) => pr.id === it.productId)?.brandId).filter(Boolean))];
  return (
    <A to={`/account/orders/${order.id}`} className="card block p-4 transition hover:bg-linen-200 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium">{t("orders.number", { number: order.number })}</p>
          <p className="text-xs text-muted">{t("orders.placed", { date: formatDate(order.createdAt) })} · {t("orders.items", { count: items.reduce((s, i) => s + i.qty, 0) })}</p>
        </div>
        <div className="text-right">
          <OrderStatusBadge order={order} />
          <p className="mt-1 text-sm font-medium">{formatMoney(order.total)}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        {items.slice(0, 5).map((it) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={it.sku} src={it.image} alt="" className="h-16 w-12 object-cover" />
        ))}
        <p className="ml-2 text-xs text-muted">{brandIds.map((id) => catalog.brands.find((b) => b.id === id)?.name).filter(Boolean).join(" · ")}</p>
      </div>
    </A>
  );
}

export function AccountOverview() {
  useStoreVersion();
  const { t } = useApp();
  const user = api.currentUser();
  const orders = api.getOrders();
  const wish = api.getWishlist().length;
  return (
    <AccountLayout title={user ? t("account.hello", { name: user.firstName }) : t("account.title")}>
      {user && (
        <div className="space-y-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <A to="/account/orders" className="card p-4 hover:bg-linen-200">
              <p className="font-serif text-3xl">{orders.length}</p>
              <p className="text-sm text-muted">{t("account.orders")}</p>
            </A>
            <A to="/wishlist" className="card p-4 hover:bg-linen-200">
              <p className="flex items-center gap-2 font-serif text-3xl">{wish} <HeartIcon size={18} className="text-terracotta" /></p>
              <p className="text-sm text-muted">{t("account.wishlistCount", { count: wish })}</p>
            </A>
            <A to="/account/addresses" className="card p-4 hover:bg-linen-200">
              <p className="flex items-center gap-2 font-serif text-3xl">{user.addresses.length} <PinIcon size={18} className="text-gold-700" /></p>
              <p className="text-sm text-muted">{t("account.addresses")}</p>
            </A>
          </div>
          <section>
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-3xl">{t("account.recentOrders")}</h2>
              {orders.length > 0 && <A to="/account/orders" className="text-sm underline underline-offset-4">{t("account.viewAll")}</A>}
            </div>
            {orders.length === 0 ? (
              <p className="text-muted">{t("account.noOrders")}</p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 3).map((o) => <OrderRow key={o.id} orderId={o.id} />)}
              </div>
            )}
          </section>
          <p className="text-xs text-muted">{t("orders.liveNote")}</p>
        </div>
      )}
    </AccountLayout>
  );
}

export function OrdersPage() {
  useStoreVersion();
  const { t } = useApp();
  const orders = api.getOrders();
  return (
    <AccountLayout title={t("orders.title")}>
      {orders.length === 0 ? (
        <div>
          <p className="text-muted">{t("account.noOrders")}</p>
          <A to="/" className="btn btn-primary mt-4">{t("cart.continue")}</A>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted">{t("orders.liveNote")}</p>
          {orders.map((o) => <OrderRow key={o.id} orderId={o.id} />)}
        </div>
      )}
    </AccountLayout>
  );
}

function AddressEditor({ initial, onClose }: { initial: Address; onClose: () => void }) {
  const { t, ui } = useApp();
  const form = useAddressForm(initial);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!form.validate()) return;
        api.saveAddress(form.value);
        ui.toast(t("account.addressSaved"), "success");
        onClose();
      }}
    >
      <AddressFields value={form.value} onChange={form.change} errors={form.errors} showDefault />
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn btn-outline" onClick={onClose}>{t("address.cancel")}</button>
        <button className="btn btn-primary">{t("address.save")}</button>
      </div>
    </form>
  );
}

export function AddressesPage() {
  useStoreVersion();
  const { t, ui } = useApp();
  const user = api.currentUser();
  const [editing, setEditing] = useState<Address | null>(null);
  return (
    <AccountLayout title={t("account.addresses")}>
      {user && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {user.addresses.map((a) => (
              <div key={a.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <AddressText a={a} />
                  {a.isDefault && <span className="bg-forest px-2 py-0.5 text-xs text-linen">{t("address.default")}</span>}
                </div>
                <div className="mt-auto flex flex-wrap gap-4 pt-5 text-sm">
                  <button className="underline underline-offset-4" onClick={() => setEditing(a)}>{t("account.edit")}</button>
                  {!a.isDefault && <button className="underline underline-offset-4" onClick={() => api.setDefaultAddress(a.id)}>{t("address.makeDefault")}</button>}
                  <button
                    className="ml-auto flex items-center gap-1 text-terracotta"
                    onClick={async () => {
                      const ok = await ui.confirm({ title: t("account.deleteAddress"), body: `${a.street} ${a.houseNumber}, ${a.city}`, confirmLabel: t("account.deleteAddress"), danger: true });
                      if (ok) {
                        api.deleteAddress(a.id);
                        ui.toast(t("account.addressDeleted"), "success");
                      }
                    }}
                  >
                    <TrashIcon size={16} /> {t("account.deleteAddress")}
                  </button>
                </div>
              </div>
            ))}
            <button onClick={() => setEditing({ ...EMPTY_ADDRESS, name: `${user.firstName} ${user.lastName}` })} className="flex min-h-40 flex-col items-center justify-center gap-2 border-2 border-dashed border-linen-300 text-sm hover:border-forest">
              <PlusIcon /> {t("account.addAddress")}
            </button>
          </div>
          {user.addresses.length === 0 && <p className="mt-4 text-sm text-muted">{t("account.noAddresses")}</p>}
          <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("account.editAddress") : t("account.addAddress")}>
            {editing && <AddressEditor initial={editing} onClose={() => setEditing(null)} />}
          </Modal>
        </>
      )}
    </AccountLayout>
  );
}

export function ProfilePage() {
  useStoreVersion();
  const { t } = useApp();
  const user = api.currentUser();
  return <AccountLayout title={t("account.profile")}>{user && <ProfileForm key={user.id} />}</AccountLayout>;
}

function ProfileForm() {
  const { t, ui, switchLang } = useApp();
  const user = api.currentUser()!;
  const [f, setF] = useState({ firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, language: user.language, newsletter: user.newsletter });
  const [error, setError] = useState<Record<string, string>>({});
  const input = (k: "firstName" | "lastName" | "email" | "phone", label: string, type = "text", ac = "") => (
    <div>
      <label htmlFor={`pf-${k}`} className="label">{label}</label>
      <input id={`pf-${k}`} type={type} autoComplete={ac} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={!!error[k]} className="field" />
      {error[k] && <p className="mt-1 text-xs text-terracotta">{error[k]}</p>}
    </div>
  );
  return (
    <form
      noValidate
      className="card space-y-5 p-5 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        const errs: Record<string, string> = {};
        if (!f.firstName.trim()) errs.firstName = t("checkout.required");
        if (!f.lastName.trim()) errs.lastName = t("checkout.required");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errs.email = t("checkout.invalidEmail");
        setError(errs);
        if (Object.keys(errs).length) return;
        const res = api.updateProfile(f);
        if (res === "exists") return setError({ email: t("auth.exists") });
        ui.toast(t("account.saved"), "success");
        if (f.language !== user.language) {
          api.setPrefs({ language: f.language });
          switchLang(f.language);
        }
      }}
    >
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        {input("firstName", t("auth.firstName"), "text", "given-name")}
        {input("lastName", t("auth.lastName"), "text", "family-name")}
        {input("email", t("auth.email"), "email", "email")}
        {input("phone", t("account.phone"), "tel", "tel")}
        <div>
          <label htmlFor="pf-lang" className="label">{t("account.language")}</label>
          <select id="pf-lang" value={f.language} onChange={(e) => setF({ ...f, language: e.target.value as Lang })} className="field">
            <option value="en">🇬🇧 English</option>
            <option value="nl">🇳🇱 Nederlands</option>
          </select>
        </div>
        <label className="flex items-start gap-3 md:pt-8">
          <input type="checkbox" checked={f.newsletter} onChange={(e) => setF({ ...f, newsletter: e.target.checked })} className="mt-1 h-4 w-4 accent-forest" />
          <span>
            <span className="block text-sm font-medium">{t("account.newsletter")}</span>
            <span className="block text-xs text-muted">{t("account.newsletterText")}</span>
          </span>
        </label>
      </div>
      <div className="border-t border-linen-300 pt-5">
            <button className="btn btn-primary">{t("account.save")}</button>
      </div>
    </form>
  );
}

export function PrivacyDataPage() {
  useStoreVersion();
  const { t, ui, navigate } = useApp();
  const user = api.currentUser();
  return (
    <AccountLayout title={t("account.privacy")}>
      {user && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card flex flex-col items-start p-5 md:p-6">
            <h2 className="text-2xl">{t("account.download")}</h2>
            <p className="mb-5 mt-1 flex-1 text-sm text-muted">{t("account.downloadText")}</p>
            <button
              className="btn btn-outline"
              onClick={() => {
                const blob = new Blob([api.exportMyData()], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `zand-en-zon-data-${user.id}.json`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}
            >
              <DownloadIcon size={18} /> {t("account.download")}
            </button>
          </div>
          <div className="card flex flex-col items-start !border-terracotta p-5 md:p-6">
            <h2 className="text-2xl">{t("account.delete")}</h2>
            <p className="mb-5 mt-1 flex-1 text-sm text-muted">{t("account.deleteText")}</p>
            <button
              className="btn bg-terracotta text-linen hover:opacity-90"
              onClick={async () => {
                const ok = await ui.confirm({ title: t("account.deleteConfirmTitle"), body: t("account.deleteConfirmBody"), confirmLabel: t("account.delete"), danger: true });
                if (!ok) return;
                api.deleteAccount();
                ui.toast(t("account.deleted"), "success");
                navigate("/");
              }}
            >
              <TrashIcon size={18} /> {t("account.delete")}
            </button>
          </div>
        </div>
      )}
    </AccountLayout>
  );
}
