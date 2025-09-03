import "dotenv/config";
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { errorHandler } from "./middleware/errorHandler.js";
import customerRoutes from "./routes/customerRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import { initDB } from "./database.js"; 

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(bodyParser.json());



app.use("/api/customers", customerRoutes);
app.use("/api/addresses", addressRoutes);


app.use(errorHandler);


const PORT = process.env.PORT || 5000;
initDB().then(()=>{
    app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
}).catch((err) => {
    console.error("Failed to initialize DB:", err);
    process.exit(1); 
  });

