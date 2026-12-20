export interface StoreConfig {
  store: { name: string; description: string; currency: string; phone?: string; email?: string; address?: string; logo_url?: string | null; theme_color?: string }
  payment_methods: PaymentMethod[]
  shipping_methods: ShippingMethod[]
}
export interface PaymentMethod { code: string; label: string; description: string }
export interface ShippingMethod { id: number; name: string; code: string; description?: string; price: number; free_shipping_minimum: number | null }
export interface ProductVariant {
  id: number; name: string; sku?: string | null; price: number; compare_at_price?: number | null
  available_quantity: number | null; in_stock: boolean
}
export interface ProductImage { url: string; alt: string; is_primary: boolean }
export interface ProductReview { rating: number; title?: string | null; body: string; customer_name: string; created_at?: string | null }
export interface WishlistProduct { id: number; name: string; slug: string | null; image_url: string | null }
export interface Product {
  id: number; name: string; slug: string; sku?: string | null; short_description?: string | null
  description?: string | null; images: ProductImage[]; variants: ProductVariant[]
  review_summary?: { average_rating: number; count: number }; reviews?: ProductReview[]
}
export interface CartLine { product_id: number; variant_id: number; quantity: number; product: Product; variant: ProductVariant }
export interface CheckoutQuote {
  currency: string; subtotal: number; discount_total: number; tax_total: number; shipping_total: number
  grand_total: number; coupon: { code: string } | null; shipping: Record<string, unknown>; lines: Array<Record<string, unknown>>
}
export interface PlacedOrder {
  order_number: string; status: string; payment_status: string; payment_method: string; currency: string
  subtotal: number; discount_total: number; tax_total: number; shipping_total: number; grand_total: number
  items: Array<{ name: string; variant?: string; sku?: string; quantity: number; unit_price: number; line_total: number }>
  bank_accounts: Array<{ label?: string; bank_name: string; account_title: string; account_number?: string; iban?: string }>
  transfer_instructions?: string | null
}
