import sqlite3 from "sqlite3";
import { open } from "sqlite";
import fs from "fs";
import path from "path";


const defaultDbPath = process.env.DATABASE_PATH || "./db/qwipo.db";


export async function initDB() {

    const dir = path.dirname(defaultDbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });


    const db = await open({ filename: defaultDbPath, driver: sqlite3.Database });
    await applyMigrations(db);
    return db;
}


async function applyMigrations(db) {
  await db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone_number TEXT NOT NULL UNIQUE
    
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      address_details TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );
  `);
}