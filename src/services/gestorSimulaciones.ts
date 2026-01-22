import { Server, Socket } from "socket.io";
import { SimulacionDTO } from "../models/simulacionDTO";
import { ColaSimulaciones } from '../services/colaSimulaciones';
import { WorkerService } from './workerService';

import { Mutex } from 'async-mutex';

export class GestorSimulaciones {
        
    private pendingResponses: Map<string, {resolve: (value: any) => void, reject: (reason?: any) => void}>;
    
    constructor(private cola:  ColaSimulaciones, private workerService: WorkerService, private io: Server) {
      
        this.pendingResponses = new Map();
    }

    public async despacharSimulaciones(){
        const datosSimulacion : SimulacionDTO | undefined = await this.cola.desencolarSimulacion();
        if (!datosSimulacion) return "undefined";

        const worker = this.workerService.findAvailable(datosSimulacion.idArchivo);
        if (!worker) return "no workers available";

        await this.cola.desencolarSimulacion();
        this.workerService.setAvailable(worker.id, false);

        this.io.to(worker.socketId).emit("job", {
            idPeticion: datosSimulacion.idPeticion,
            data: datosSimulacion.data
        });
    }

    completeJob(jobId: string, result: any) {
        const job = this.pendingResponses.get(jobId);
        if (job) {
            job.resolve(result);
            this.pendingResponses.delete(jobId);
        }
    }

    async gestionarSimulacion(datosSimulacion: SimulacionDTO): Promise<string> {

        
        //this.encolarSimulacion(datosSimulacion);
        // Implementación de la gestión de simulaciones
        return "Simulación gestionada correctamente";
    }
}
