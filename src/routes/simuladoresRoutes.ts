import express from "express";
import { body } from "express-validator";
import { validacionData } from "./../middlewares/validacionDatosSimulacion";
import { SimuladoresController }   from "../controllers/simuladoresController";

export class SimuladoresRoutes {

  public router : express.Router;

  constructor(private simuladoresController: SimuladoresController) {      
      
      this.router = express.Router();

      this.router.post("/", [
        body("idPeticion").notEmpty().withMessage("idSimulacion no puede ser vacio"),
        body("idUsuario") .notEmpty().withMessage("idUsuario no puede ser vacio"),
        body("idArchivo") .notEmpty().withMessage("idArchivo no puede ser vacio"),
        body("data")      .notEmpty().withMessage("dataSimulacion no puede ser vacio")
        
      ], validacionData, this.simuladoresController.simular);
  }
}
