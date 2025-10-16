import sequelize from "./db/index"
import express, { Request, Response, NextFunction } from "express"
import { User, Product, Auth } from "./db/models"

// Extender el tipo Request para incluir _user
declare global {
  namespace Express {
    interface Request {
      _user?: any
    }
  }
}
import * as crypto from "crypto"
import * as jwt from "jsonwebtoken"


const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = process.env.SECRET_KEY;

(async () => {

  // await sequelize.sync({alter: true})

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
})();

app.use(express.json())

function hashPassword (password: string) {
  return crypto.createHash("sha256").update(password).digest("hex")
}


//Registro de usuario (sign up)
app.post("/auth", async (req, res) => {

  const { email, password, fullName, birthDate} = req.body
  
  const [user, created] = await User.findOrCreate ({
    where: { email: email},
    defaults: {
      email: email,
      fullName: fullName,
      birthDate: birthDate
    }
  })

    const [authUser, authCreated] = await Auth.findOrCreate ({
    where: { email: email},
    defaults: {
      email: email,
      password: hashPassword(password),
      userId: user.get("id")
    }
  })
  
  res.json({user, created, authUser, authCreated});

})

//Login de usuario (sign in)
app.post("/auth/token", async (req, res) => {

  const { email, password } = req.body
  
  const authUser = await Auth.findOne ({
    where: { 
      email: email, 
      password: hashPassword(password)}
    })
    
    if (!authUser) {
      res.status(401).json({ error: "Email o contraseña inválidos" })
    } else {
      const token = jwt.sign({ id: authUser.get("id") }, SECRET_KEY as string)
      res.json({
        token
      })
    }
});


//Middleware de verificacion de token
function verifyToken(req: Request, res: Response, next: NextFunction) {
  
  const token = req.headers.authorization?.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  try {
    const decodedData = jwt.verify(token, SECRET_KEY as string);
    req._user = decodedData;
    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
}

//Obtener datos del usuario autenticado
app.get("/me", verifyToken, async (req, res) => {

  const user = await User.findByPk(req._user.id);
  if (!user) {
    return res.status(404).json({ error: "Usuario no encontrado" });
    }
  res.json({ user });
})

//Crear productos vinculados al usuario autenticado
app.post("/products", verifyToken, async (req, res)=> {

  const {name, price} = req.body
  
  const user = await User.findByPk(req._user.id)
  
  const userId = user?.get("id")

    if(!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
  
  const products = await Product.create({
    name,
    price,
    UserId: userId
  })

  res.send("Productos creados correctamente")
})

app.get("/me/products", verifyToken, async (req, res) => {

  const user = await User.findByPk(req._user.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
  const userProducts = await Product.findAll({
    where: {
      UserId: user.get('id')
    },
    include: [User]
  });
  res.json(userProducts)

})
