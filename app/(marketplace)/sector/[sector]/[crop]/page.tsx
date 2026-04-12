'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { ProductGrid } from '@/components/marketplace/product-grid';
import { Card, Button, Badge } from '@/components/ui';
import { useProducts } from '@/hooks/use-products';
import {
  AGRO_SECTORS,
  AGRICULTURE_SUBCATEGORIES,
  CROP_PRODUCT_TYPES,
  LIVESTOCK_PRODUCT_TYPES,
  FISH_PRODUCT_TYPES,
  WORLD_COUNTRIES,
} from '@/lib/constants';

export default function CropDetailPage() {
  const params = useParams();
  const sectorId = params.sector as string;
  const cropId = params.crop as string;

  const sector = AGRO_SECTORS.find(s => s.value === sectorId);
  const crop = AGRICULTURE_SUBCATEGORIES.find(c => c.value === cropId);

  const isLivestock = ['livestock', 'poultry'].includes(sectorId);
  const isFish = sectorId === 'fisheries';
  const subtypes = isLivestock ? LIVESTOCK_PRODUCT_TYPES : isFish ? FISH_PRODUCT_TYPES : CROP_PRODUCT_TYPES;

  const [activeType, setActiveType] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string>('');

  const { products, isLoading } = useProducts({
    subcategory: cropId,
    ...(activeType ? { product_type: activeType } as Record<string, string> : {}),
    ...(selectedCountry ? { origin_country: selectedCountry } as Record<string, string> : {}),
  });

  if (!sector || !crop) {
    return <div className="container-main py-20 text-center text-muted-foreground">Not found.</div>;
  }

  return (
    <div className="container-main py-8">
      <Breadcrumb
        items={[
          { label: sector.label, href: `/sector/${sectorId}` },
          { label: crop.label },
        ]}
      />

      {/* Crop Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="text-6xl">{crop.icon}</div>
        <div>
          <h1 className="text-3xl font-heading font-bold">{crop.label}</h1>
          <p className="text-muted-foreground mt-1">
            Browse seeds, medicines, fresh produce, experts, and equipment for {crop.label.toLowerCase()}.
            Filter by product type and source country.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* SIDEBAR FILTERS */}
        <aside className="space-y-6">
          {/* Product type filter */}
          <div>
            <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
              What are you looking for?
            </h3>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setActiveType(null)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  !activeType ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                All
              </button>
              {subtypes.map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setActiveType(t.value === activeType ? null : t.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                    activeType === t.value ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                  }`}
                >
                  <span>{t.icon}</span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Country filter */}
          <div>
            <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
              Source Country
            </h3>
            <select
              value={selectedCountry}
              onChange={e => setSelectedCountry(e.target.value)}
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="">All Countries</option>
              {WORLD_COUNTRIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Seller CTA */}
          <Card className="p-4 bg-primary/5 border-primary/20">
            <p className="font-semibold text-sm mb-1">Are you a seller?</p>
            <p className="text-xs text-muted-foreground mb-3">
              List your {crop.label.toLowerCase()} products — seeds, medicines, produce, or services.
            </p>
            <Link href={`/listings/new?subcategory=${cropId}&sector=${sectorId}`}>
              <Button size="sm" className="w-full">
                + List a Product
              </Button>
            </Link>
          </Card>
        </aside>

        {/* PRODUCTS AREA */}
        <div className="lg:col-span-3">
          {/* Quick subtype tabs on top */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              type="button"
              onClick={() => setActiveType(null)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                !activeType ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All
            </button>
            {subtypes.map(t => (
              <button
                key={t.value}
                type="button"
                onClick={() => setActiveType(t.value === activeType ? null : t.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1 transition-colors ${
                  activeType === t.value
                    ? 'bg-primary text-white'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {selectedCountry && (
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="muted">
                Showing suppliers from: {selectedCountry}
                <button
                  type="button"
                  className="ml-2 hover:text-destructive"
                  onClick={() => setSelectedCountry('')}
                >
                  ×
                </button>
              </Badge>
            </div>
          )}

          <ProductGrid products={products} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
