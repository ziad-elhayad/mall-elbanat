export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProductStatus = "active" | "draft" | "out_of_stock";
export type OrderStatus = "delivered" | "shipping" | "processing";

type DefaultRelationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          key: string;
          name_ar: string;
          description_ar: string;
          gradient_class: string;
          icon_key: string;
          image_url?: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          key: string;
          name_ar: string;
          description_ar: string;
          gradient_class: string;
          icon_key: string;
          image_url?: string | null;
          sort_order?: number;
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      subcategories: {
        Row: {
          id: string;
          category_key: string;
          name_ar: string;
          product_count: number;
          sort_order: number;
        };
        Insert: {
          category_key: string;
          name_ar: string;
          product_count?: number;
          sort_order?: number;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["subcategories"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      stores: {
        Row: {
          id: string;
          name: string;
          slug: string;
          initials: string;
          rating: number;
          sales_count: string;
          response_time: string | null;
          created_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          initials: string;
          rating: number;
          sales_count: string;
          response_time?: string | null;
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["stores"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      products: {
        Row: {
          id: string;
          store_id: string | null;
          category_key: string;
          // Legacy Arabic name field (kept for backward compat)
          name_ar: string;
          // New fields added in migration 003
          name: string | null;
          description: string | null;
          brand: string | null;
          stock_qty: number;
          discount_price: number | null;
          images: string[];
          is_featured: boolean;
          status: ProductStatus;
          slug: string;
          price: number;
          rating: number;
          review_count: number;
          created_at: string;
        };
        Insert: {
          store_id?: string | null;
          category_key: string;
          name_ar: string;
          name?: string | null;
          description?: string | null;
          brand?: string | null;
          stock_qty?: number;
          discount_price?: number | null;
          images?: string[];
          is_featured?: boolean;
          status?: ProductStatus;
          slug: string;
          price: number;
          rating?: number;
          review_count?: number;
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      testimonials: {
        Row: {
          id: string;
          customer_name: string;
          text_ar: string;
          sort_order: number;
        };
        Insert: {
          customer_name: string;
          text_ar: string;
          sort_order?: number;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["testimonials"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      hero_stats: {
        Row: {
          id: string;
          value: string;
          label_ar: string;
          sort_order: number;
        };
        Insert: {
          value: string;
          label_ar: string;
          sort_order?: number;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["hero_stats"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      promo_banners: {
        Row: {
          id: string;
          title_ar: string;
          description_ar: string;
          cta_link: string | null;
          is_active: boolean;
        };
        Insert: {
          title_ar: string;
          description_ar: string;
          cta_link?: string | null;
          is_active?: boolean;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["promo_banners"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      newsletter_subscriptions: {
        Row: {
          id: string;
          email: string;
          created_at: string;
        };
        Insert: {
          email: string;
          id?: string;
          created_at?: string;
        };
        Update: {
          email?: string;
        };
        Relationships: DefaultRelationship[];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          avatar_initial: string | null;
          avatar_url: string | null;
          is_blocked: boolean;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          avatar_initial?: string | null;
          avatar_url?: string | null;
          is_blocked?: boolean;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          full_name: string;
          phone: string;
          address_line: string;
          city: string;
          governorate: string;
          is_default: boolean;
        };
        Insert: {
          user_id: string;
          label: string;
          full_name: string;
          phone: string;
          address_line: string;
          city: string;
          governorate: string;
          is_default?: boolean;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["addresses"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      orders: {
        Row: {
          id: string;
          user_id: string | null;
          order_number: string;
          status: string;
          total: number;
          item_count: number;
          ordered_at: string;
        };
        Insert: {
          order_number: string;
          status: string;
          total: number;
          item_count: number;
          ordered_at: string;
          user_id?: string | null;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          quantity: number;
          price: number;
          color: string | null;
          size: string | null;
        };
        Insert: {
          order_id: string;
          quantity: number;
          price: number;
          product_id?: string | null;
          color?: string | null;
          size?: string | null;
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["order_items"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      wishlist_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          product_id: string;
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["wishlist_items"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          color: string | null;
          size: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          product_id: string;
          quantity?: number;
          color?: string | null;
          size?: string | null;
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["cart_items"]["Insert"]>;
        Relationships: DefaultRelationship[];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Subcategory = Database["public"]["Tables"]["subcategories"]["Row"];
export type Store = Database["public"]["Tables"]["stores"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"] & {
  stores?: Store | null;
};
export type Testimonial = Database["public"]["Tables"]["testimonials"]["Row"];
export type HeroStat = Database["public"]["Tables"]["hero_stats"]["Row"];
export type PromoBanner = Database["public"]["Tables"]["promo_banners"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Address = Database["public"]["Tables"]["addresses"]["Row"];
export type AddressInsert = Database["public"]["Tables"]["addresses"]["Insert"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];

export type ProductWithStore = Product & {
  stores: Store | null;
};

/** Convenience type for the admin product form */
export type AdminProductInput = {
  name_ar: string;
  name: string;
  description: string;
  category_key: string;
  brand: string;
  price: number;
  discount_price: number | null;
  stock_qty: number;
  is_featured: boolean;
  status: ProductStatus;
  images: string[];
};
