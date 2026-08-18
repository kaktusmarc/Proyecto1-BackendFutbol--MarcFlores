const User = require("../models/User");
const Team = require("../models/Team");
const cloudinary = require("../config/cloudinary");

// @route GET /api/users  (solo admin)
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").populate("favoriteTeams");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener usuarios", error: error.message });
  }
};

// @route GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("favoriteTeams");

    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener usuario", error: error.message });
  }
};

// @route PUT /api/users/:id  (el propio usuario o un admin)
const updateUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const isSelf = req.user._id.toString() === targetId;
    const isAdmin = req.user.role === "admin";

    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: "No tienes permiso para editar este usuario" });
    }

    const { name, email } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;

    // Si se sube una nueva imagen, sustituimos la anterior en Cloudinary
    if (req.file) {
      const user = await User.findById(targetId);
      if (user?.image?.publicId) {
        await cloudinary.uploader.destroy(user.image.publicId);
      }
      updateData.image = { url: req.file.path, publicId: req.file.filename };
    }

    const updatedUser = await User.findByIdAndUpdate(targetId, updateData, {
      new: true,
    }).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json({ message: "Usuario actualizado", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar usuario", error: error.message });
  }
};

// @route PATCH /api/users/:id/role  (solo admin)
// Un usuario "user" no puede cambiar su propio rol ni el de otro.
const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Rol inválido" });
    }

    // req.user.role ya se valida como "admin" en la ruta con el middleware isAdmin,
    // así que si llega aquí, quien hace la petición ya es admin.
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json({ message: `Rol actualizado a "${role}"`, user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Error al cambiar el rol", error: error.message });
  }
};

// @route DELETE /api/users/:id  (el propio usuario o un admin)
const deleteUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const isSelf = req.user._id.toString() === targetId;
    const isAdmin = req.user.role === "admin";

    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: "No puedes borrar la cuenta de otro usuario" });
    }

    const user = await User.findById(targetId);
    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    // Borrar la imagen de Cloudinary si existe
    if (user.image?.publicId) {
      await cloudinary.uploader.destroy(user.image.publicId);
    }

    await User.findByIdAndDelete(targetId);

    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar usuario", error: error.message });
  }
};

// @route POST /api/users/:id/favorite-teams  (añadir equipo favorito, sin duplicados)
const addFavoriteTeam = async (req, res) => {
  try {
    const { teamId } = req.body;
    const targetId = req.params.id;

    if (req.user._id.toString() !== targetId) {
      return res.status(403).json({ message: "Solo puedes editar tus propios favoritos" });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ message: "Equipo no encontrado" });

    // $addToSet evita duplicados y no sobrescribe el array existente
    const updatedUser = await User.findByIdAndUpdate(
      targetId,
      { $addToSet: { favoriteTeams: teamId } },
      { new: true }
    )
      .select("-password")
      .populate("favoriteTeams");

    res.json({ message: "Equipo añadido a favoritos", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Error al añadir equipo favorito", error: error.message });
  }
};

// @route DELETE /api/users/:id/favorite-teams/:teamId
const removeFavoriteTeam = async (req, res) => {
  try {
    const { id: targetId, teamId } = req.params;

    if (req.user._id.toString() !== targetId) {
      return res.status(403).json({ message: "Solo puedes editar tus propios favoritos" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      targetId,
      { $pull: { favoriteTeams: teamId } },
      { new: true }
    )
      .select("-password")
      .populate("favoriteTeams");

    res.json({ message: "Equipo eliminado de favoritos", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar equipo favorito", error: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  changeUserRole,
  deleteUser,
  addFavoriteTeam,
  removeFavoriteTeam,
};
