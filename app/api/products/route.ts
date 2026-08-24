import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

// GET /api/products - Fetch, search, filter, and sort products
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minPrice = parseFloat(searchParams.get("minPrice") || "0");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "9999999");
    const inStock = searchParams.get("inStock") === "true";
    const sort = searchParams.get("sort") || "recommended";

    // Build filter query
    const where: any = {
      price: {
        gte: minPrice,
        lte: maxPrice,
      },
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category && category !== "All") {
      where.category = category;
    }

    if (inStock) {
      where.stock = {
        gt: 0,
      };
    }

    // Build sort order
    let orderBy: any = {};
    if (sort === "price_asc") {
      orderBy = { price: "asc" };
    } else if (sort === "price_desc") {
      orderBy = { price: "desc" };
    } else if (sort === "newest") {
      orderBy = { createdAt: "desc" };
    } else {
      // Default: recommended or by name
      orderBy = { createdAt: "desc" };
    }

    const products = await prisma.product.findMany({
      where,
      orderBy,
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Fetch Products Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while fetching products" },
      { status: 500 }
    );
  }
}

// POST /api/products - Create a new product (Admin Only)
export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { name, description, price, category, image, stock } = await req.json();

    if (!name || !description || price === undefined || !category || !image || stock === undefined) {
      return NextResponse.json({ error: "Please fill in all fields" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price.toString()),
        category,
        image,
        stock: parseInt(stock.toString()),
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Create Product Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while creating product" },
      { status: 500 }
    );
  }
}

// PUT /api/products - Edit a product (Admin Only)
export async function PUT(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { id, name, description, price, category, image, stock } = await req.json();

    if (!id || !name || !description || price === undefined || !category || !image || stock === undefined) {
      return NextResponse.json({ error: "Please fill in all fields" }, { status: 400 });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description,
        price: parseFloat(price.toString()),
        category,
        image,
        stock: parseInt(stock.toString()),
      },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Update Product Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while updating product" },
      { status: 500 }
    );
  }
}

// DELETE /api/products - Delete a product (Admin Only)
export async function DELETE(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete Product Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while deleting product" },
      { status: 500 }
    );
  }
}
