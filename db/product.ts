import { Model, DataTypes } from "sequelize"
import sequelize from "./index"

export class Product extends Model {}

Product.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {type: DataTypes.STRING},
  price: {type: DataTypes.FLOAT}
}, {
  sequelize,
  modelName: "Product"
});
