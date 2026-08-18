const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    league: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    founded: {
      type: Number,
    },
    stadium: {
      type: String,
    },
    logo: {
      type: String, // URL del escudo (puede venir de una API externa o texto libre)
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Team", teamSchema);
