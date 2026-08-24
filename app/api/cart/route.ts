import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest } from "@/lib/auth";

// GET /api/cart - Get user's cart items
export async function GET(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: {
        product: true,
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Get Cart Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while retrieving cart" },
      { status: 500 }
    );
  }
}

// POST /api/cart - Add item to cart
export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { productId, quantity } = await req.json();

    if (!productId || quantity === undefined) {
      return NextResponse.json({ error: "Product ID and quantity are required" }, { status: 400 });
    }

    const parsedQty = parseInt(quantity.toString());
    if (parsedQty < 1) {
      return NextResponse.json({ error: "Quantity must be at least 1" }, { status: 400 });
    }

    // Verify product exists and check stock
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (product.stock < parsedQty) {
      return NextResponse.json({ error: `Only ${product.stock} items left in stock` }, { status: 400 });
    }

    // Check if item is already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    let cartItem;
    if (existingItem) {
      const newQty = existingItem.quantity + parsedQty;
      if (product.stock < newQty) {
        return NextResponse.json({ error: `Cannot add more. Only ${product.stock} items left in stock` }, { status: 400 });
      }
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      cartItem = await prisma.cartItem.create({
        data: {
          userId: user.id,
          productId,
          quantity: parsedQty,
        },
      });
    }

    return NextResponse.json({ cartItem });
  } catch (error) {
    console.error("Add Cart Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while adding to cart" },
      { status: 500 }
    );
  }
}

// PUT /api/cart - Update item quantity
export async function PUT(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { productId, quantity } = await req.json();

    if (!productId || quantity === undefined) {
      return NextResponse.json({ error: "Product ID and quantity are required" }, { status: 400 });
    }

    const parsedQty = parseInt(quantity.toString());
    if (parsedQty < 1) {
      return NextResponse.json({ error: "Quantity must be at least 1" }, { status: 400 });
    }

    // Verify stock
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (product.stock < parsedQty) {
      return NextResponse.json({ error: `Only ${product.stock} items left in stock` }, { status: 400 });
    }

    const cartItem = await prisma.cartItem.update({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
      data: { quantity: parsedQty },
    });

    return NextResponse.json({ cartItem });
  } catch (error) {
    console.error("Update Cart Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while updating cart" },
      { status: 500 }
    );
  }
}

// DELETE /api/cart - Remove item from cart
export async function DELETE(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    await prisma.cartItem.delete({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    return NextResponse.json({ message: "Item removed from cart" });
  } catch (error) {
    console.error("Delete Cart Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
