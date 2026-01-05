import express from "express";
import dotenv from "dotenv";
import { dbConnect } from "./db/index.js";

dotenv.config();

const app = express();
app.use(express.json());

let db;

app.post("/products", async (req, res) => {
  try {
    const { name, price, description } = req.body;
    const result = await db
      .collection("products")
      .insertOne({ name, price, description });
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

app.get("/products", async (req, res) => {
  try {
    const products = await db.collection("products").find().toArray();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve products" });
  }
});

import { ObjectId } from "mongodb";

app.get("/products/:id", async (req, res) => {
  try {
    const product = await db
      .collection("products")
      .findOne({ _id: new ObjectId(req.params.id) });
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve product" });
  }
});

app.put("/products/:id", async (req, res) => {
  try {
    const { name, price, description } = req.body;
    const result = await db
      .collection("products")
      .updateOne(
        { _id: new ObjectId(req.params.id) },
        { $set: { name, price, description } }
      );

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

app.delete("/products/:id", async (req, res) => {
  try {
    const result = await db.collection("products").deleteOne({
      _id: new ObjectId(req.params.id),
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

dbConnect().then((database) => {
  db = database;

  app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
  });
});
