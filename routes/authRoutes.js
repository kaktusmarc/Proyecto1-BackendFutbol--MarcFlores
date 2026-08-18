const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const upload = require("../middlewares/upload");

// El registro acepta una imagen en el campo "image" (form-data)
router.post("/register", upload.single("image"), register);
router.post("/login", login);

module.exports = router;
