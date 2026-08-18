const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Conectado");
  } catch (error) {
    console.error("Error de conexion a MongoDB", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
