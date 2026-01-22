import { Request, Response } from "express";
import { GestorSimulaciones } from "../services/gestorSimulaciones";
import { gestorSimulaciones } from "../utils/inicializaciones";

export class SimuladoresController {

    
    
  
    public async simular(req: Request, res: Response): Promise<void> {
        try {

            const simulacionDTO = req.body;
            const respuesta = await gestorSimulaciones.gestionarSimulacion(simulacionDTO);
            res.json({ message: respuesta });

        } catch (error) {

            if (error instanceof Error) {
                res.status(500).json({ error: error.message });
            }
        }        
  }
}