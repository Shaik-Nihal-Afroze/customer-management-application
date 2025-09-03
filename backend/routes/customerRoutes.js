import express from "express";
import { initDB } from "../database.js";
import { validateCustomer, validateAddress } from "../utils/validators.js";

const router = express.Router();

// CREATE Customer with Address (transaction)
router.post("/", async (req, res, next) => {
  const db = await initDB();
  try {
    const {
      first_name,
      last_name,
      phone_number
    } = req.body;

    // Validate customer
    const errCust = validateCustomer({ first_name, last_name, phone_number});
    if (errCust) return res.status(400).json({ success: false, message: errCust });

    // Validate address
    

    await db.exec("BEGIN TRANSACTION");

    // Insert customer
    const customerResult = await db.run(
      `INSERT INTO customers (firstName,lastName,phoneNumber)
       VALUES (?,?,?)`,
      [first_name, last_name, phone_number]
    );

    const customerId = customerResult.lastID;

    // Insert first address
    // await db.run(
    //   `INSERT INTO addresses (customerId,addressLine,city,state,pincode,addressType)
    //    VALUES (?,?,?,?,?,?)`,
    //   [customerId, addressLine, city, state, pincode, addressType.toLowerCase()]
    // );

    await db.exec("COMMIT");

    res.json({ success: true, message: "Customer with address created", data: { id: customerId } });
  } catch (err) {
    await db.exec("ROLLBACK");
    if (err.message.includes("UNIQUE constraint failed")) {
      err.status = 400;
      err.message = "Phone number or email already exists";
    }
    next(err);
  }
});

router.put("/:id",async(req,res,next)=>{
  try {
    const db = await initDB();
    const {first_name,last_name,phone_number} = req.body
    const customer = await db.get("SELECT * FROM customers WHERE id = ?", [req.params.id]);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    await db.run(
        `UPDATE customer
         SET first_name = ?, last_name = ?, phone_number = ?`,
        [first_name, last_name, phone_number]
      );

    await db.exec("COMMIT");

    res.json({
      success: true,
      message: "customer updated successfully",
      
    });
  } catch (err) {
    next(err)
  }
})

// GET all customers (with address count)
router.get("/", async (req, res, next) => {
  try {
    const db = await initDB();
    const rows = await db.all(`
      SELECT c.*, COUNT(a.id) as addressCount
      FROM customers c
      LEFT JOIN addresses a ON c.id = a.customerId
      GROUP BY c.id
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

// GET Single customer with addresses
router.get("/:id", async (req, res, next) => {
  try {
    const db = await initDB();

    const customer = await db.get("SELECT * FROM customers WHERE id = ?", [req.params.id]);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

    const addresses = await db.all("SELECT * FROM addresses WHERE customerId = ?", [req.params.id]);
    customer.addresses = addresses;

    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
});

// DELETE Customer
router.delete("/:id", async (req, res, next) => {
  try {
    const db = await initDB();
    const result = await db.run("DELETE FROM customers WHERE id = ?", [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, message: "Customer deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
