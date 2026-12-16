
const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");

console.log("Cart routes loaded");

// 1. Add Product to Cart
router.post("/", async (req, res) => {
    console.log("POST Cart route reached");

    try {
        const { userName, productId, quantity } = req.body;

        if (!userName || !productId || !quantity) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be greater than zero"
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        const cart = await Cart.create({
            userName,
            productId,
            quantity
        });

        res.status(201).json(cart);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 2. Get User Cart
router.get("/:userName", async (req, res) => {
    try {
        const cart = await Cart.find({
            userName: req.params.userName
        }).populate("productId");

        res.status(200).json(cart);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. Update Cart Quantity
router.put("/:id", async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Invalid quantity"
            });
        }

        const cart = await Cart.findById(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        const product = await Product.findById(cart.productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        cart.quantity = quantity;
        await cart.save();

        res.status(200).json(cart);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 4. Delete Cart Item
router.delete("/:id", async (req, res) => {
    try {
        const cart = await Cart.findByIdAndDelete(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: "Cart item not found"
            });
        }

        res.status(200).json({
            message: "Cart item deleted successfully"
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
