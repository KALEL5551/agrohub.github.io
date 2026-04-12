'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { Card } from '@/components/ui';
import {
  AGRO_SECTORS,
  CASH_CROPS,
  FOOD_CROPS,
  VEGETABLES,
  FRUITS,
  LIVESTOCK_TYPES,
  FISH_TYPES,
  COFFEE_TYPES,
  SPICES,
  CROP_PRODUCT_TYPES,
  LIVESTOCK_PRODUCT_TYPES,
  FISH_PRODUCT_TYPES,
} from '@/lib/constants';

const SECTOR_ITEMS: Record<string, Array<{ value: string; label: string; icon: string }>> = {
  cash_crops: CASH_CROPS,
  food_crops: FOOD_CROPS,
  vegetables: VEGETABLES,
  fruits: FRUITS,
  livestock: LIVESTOCK_TYPES,
  poultry: LIVESTOCK_TYPES.filter(l => ['chicken','turkey','duck','guinea_fowl','ostrich'].includes(l.value)),
  fisheries: FISH_TYPES,
  coffee_beverages: COFFEE_TYPES,
  spices_herbs: SPICES,
};

export default function SectorPage() {
  const params = useParams();
  const sectorId = params.sector as string;
  const sector = AGRO_SECTORS.find(s => s.value === sectorId);
  const items = SECTOR_ITEMS[sectorId] || [];

  if (!sector) {
    return (
      <div className="container-main py-20 text-center">
        <p className="text-muted-foreground">Sector not found.</p>
      </div>
    );
  }

  const subtypes = ['livestock','poultry'].includes(sectorId)
    ? LIVESTOCK_PRODUCT_TYPES
    : sectorId === 'fisheries'
    ? FISH_PRODUCT_TYPES
    : CROP_PRODUCT_TYPES;

  return (
    <div className="container-main py-8">
      <Breadcrumb items={[{ label: sector.label }]} />

      {/* Sector header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 rounded-xl bg-primary/10 text-3xl">{sector.icon}</div>
          <h1 className="text-3xl font-heading font-bold">{sector.label}</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">{sector.description}</p>
      </div>

      {/* Crop/animal grid */}
      {items.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-heading font-semibold mb-5">
            Select a {sectorId === 'fisheries' ? 'species' : sectorId === 'livestock' || sectorId === 'poultry' ? 'animal' : 'crop'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {items.map(item => (
              <Link
                key={item.value}
                href={`/sector/${sectorId}/${item.value}`}
              >
                <Card className="group p-5 text-center hover:border-primary hover:shadow-md transition-all cursor-pointer h-full flex flex-col items-center gap-2">
                  <span className="text-4xl">{item.icon}</span>
                  <p className="font-semibold text-sm group-hover:text-primary transition-colors">
                    {item.label}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* What you can find here */}
      <section>
        <h2 className="text-xl font-heading font-semibold mb-5">What sellers list in this sector</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {subtypes.map(t => (
            <Link
              key={t.value}
              href={`/products?sector=${sectorId}&product_type=${t.value}`}
            >
              <Card className="p-4 flex items-center gap-3 hover:border-primary hover:shadow-sm transition-all cursor-pointer">
                <span className="text-xl">{t.icon}</span>
                <span className="font-medium text-sm">{t.label}</span>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
