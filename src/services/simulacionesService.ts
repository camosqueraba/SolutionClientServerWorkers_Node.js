import { Server } from "socket.io";
import { SimulacionDTO } from "../models/simulacionDTO";
import { WorkerService } from './workerService';
import { Mutex } from "async-mutex";
import { Inicializaciones } from "../utils/inicializaciones";
import { PromesasResolverModel } from "../models/PromesasResolverModel";

export class SimulacionesService {        
   
    private simulacionesPendientes: Map<string, PromesasResolverModel<string>>;
    private colaSimulaciones: Array<SimulacionDTO>;
    private mutex = new Mutex();
    
    constructor(private workerService: WorkerService, private conexionSocket: Server) {
      
        this.simulacionesPendientes = new Map();
        this.colaSimulaciones = [];
    }

    public async atenderSimulacion(simulacion: SimulacionDTO) : Promise<string> {
        
        try {

            const peticionid: string = simulacion.idPeticion;
            let respuesta : string = "ERROR";

            console.log(`SimulacionesService -> AtenderSimulacion - peticionid: ${peticionid} RECIBIDA`);
            
            const promesaEspera = this.maximaEsperaRespuesta(30000);
            const promesaResultadoSimulacion =  new Promise<string>( async (resolve) => {
                this.simulacionesPendientes.set(peticionid, resolve);
            });
            
            const encolada: boolean = await this.encolarSimulacion(simulacion);
            
            if (!encolada) 
                return "ERROR ENCOLANDO";

            console.log(`SimulacionesService -> AtenderSimulacion - peticionid: ${peticionid} ENCOLADA`);

            this.despacharSimulaciones();
        
            await Promise.race([promesaEspera, promesaResultadoSimulacion]).then((value) => {
                respuesta = value;
            });

            console.log(`SimulacionesService -> AtenderSimulacion - peticionid: ${peticionid} FINALIZADA CON RESPUESTA: ${respuesta}`);
            return respuesta;

        } 
        catch (error) 
        {
            return `ERROR EXCEPCION ${error}`;
        }
    }
    
    public async despacharSimulaciones()
    {
        while (this.getTamanioCola() > 0) {
            
            const datosSimulacion : SimulacionDTO | undefined = await this.desencolarSimulacion();
            if (!datosSimulacion) continue;

            const worker = Inicializaciones.workerService.findAvailable(datosSimulacion.idArchivo);
            if (!worker) return "no workers available";
            
            this.workerService.setAvailable(worker.id, false);
            console.log(`SimulacionesService -> AtenderSimulacion - peticionid: ${datosSimulacion.idPeticion} ASIGNADA A WORKER: ${worker.id}`);
           
            this.conexionSocket.to(worker.socketId).emit("job", datosSimulacion);          
            
        }
        
    }   
    
    completeJob(jobId: string, result: any) {
        
        let promesaResultadoSimulacion = this.simulacionesPendientes.get(jobId);
        
        if (!promesaResultadoSimulacion) {
            return;
        }

        promesaResultadoSimulacion(result);
        this.simulacionesPendientes.delete(jobId);
    }    

    async delay(time: number) : Promise<string> {
        return new Promise((resolve, reject) => {
            setTimeout(resolve, time);
        });
    }

    async maximaEsperaRespuesta(time: number) : Promise<string> {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
            
                resolve("EXPIRADO");
           
            }, time);
        });
    }

    async encolarSimulacion(simulacionDTO: SimulacionDTO): Promise<boolean> {

        await this.mutex.runExclusive(async() => {
            this.colaSimulaciones.push(simulacionDTO);
        });

        return true;        
    }

    async desencolarSimulacion(): Promise<SimulacionDTO | undefined> {
        
        let simulacion: SimulacionDTO | undefined;
        
        await this.mutex.runExclusive(async() => {
            simulacion = this.colaSimulaciones.shift();
        });

        return simulacion;
    }

    async peekSimulacion(): Promise<SimulacionDTO | undefined> {
        return this.colaSimulaciones[0];
    }

    getTamanioCola(): number {
        return this.colaSimulaciones.length;
    }
}
