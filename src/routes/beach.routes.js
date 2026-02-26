const express = require("express");
const { getAll, getOne, addBeach, updateBeach, deleteBeach , getSearch } = require("../controllers/beach.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

const router = express.Router();

// للكل
router.get("/", getAll);
router.get("/search",getSearch);
router.get("/:id", getOne);


// للأدمن بس
router.post("/", authMiddleware, adminMiddleware, addBeach);
router.put("/:id", authMiddleware, adminMiddleware, updateBeach);
router.delete("/:id", authMiddleware, adminMiddleware, deleteBeach);

module.exports = router;