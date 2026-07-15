import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase ??? ????" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const {
      user_id,
      full_name,
      phone,
      governorate,
      city,
      address,
      payment_method,
      delivery_method,
      items,
      subtotal,
      shipping,
      tax,
      discount,
      total,
      coupon,
    } = body;

    // Validate required fields
    if (!user_id || !full_name || !phone || !governorate || !city || !address || !items || items.length === 0) {
      return NextResponse.json(
        { error: "?????? ?????? ?????" },
        { status: 400 }
      );
    }

    // Generate order number
    const order_number = `ORD-${Date.now()}`;

    const item_count = items.reduce(
      (sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 0),
      0
    );

    const order_id = crypto.randomUUID();

    const { error: orderError } = await supabase
      .from("orders")
      .insert({
        id: order_id,
        user_id: user_id === "local" ? null : user_id,
        order_number,
        full_name,
        phone,
        governorate,
        city,
        address_line: address,
        payment_method,
        shipping_cost: shipping,
        subtotal,
        discount,
        tax,
        coupon_code: coupon || null,
        status: "Pending",
        total,
        item_count,
        ordered_at: new Date().toISOString().slice(0, 10),
      });

    if (orderError) {
      console.error("Order creation error:", orderError);
      return NextResponse.json(
        { error: "فشل إنشاء الطلب" },
        { status: 500 }
      );
    }

    const order = { id: order_id, order_number };

    // Create order items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      color: item.color,
      size: item.size,
      price: item.price || 0,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsError) {
      console.error("Order items creation error:", itemsError);
      // Rollback order creation
      await supabase.from("orders").delete().eq("id", order.id);
      return NextResponse.json(
        { error: "فشل إضافة منتجات الطلب" },
        { status: 500 }
      );
    }

    // Update product stock (if stock management is implemented)
    for (const item of items) {
      const { data: product } = await supabase
        .from("products")
        .select("stock_qty")
        .eq("id", item.product_id)
        .single();

      if (product && product.stock_qty !== null) {
        const newStock = Math.max(0, product.stock_qty - item.quantity);
        await supabase
          .from("products")
          .update({ stock_qty: newStock })
          .eq("id", item.product_id);
      }
    }

    // Clear user's cart
    await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", user_id);

    return NextResponse.json(
      { 
        success: true, 
        order: {
          ...order,
          items: orderItems,
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "حدث خطأ في الخادم" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase ??? ????" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const user_id = searchParams.get("user_id");

    if (!user_id) {
      return NextResponse.json(
        { error: "معرف المستخدم مطلوب" },
        { status: 400 }
      );
    }

    const { data: orders, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Orders fetch error:", error);
      return NextResponse.json(
        { error: "فشل جلب ???????" },
        { status: 500 }
      );
    }

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "حدث خطأ في الخادم" },
      { status: 500 }
    );
  }
}
