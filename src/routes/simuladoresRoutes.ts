import express from "express";
import { body, validationResult } from "express-validator";
import { validacionData } from "./../middlewares/validacionDatosSimulacion";
import { SimuladoresController }   from "../controllers/simuladoresController";
import { Inicializaciones } from "../utils/inicializaciones";


export class SimuladoresRoutes {

  public router : express.Router;
  private simuladoresController: SimuladoresController;

  constructor() {
      this.simuladoresController = Inicializaciones.simuladoresController;
      
      this.router = express.Router();

      this.router.post("/", [
        body("idPeticion")  .notEmpty().withMessage("idSimulacion no puede ser vacio"),
        body("idUsuario")       .notEmpty().withMessage("idUsuario no puede ser vacio"),
        body("idArchivo")     .notEmpty().withMessage("idArchivo no puede ser vacio"),
        body("data").notEmpty().withMessage("dataSimulacion no puede ser vacio")
        
      ], validacionData, this.simuladoresController.simular);
  }
}
