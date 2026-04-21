const { randomUUID } = require("crypto");
const { ObjectId } = require("mongodb");
const { getDb, isMemoryMode } = require("../config/db");

const memoryProducts = [];

function productsCollection() {
  return getDb()?.collection("products");
}

async function getProducts(_req, res) {
  if (isMemoryMode()) {
    return res.json(memoryProducts);
  }

  const products = await productsCollection().find().toArray();
  return res.json(products);
}

async function createProduct(req, res) {
  const { name, price } = req.body;

  if (!name || price == null) {
    return res.status(400).json({ message: "name w price darori" });
  }

  const product = {
    name,
    price: Number(price),
    createdAt: new Date(),
  };

  if (isMemoryMode()) {
    const createdProduct = { _id: randomUUID(), ...product };
    memoryProducts.push(createdProduct);
    return res.status(201).json(createdProduct);
  }

  const result = await productsCollection().insertOne(product);
  return res.status(201).json({ _id: result.insertedId, ...product });
}

async function deleteProduct(req, res) {
  if (isMemoryMode()) {
    const productIndex = memoryProducts.findIndex(
      (product) => product._id === req.params.id
    );

    if (productIndex === -1) {
      return res.status(404).json({ message: "product mafrounch" });
    }

    memoryProducts.splice(productIndex, 1);
    return res.json({ message: "product tms7" });
  }

  const result = await productsCollection().deleteOne({
    _id: new ObjectId(req.params.id),
  });

  if (!result.deletedCount) {
    return res.status(404).json({ message: "product mafrounch" });
  }

  return res.json({ message: "product tms7" });
}

module.exports = {
  getProducts,
  createProduct,
  deleteProduct,
};
