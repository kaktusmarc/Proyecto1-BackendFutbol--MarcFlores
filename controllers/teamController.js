const Team = require("../models/Team");

// @route POST /api/teams  (solo admin)
const createTeam = async (req, res) => {
  try {
    const { name, league, country, founded, stadium, logo } = req.body;

    if (!name || !league || !country) {
      return res.status(400).json({ message: "Faltan campos obligatorios (name, league, country)" });
    }

    const existing = await Team.findOne({ name });
    if (existing) {
      return res.status(409).json({ message: "Ese equipo ya existe" });
    }

    const team = await Team.create({ name, league, country, founded, stadium, logo });
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: "Error al crear equipo", error: error.message });
  }
};

// @route GET /api/teams
const getTeams = async (req, res) => {
  try {
    const teams = await Team.find().sort({ name: 1 });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener equipos", error: error.message });
  }
};

// @route GET /api/teams/:id
const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "Equipo no encontrado" });
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener equipo", error: error.message });
  }
};

// @route PUT /api/teams/:id  (solo admin)
const updateTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!team) return res.status(404).json({ message: "Equipo no encontrado" });
    res.json({ message: "Equipo actualizado", team });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar equipo", error: error.message });
  }
};

// @route DELETE /api/teams/:id  (solo admin)
const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) return res.status(404).json({ message: "Equipo no encontrado" });
    res.json({ message: "Equipo eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar equipo", error: error.message });
  }
};

module.exports = { createTeam, getTeams, getTeamById, updateTeam, deleteTeam };
