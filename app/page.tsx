import Link from 'next/link';
import { ArrowRight, Shield, Truck, MessageCircle, Globe, Leaf } from 'lucide-react';
import { Button, Badge, Card } from '@/components/ui';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { SearchBar } from '@/components/marketplace/search-bar';
import { ProductGrid } from '@/components/marketplace/product-grid';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { AGRO_SECTORS } from '@/lib/constants';
import type { Product } from '@/types';

export const revalidate = 300;

async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = createServerSupabaseClient();
  const { data } = await supabase
    .from('products')
    .select('*, supplier:users!supplier_id(id, full_name, business_name, avatar_url, country, rating, is_verified)')
    .eq('listing_status', 'active')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(8);
  return (data as Product[]) || [];
}

async function getStats() {
  const supabase = createServerSupabaseClient();
  const [products, suppliers, countries] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('listing_status', 'active'),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'supplier'),
    supabase.from('users').select('country').eq('role', 'supplier'),
  ]);
  const uniqueCountries = new Set(countries.data?.map((u) => u.country) || []);
  return {
    products: products.count || 0,
    suppliers: suppliers.count || 0,
    countries: uniqueCountries.size || 0,
  };
}

export default async function HomePage() {
  const [featuredProducts, stats] = await Promise.all([getFeaturedProducts(), getStats()]);

  return (
    <>
      <Header />
      <main>
        {/* HERO */}
        <section className="gradient-hero text-white">
          <div className="container-main py-20 md:py-28">
            <div className="max-w-3xl">
              <Badge variant="secondary" className="mb-4 text-sm">
                🌍 Global Agricultural Marketplace
              </Badge>
              <h1 className="text-4xl md:text-6xl font-heading font-bold leading-tight">
                Trade{' '}
                <span className="text-brand-orange-400">Agriculture</span>{' '}
                With the World
              </h1>
              <p className="text-lg md:text-xl text-white/80 mt-4 max-w-2xl">
                Connect with verified farmers, agro-dealers and exporters worldwide. Buy seeds, medicines,
                fresh produce, livestock, fish and more — with escrow protection and global shipping.
              </p>
              <div className="mt-8 max-w-xl">
                <SearchBar placeholder="Search tomato seeds, coffee beans, tilapia fish..." />
              </div>
              <div className="flex flex-wrap gap-4 mt-8">
                <Link href="/register">
                  <Button size="xl" variant="secondary">
                    Start Trading <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/products">
                  <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="border-b">
          <div className="container-main py-8 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-primary">{stats.products.toLocaleString()}+</p>
              <p className="text-sm text-muted-foreground">Products Listed</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{stats.suppliers.toLocaleString()}+</p>
              <p className="text-sm text-muted-foreground">Verified Suppliers</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">{stats.countries}+</p>
              <p className="text-sm text-muted-foreground">Countries</p>
            </div>
          </div>
        </section>

        {/* SECTORS GRID */}
        <section className="section-padding">
          <div className="container-main">
            <h2 className="text-3xl font-heading font-bold text-center mb-4">Explore Agro Sectors</h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              Every agricultural sector in one place. Click any sector to discover crops, medicines,
              seeds, experts, and verified sellers worldwide.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {AGRO_SECTORS.map((sector) => (
                <Link key={sector.value} href={`/sector/${sector.value}`}>
                  <Card className="group p-4 text-center hover:border-primary hover:shadow-md transition-all cursor-pointer h-full flex flex-col items-center justify-center gap-2">
                    <span className="text-3xl">{sector.icon}</span>
                    <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">
                      {sector.label}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{sector.description}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED PRODUCTS */}
        {featuredProducts.length > 0 && (
          <section className="section-padding bg-muted/30">
            <div className="container-main">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-heading font-bold">Featured Products</h2>
                <Link href="/products">
                  <Button variant="ghost">
                    View All <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <ProductGrid products={featuredProducts} />
            </div>
          </section>
        )}

        {/* HOW IT WORKS */}
        <section className="section-padding">
          <div className="container-main">
            <h2 className="text-3xl font-heading font-bold text-center mb-12">Why Choose Agro Hub?</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: <Shield className="h-8 w-8" />,
                  title: 'Escrow Protection',
                  desc: 'Funds held securely until you confirm delivery. Buy with full confidence.',
                  color: 'text-blue-600 bg-blue-100',
                },
                {
                  icon: <Truck className="h-8 w-8" />,
                  title: 'Global Shipping',
                  desc: 'B2B bulk freight and B2C courier. DHL, FedEx, container shipping worldwide.',
                  color: 'text-purple-600 bg-purple-100',
                },
                {
                  icon: <MessageCircle className="h-8 w-8" />,
                  title: 'Direct Chat',
                  desc: 'Negotiate directly with sellers via real-time messaging before you order.',
                  color: 'text-green-600 bg-green-100',
                },
                {
                  icon: <Globe className="h-8 w-8" />,
                  title: 'Any Currency',
                  desc: 'Pay in USD, EUR, GBP, local currency. PayPal, card, mobile money & more.',
                  color: 'text-orange-600 bg-orange-100',
                },
              ].map((f) => (
                <Card key={f.title} className="p-6 text-center">
                  <div className={`inline-flex p-3 rounded-xl mb-4 ${f.color}`}>{f.icon}</div>
                  <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* B2B / B2C CALLOUT */}
        <section className="section-padding bg-muted/20">
          <div className="container-main">
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="p-8 border-2 hover:border-primary transition-colors">
                <div className="text-4xl mb-4">🏭</div>
                <h3 className="text-xl font-heading font-bold mb-2">For Businesses (B2B)</h3>
                <p className="text-muted-foreground mb-4">
                  Source bulk agricultural commodities directly from verified farms and exporters.
                  Container-load pricing, SWIFT bank transfers, and trade documentation support.
                </p>
                <Link href="/register?type=buyer&mode=b2b">
                  <Button variant="outline">Start Sourcing</Button>
                </Link>
              </Card>
              <Card className="p-8 border-2 hover:border-primary transition-colors">
                <div className="text-4xl mb-4">🛒</div>
                <h3 className="text-xl font-heading font-bold mb-2">For Individuals (B2C)</h3>
                <p className="text-muted-foreground mb-4">
                  Order farm-fresh produce, seeds, and agro-inputs directly from farmers worldwide.
                  Small quantities welcome, pay with PayPal or credit card.
                </p>
                <Link href="/register?type=buyer&mode=b2c">
                  <Button variant="outline">Start Shopping</Button>
                </Link>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="gradient-green text-white">
          <div className="container-main py-16 text-center">
            <Leaf className="h-12 w-12 mx-auto mb-4 text-white/70" />
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Ready to Grow Your Agri Business?
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
              Join thousands of farmers, agro-dealers and buyers trading on Agro Hub worldwide.
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Link href="/register">
                <Button size="xl" variant="secondary">Create Free Account</Button>
              </Link>
              <Link href="/products">
                <Button size="xl" variant="outline" className="border-white/40 text-white hover:bg-white/10">
                  Browse Products
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
