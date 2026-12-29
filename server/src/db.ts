import { Sequelize, DataTypes, Model } from 'sequelize';

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite',
  logging: false
});

export class User extends Model {
  declare user_id: string;
  declare username: string;
  declare password: string;
}

User.init({
  user_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'users',
  timestamps: false
});

export class Picture extends Model {
  declare picture_id: string;
  declare name: string;
  declare picture_data: string[][];
  declare user_id: string;
  declare author: User;
  declare created_at: Date;
  declare updated_at: Date;
}

Picture.init({
  picture_id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  picture_data: {
    type: DataTypes.JSON,
    allowNull: false
  }
}, {
  sequelize,
  tableName: 'pictures',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

User.hasMany(Picture, { foreignKey: { name: 'user_id', allowNull: false } });
Picture.belongsTo(User, { as: 'author', foreignKey: { name: 'user_id', allowNull: false } });
