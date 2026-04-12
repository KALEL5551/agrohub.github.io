import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { matchSuppliers } from '@/lib/ai/claude';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { query, category } = await request.json();

    let productsQuery = supabase
      .from('products')
      .select(
        'id, title, price, currency, unit, supplier_id, supplier:users!supplier_id(id, full_name, business_name, country, rating)'
      )
      .eq('listing_status', 'active')
      .limit(50);

    if (category) {
      productsQuery = productsQuery.eq('category', category);
    }

    const { data: products } = await productsQuery;

    const context = (products || [])
      .map((p: Record<string, unknown>) => {
        const supplier = p.supplier as
          | { business_name?: string; full_name?: string; country?: string; rating?: number }
          | undefined;
        return `Product: "${p.title}" - ${p.price} ${p.currency}/${p.unit} by ${
          supplier?.business_name || supplier?.full_name
        } (${supplier?.country}, rating: ${supplier?.rating})`;
      })
      .join('\n');

    const matches = await matchSuppliers(query, context);

    return NextResponse.json({ success: true, data: { matches } });
  } catch (error: unknown) {
    console.error('Supplier match error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'AI matching failed' },
      { status: 500 }
    );
  }
}
