import { db } from "@/lib/db";
import { NextResponse } from "next/server";

const SAFFRON_PLACEHOLDER_TEXT = "High quality saffron for culinary use.";

function sanitizeDescription(description?: string | null) {
  if (!description) return null;
  return description
    .replace(new RegExp(SAFFRON_PLACEHOLDER_TEXT, "gi"), "")
    .trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";
    const categoryId = searchParams.get("categoryId") ?? undefined;
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const pageSize = Math.min(
      100,
      Math.max(1, Number(searchParams.get("pageSize") ?? 20)),
    );

    let query = db
      .from("Product")
      .select("*, ProductCategory(categoryId, Category(id, name, nameEn))", {
        count: "exact",
      })
      .eq("isDeleted", false)
      .order("createdAt", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
    }
    if (categoryId) {
      query = query.eq("ProductCategory.categoryId", categoryId);
    }

    const { data: products, count, error } = await query;
    if (error) throw error;

    const total = count ?? 0;
    const formattedProducts = products?.map((p: any) => {
      const { ProductCategory, ...rest } = p;
      return {
        ...rest,
        categories: ProductCategory?.map((pc: any) => pc.Category) || [],
      };
    });

    return NextResponse.json({
      success: true,
      products: formattedProducts,
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Inventory GET Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      sku,
      description,
      pricePerUnit,
      unitType,
      stockQuantity,
      origin,
      shelfLifeDays,
      categoryIds,
      slug,
      isFeatured,
      img,
      images,
      note,
      isMarketPrice,
      nameEn,
      descriptionEn,
      noteEn,
      originEn,
    } = body;
    const cleanedDescription = sanitizeDescription(description);

    if (
      !name ||
      !sku ||
      !slug ||
      (!isMarketPrice && !pricePerUnit) ||
      !unitType ||
      !categoryIds ||
      categoryIds.length === 0
    ) {
      return NextResponse.json(
        { success: false, error: "Thiếu thông tin bắt buộc" },
        { status: 400 },
      );
    }

    const { data: product, error } = await db
      .from("Product")
      .insert({
        // DB has no defaults for id/updatedAt (tables came from Prisma)
        id: crypto.randomUUID(),
        updatedAt: new Date().toISOString(),
        name,
        sku,
        description: cleanedDescription,
        pricePerUnit: isMarketPrice ? 0 : Number(pricePerUnit),
        unitType,
        stockQuantity: Number(stockQuantity) || 0,
        origin: origin || "Việt Nam",
        shelfLifeDays: Number(shelfLifeDays) || 365,
        slug,
        isFeatured: !!isFeatured,
        img: img || null,
        images: Array.isArray(images) ? images : [],
        note: note || null,
        nameEn: nameEn || null,
        descriptionEn: descriptionEn || null,
        noteEn: noteEn || null,
        originEn: originEn || null,
        isMarketPrice: !!isMarketPrice,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        // unique violation
        return NextResponse.json(
          { success: false, error: "SKU đã tồn tại" },
          { status: 409 },
        );
      }
      throw error;
    }

    if (categoryIds && categoryIds.length > 0) {
      const categoryInserts = categoryIds.map((cId: string) => ({
        productId: product.id,
        categoryId: cId,
      }));
      await db.from("ProductCategory").insert(categoryInserts);
    }

    // Refetch to get the joined data
    const { data: completeProduct } = await db
      .from("Product")
      .select("*, ProductCategory(categoryId, Category(id, name, nameEn))")
      .eq("id", product.id)
      .single();

    const { ProductCategory, ...restProduct } = completeProduct as any;
    const formattedProduct = {
      ...restProduct,
      categories: ProductCategory?.map((pc: any) => pc.Category) || [],
    };

    return NextResponse.json(
      { success: true, product: formattedProduct },
      { status: 201 },
    );
  } catch (error) {
    console.error("Inventory POST Error:", error);
    return NextResponse.json(
      { success: false, error: "Không thể tạo sản phẩm" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id)
      return NextResponse.json(
        { success: false, error: "Thiếu ID sản phẩm" },
        { status: 400 },
      );

    const isMarketPrice =
      updates.isMarketPrice !== undefined
        ? Boolean(updates.isMarketPrice)
        : undefined;

    const updateData: Record<string, unknown> = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.sku !== undefined) updateData.sku = updates.sku;
    if (updates.description !== undefined)
      updateData.description = sanitizeDescription(updates.description);
    if (updates.pricePerUnit !== undefined)
      updateData.pricePerUnit = Number(updates.pricePerUnit);
    if (updates.unitType !== undefined) updateData.unitType = updates.unitType;
    if (updates.stockQuantity !== undefined)
      updateData.stockQuantity = Number(updates.stockQuantity);
    if (updates.origin !== undefined) updateData.origin = updates.origin;
    if (updates.shelfLifeDays !== undefined)
      updateData.shelfLifeDays = Number(updates.shelfLifeDays);
    if (updates.slug !== undefined) updateData.slug = updates.slug;
    if (updates.isFeatured !== undefined)
      updateData.isFeatured = updates.isFeatured;
    if (updates.img !== undefined) updateData.img = updates.img;
    if (updates.images !== undefined) updateData.images = updates.images;
    if (updates.note !== undefined) updateData.note = updates.note;
    for (const k of ["nameEn", "descriptionEn", "noteEn", "originEn"] as const) {
      if (updates[k] !== undefined) updateData[k] = updates[k] || null;
    }
    if (updates.isMarketPrice !== undefined)
      updateData.isMarketPrice = updates.isMarketPrice;
    if (isMarketPrice === true) {
      updateData.pricePerUnit = 0;
    }

    const { data: product, error } = await db
      .from("Product")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    if (updates.categoryIds !== undefined) {
      // Delete old mappings
      await db.from("ProductCategory").delete().eq("productId", id);

      // Insert new mappings
      if (
        Array.isArray(updates.categoryIds) &&
        updates.categoryIds.length > 0
      ) {
        const categoryInserts = updates.categoryIds.map((cId: string) => ({
          productId: id,
          categoryId: cId,
        }));
        await db.from("ProductCategory").insert(categoryInserts);
      }
    }

    // Refetch to get the joined data
    const { data: completeProduct } = await db
      .from("Product")
      .select("*, ProductCategory(categoryId, Category(id, name, nameEn))")
      .eq("id", id)
      .single();

    const { ProductCategory, ...restProduct } = completeProduct as any;
    const formattedProduct = {
      ...restProduct,
      categories: ProductCategory?.map((pc: any) => pc.Category) || [],
    };

    return NextResponse.json({ success: true, product: formattedProduct });
  } catch (error) {
    console.error("Inventory PATCH Error:", error);
    return NextResponse.json(
      { success: false, error: "Không thể cập nhật sản phẩm" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id)
      return NextResponse.json(
        { success: false, error: "Thiếu ID sản phẩm" },
        { status: 400 },
      );

    const { error } = await db
      .from("Product")
      .update({ isDeleted: true })
      .eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Inventory DELETE Error:", error);
    return NextResponse.json(
      { success: false, error: "Không thể xóa sản phẩm" },
      { status: 500 },
    );
  }
}
