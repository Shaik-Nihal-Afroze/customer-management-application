import express from "express";
import { initDB } from "../database.js";
import { validateAddress } from "../utils/validators.js";

const router = express.Router();

// Get all addresses for a customer
router.get("/customer/:customerId", async (req, res, next) => {
  try {
    const db = await initDB();
    const addresses = await db.all("SELECT * FROM addresses WHERE customerId = ?", [req.params.customerId]);

    if (addresses.length === 0) {
      return res.status(404).json({ success: false, message: "No addresses found for this customer" });
    }

  
    const flag = addresses.length === 1 ? "Only One Address" : "Multiple Addresses";

    res.json({ success: true, data: addresses, status: flag });
  } catch (err) {
    next(err);
  }
});


router.post("/", async (req, res, next) => {
  try {
    const db = await initDB();
    const error = validateAddress(req.body);
    if (error) return res.status(400).json({ success: false, message: error });

    const { customerId, address_details, city, state, pincode, addressType } = req.body;

    const result = await db.run(
      `INSERT INTO addresses (customerId,address_details,city,state,pincode,addressType)
       VALUES (?,?,?,?,?,?)`,
      [customerId, address_details, city, state, pincode, addressType.toLowerCase()]
    );

    res.json({ success: true, message: `${addressType} address added`, data: { id: result.lastID } });
  } catch (err) {
    next(err);
  }
});

// Update address
router.put("/:id", async (req, res, next) => {
  try {
    const db = await initDB();
    const error = validateAddress({ ...req.body, customerId: 1 }); 
    if (error) return res.status(400).json({ success: false, message: error });

    const { address_details, city, state, pincode, address_type } = req.body;

    const result = await db.run(
      `UPDATE addresses SET address_details=?, city=?, state=?, pincode=?, addressType=? WHERE id=?`,
      [address_details, city, state, pincode, address_type.toLowerCase(), req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    res.json({ success: true, message: "Address updated" });
  } catch (err) {
    next(err);
  }
});

router.put("/bulkUpdate/:customerId", async (req, res, next) => {
  const db = await initDB();
  const { customer_id } = req.params;
  const { addresses } = req.body;

  if (!Array.isArray(addresses) || addresses.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Addresses array is required and cannot be empty",
    });
  }

  try {
    await db.exec("BEGIN TRANSACTION");

    for (let addr of addresses) {
      const { id, address_details, city, state, pincode, address_type } = addr;

      // validate each address
      const errAddr = validateAddress({
        customer_id,
        address_details,
        city,
        state,
        pincode,
        address_type,
      });
      if (errAddr) {
        await db.exec("ROLLBACK");
        return res.status(400).json({ success: false, message: errAddr });
      }

      // update only existing addresses
      await db.run(
        `UPDATE addresses
         SET address_details = ?, city = ?, state = ?, pincode = ?, address_type = ?
         WHERE id = ? AND customerId = ?`,
        [addressLine, city, state, pincode, addressType.toLowerCase(), id, customerId]
      );
    }

    await db.exec("COMMIT");

    res.json({
      success: true,
      message: "Addresses updated successfully",
      count: addresses.length,
    });
  } catch (err) {
    await db.exec("ROLLBACK");
    next(err);
  }
});

// Delete address
router.delete("/:id", async (req, res, next) => {
  try {
    const db = await initDB();
    const result = await db.run("DELETE FROM addresses WHERE id=?", [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ success: false, message: "Address not found" });
    res.json({ success: true, message: "Address deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
