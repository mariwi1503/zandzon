"use client";

import { useApp } from "./context";
import { HomePage } from "@/components/views/HomePage";
import { CategoryPage, SearchPage } from "@/components/views/ListPages";
import { FibreGuidePage, FibrePage } from "@/components/views/FibrePages";
import { ProductPage } from "@/components/views/ProductPage";
import { BrandPage, BrandsPage } from "@/components/views/BrandPages";
import { WishlistPage } from "@/components/views/WishlistPage";
import { CartPage } from "@/components/views/CartPage";
import { CheckoutPage } from "@/components/views/CheckoutPage";
import { PaymentPage, SuccessPage } from "@/components/views/PaymentPages";
import { ForgotPage, LoginPage, RegisterPage } from "@/components/views/AuthPages";
import { AccountOverview, AddressesPage, OrdersPage, PrivacyDataPage, ProfilePage } from "@/components/views/AccountPages";
import { OrderDetailPage, TrackPage } from "@/components/views/OrderPages";
import { ReturnNewPage } from "@/components/views/ReturnPage";
import { InfoPage, INFO_PAGES } from "@/components/views/InfoPages";
import { NotFoundPage } from "@/components/views/NotFoundPage";

export function Routes() {
  const { route } = useApp();
  const s = route.segments;
  const key = route.path;

  if (s.length === 0) return <HomePage />;
  const [a, b, c, d] = s;

  if ((a === "women" || a === "men") && s.length <= 2) return <CategoryPage key={key} gender={a} category={b} />;
  if (a === "c" && b && s.length === 2) return <CategoryPage key={key} category={b} />;
  if (a === "new" && s.length === 1) return <CategoryPage key={key} isNew />;
  if (a === "fibre" && b && s.length === 2) return <FibrePage key={key} fibreId={b} />;
  if ((a === "fibre-guide" || a === "fibres") && s.length === 1) return <FibreGuidePage />;
  if (a === "search" && s.length === 1) return <SearchPage key={key} />;
  if (a === "p" && b && s.length === 2) return <ProductPage key={key} slug={b} />;
  if (a === "brands" && s.length === 1) return <BrandsPage />;
  if (a === "b" && b && s.length === 2) return <BrandPage key={key} slug={b} />;
  if (a === "wishlist" && s.length === 1) return <WishlistPage />;
  if (a === "cart" && s.length === 1) return <CartPage />;
  if (a === "checkout" && s.length === 1) return <CheckoutPage />;
  if (a === "pay" && s.length === 1) return <PaymentPage />;
  if (a === "order" && b && c === "success" && s.length === 3) return <SuccessPage orderId={b} />;
  if (a === "login" && s.length === 1) return <LoginPage />;
  if (a === "register" && s.length === 1) return <RegisterPage />;
  if (a === "forgot-password" && s.length === 1) return <ForgotPage />;
  if (a === "track" && s.length === 1) return <TrackPage />;
  if (a === "account") {
    if (s.length === 1) return <AccountOverview />;
    if (b === "orders" && s.length === 2) return <OrdersPage />;
    if (b === "orders" && c && s.length === 3) return <OrderDetailPage key={c} orderId={c} />;
    if (b === "returns" && c === "new" && !d) return <ReturnNewPage />;
    if (b === "addresses" && s.length === 2) return <AddressesPage />;
    if (b === "profile" && s.length === 2) return <ProfilePage />;
    if (b === "privacy" && s.length === 2) return <PrivacyDataPage />;
  }
  if (s.length === 1 && a in INFO_PAGES) return <InfoPage key={a} page={a as keyof typeof INFO_PAGES} />;
  return <NotFoundPage />;
}
