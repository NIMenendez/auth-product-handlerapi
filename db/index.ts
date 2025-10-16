import { Sequelize } from "sequelize";
import * as dotenv from "dotenv";

// Carga las variables de entorno desde .env
dotenv.config();

// Verifica que la variable de entorno exista
if (!process.env.DATABASE_URL) {
  throw new Error("La variable de entorno DATABASE_URL no está definida");
}

const sequelize = new Sequelize(process.env.DATABASE_URL);

export default sequelize;
