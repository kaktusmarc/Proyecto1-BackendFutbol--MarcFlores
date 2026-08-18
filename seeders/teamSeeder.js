require("dotenv").config();
const mongoose = require("mongoose");
const Team = require("../models/Team");

const teams = [
  { name: "Real Madrid CF", league: "LaLiga", country: "España", founded: 1902, stadium: "Santiago Bernabéu" },
  { name: "FC Barcelona", league: "LaLiga", country: "España", founded: 1899, stadium: "Spotify Camp Nou" },
  { name: "Atlético de Madrid", league: "LaLiga", country: "España", founded: 1903, stadium: "Cívitas Metropolitano" },
  { name: "Manchester City FC", league: "Premier League", country: "Inglaterra", founded: 1880, stadium: "Etihad Stadium" },
  { name: "Liverpool FC", league: "Premier League", country: "Inglaterra", founded: 1892, stadium: "Anfield" },
  { name: "FC Bayern München", league: "Bundesliga", country: "Alemania", founded: 1900, stadium: "Allianz Arena" },
  { name: "Juventus FC", league: "Serie A", country: "Italia", founded: 1897, stadium: "Allianz Stadium" },
  { name: "Paris Saint-Germain", league: "Ligue 1", country: "Francia", founded: 1970, stadium: "Parc des Princes" },
  { name: "Boca Juniors", league: "Liga Profesional", country: "Argentina", founded: 1905, stadium: "La Bombonera" },
  { name: "River Plate", league: "Liga Profesional", country: "Argentina", founded: 1901, stadium: "Monumental" },
];

const seedTeams = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Conectado a MongoDB Atlas para el seeding");

    await Team.deleteMany(); // limpia la colección antes de sembrar
    await Team.insertMany(teams);

    console.log(`🌱 ${teams.length} equipos insertados correctamente`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error en el seeding:", error.message);
    process.exit(1);
  }
};

seedTeams();
