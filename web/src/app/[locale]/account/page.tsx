import type { Metadata } from "next";
import OrderHistoryList from "@/components/shopify/OrderHistoryList/OrderHistoryList";
import LoginButton from "@/components/shopify/LoginButton/LoginButton";
import { toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[locale]/account">): Promise<Metadata> {
  return { title: getDictionary(toLocale((await params).locale)).account.title };
}

export default async function AccountPage({ params }: PageProps<"/[locale]/account">) {
  const t = getDictionary(toLocale((await params).locale));
  return (
    <section className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">{t.account.title}</h1>
        <LoginButton />
      </header>
      <section>
        <h2 className="text-xl font-semibold">{t.account.recentOrders}</h2>
        <div className="mt-4">
          <OrderHistoryList />
        </div>
      </section>
    </section>
  );
}
