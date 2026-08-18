const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const {
  getUsers,
  getUserById,
  updateUser,
  changeUserRole,
  deleteUser,
  addFavoriteTeam,
  removeFavoriteTeam,
} = require("../controllers/userController");

router.get("/", protect, isAdmin, getUsers);
router.get("/:id", protect, getUserById);
router.put("/:id", protect, upload.single("image"), updateUser);
router.delete("/:id", protect, deleteUser);

// Roles: solo admin puede cambiarlos (bloquea también que un "user" se autopromocione)
router.patch("/:id/role", protect, isAdmin, changeUserRole);

// Equipos favoritos
router.post("/:id/favorite-teams", protect, addFavoriteTeam);
router.delete("/:id/favorite-teams/:teamId", protect, removeFavoriteTeam);

module.exports = router;
