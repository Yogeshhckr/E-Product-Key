import { Router, type IRouter } from "express";
import { db, ordersTable, productsTable, licenseKeysTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateOrderBody } from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

function generateLicenseKey(): string {
  const segment = () =>
    randomUUID().replace(/-/g, "").toUpperCase().substring(0, 5);
  return `${segment()}-${segment()}-${segment()}-${segment()}`;
}

router.post("/orders", async (req, res) => {
  const body = CreateOrderBody.parse(req.body);

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, body.productId));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [order] = await db
    .insert(ordersTable)
    .values({
      productId: body.productId,
      customerEmail: body.customerEmail,
      customerName: body.customerName,
      amount: product.price,
      status: "completed",
    })
    .returning();

  const licenseKey = generateLicenseKey();

  await db.insert(licenseKeysTable).values({
    key: licenseKey,
    orderId: order.id,
    productId: product.id,
    deviceId: null,
    isActivated: false,
  });

  res.status(201).json({
    order: {
      id: order.id,
      productId: order.productId,
      productName: product.name,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      amount: parseFloat(order.amount),
      status: order.status,
      createdAt: order.createdAt.toISOString(),
    },
    licenseKey,
  });
});

router.get("/orders", async (_req, res) => {
  const orders = await db
    .select({
      id: ordersTable.id,
      productId: ordersTable.productId,
      productName: productsTable.name,
      customerEmail: ordersTable.customerEmail,
      customerName: ordersTable.customerName,
      amount: ordersTable.amount,
      status: ordersTable.status,
      createdAt: ordersTable.createdAt,
    })
    .from(ordersTable)
    .innerJoin(productsTable, eq(ordersTable.productId, productsTable.id));

  res.json(
    orders.map((o) => ({
      ...o,
      amount: parseFloat(o.amount),
      createdAt: o.createdAt.toISOString(),
    }))
  );
});

export default router;
