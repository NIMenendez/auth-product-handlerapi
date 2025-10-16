import { Model, DataTypes } from "sequelize"
import sequelize from "./index"

export class User extends Model {}

User.init({
  email: {
    type: DataTypes.STRING,
  },
  fullName: {
    type: DataTypes.STRING
  },
  birthDate: {
    type: DataTypes.DATE
  }
}, {
  sequelize,
  modelName: "User"
});
