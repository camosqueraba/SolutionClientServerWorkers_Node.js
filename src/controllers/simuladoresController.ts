import { Request, Response } from "express";
import { SimulacionesService } from "../services/simulacionesService";
import { Inicializaciones } from "../utils/inicializaciones";

export class SimuladoresController {   
    
    //private static simulacionesService: SimulacionesService;

    constructor() {
        //SimuladoresController.simulacionesService = Inicializaciones.simulacionesService;
    }
  
    public async simular(req: Request, res: Response): Promise<void> {
        try {

            const simulacionDTO = req.body;            
            const respuesta = await Inicializaciones.simulacionesService.atenderSimulacion(simulacionDTO);
            res.json({ message: respuesta });

        } catch (error) {
            
            if (error instanceof Error) {
                res.status(500).json({ "errorLocation": "simuladoresController -> simular",
                     "error" : `${error.message}`});
            }
        }        
  }
}