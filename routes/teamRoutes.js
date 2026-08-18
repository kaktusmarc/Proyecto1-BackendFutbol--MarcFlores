const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middlewares/auth");
const {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
} = require("../controllers/teamController");

router.get("/", getTeams); // público: cualquiera puede ver los equipos
router.get("/:id", getTeamById);
router.post("/", protect, isAdmin, createTeam);
router.put("/:id", protect, isAdmin, updateTeam);
router.delete("/:id", protect, isAdmin, deleteTeam);

module.exports = router;
