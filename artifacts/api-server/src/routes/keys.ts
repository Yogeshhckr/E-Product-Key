import { Router, type IRouter } from "express";
import { db, licenseKeysTable, productsTable, ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ActivateKeyBody, VerifyKeyBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/keys/activate", async (req, res) => {
  const body = ActivateKeyBody.parse(req.body);

  const [keyRecord] = await db
    .select()
    .from(licenseKeysTable)
    .where(eq(licenseKeysTable.key, body.key));

  if (!keyRecord) {
    res.status(400).json({ error: "Invalid license key" });
    return;
  }

  if (keyRecord.isActivated) {
    if (keyRecord.deviceId === body.deviceId) {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, keyRecord.productId));
      res.json({
        success: true,
        message: "Key is already activated on this device",
        productName: product?.name ?? "Unknown",
      });
      return;
    }
    res.status(400).json({
      error: "This license key is already activated on another device. Each key can only be used on one mobile device.",
    });
    return;
  }

  await db
    .update(licenseKeysTable)
    .set({
      deviceId: body.deviceId,
      isActivated: true,
      activatedAt: new Date(),
    })
    .where(eq(licenseKeysTable.id, keyRecord.id));

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, keyRecord.productId));

  res.json({
    success: true,
    message: "License key activated successfully! Your product is now unlocked on this device.",
    productName: product?.name ?? "Unknown",
  });
});

router.post("/keys/verify", async (req, res) => {
  const body = VerifyKeyBody.parse(req.body);

  const [keyRecord] = await db
    .select()
    .from(licenseKeysTable)
    .where(eq(licenseKeysTable.key, body.key));

  if (!keyRecord) {
    res.json({ valid: false, message: "License key not found" });
    return;
  }

  if (!keyRecord.isActivated) {
    res.json({ valid: false, message: "License key has not been activated yet" });
    return;
  }

  if (keyRecord.deviceId !== body.deviceId) {
    res.json({ valid: false, message: "License key is registered to a different device" });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, keyRecord.productId));

  res.json({
    valid: true,
    productName: product?.name ?? "Unknown",
    message: "License is valid for this device",
  });
});

router.get("/keys", async (_req, res) => {
  const keys = await db
    .select({
      id: licenseKeysTable.id,
      key: licenseKeysTable.key,
      orderId: licenseKeysTable.orderId,
      productId: licenseKeysTable.productId,
      productName: productsTable.name,
      customerEmail: ordersTable.customerEmail,
      deviceId: licenseKeysTable.deviceId,
      isActivated: licenseKeysTable.isActivated,
      activatedAt: licenseKeysTable.activatedAt,
      createdAt: licenseKeysTable.createdAt,
    })
    .from(licenseKeysTable)
    .innerJoin(productsTable, eq(licenseKeysTable.productId, productsTable.id))
    .innerJoin(ordersTable, eq(licenseKeysTable.orderId, ordersTable.id));

  res.json(
    keys.map((k) => ({
      ...k,
      activatedAt: k.activatedAt?.toISOString() ?? null,
      createdAt: k.createdAt.toISOString(),
    }))
  );
});

export default router;
