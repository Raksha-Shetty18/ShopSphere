import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

// GET /api/wishlist - Get user's wishlist
export async function GET(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await prisma.wishlistItem.findMany({
      where: { userId: user.id },
      include: {
        product: true,
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Get Wishlist Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving wishlist" },
      { status: 500 }
    );
  }
}

// POST /api/wishlist - Toggle wishlist item (Add if absent, Remove if present)
export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check if item is already wishlisted
    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    if (existing) {
      // Remove it
      await prisma.wishlistItem.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ added: false });
    } else {
      // Add it
      const wishlistItem = await prisma.wishlistItem.create({
        data: {
          userId: user.id,
          productId,
        },
      });
      return NextResponse.json({ added: true, wishlistItem });
    }
  } catch (error) {
    console.error("Toggle Wishlist Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred" },
      { status: 500 }
    );
  }
}
