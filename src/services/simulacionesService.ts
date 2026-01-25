import { Server, Socket } from "socket.io";
import { SimulacionDTO } from "../models/simulacionDTO";
import { ColaSimulacionesService } from './colaSimulacionesService';
import { WorkerService } from './workerService';
import { Mutex } from "async-mutex";
import { Inicializaciones } from "../utils/inicializaciones";

export class SimulacionesService {
        
    //private simulacionesPendientes: Map<string, {resolve: (value: any) => void, reject: (reason?: any) => void}>;
    private simulacionesPendientes: Map<string, Promise<string>>;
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
            const promesaResultadoSimulacion =  new Promise<string>( async (resolve, reject) => {});
            
            const encolada: boolean = await this.encolarSimulacion(simulacion, promesaResultadoSimulacion);
            
            if (!encolada) 
                return "ERROR ENCOLANDO";

            console.log(`SimulacionesService -> AtenderSimulacion - peticionid: ${peticionid} ENCOLADA`);

            this.despacharSimulaciones();

            
            
        
            await Promise.race([promesaEspera, promesaResultadoSimulacion]).then((value) => {
                respuesta = value;
            });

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

            //await this.cola.desencolarSimulacion();
            this.workerService.setAvailable(worker.id, false);

            this.conexionSocket.to(worker.socketId).emit("job", {
                idPeticion: datosSimulacion.idPeticion,
                data: datosSimulacion.data
            });
            
            //await this.tryDispatch();
        }
        
    }

   /*
    async tryDispatch(): Promise<void> {
        const job = await this.cola.peekSimulacion();
        if (!job) return;

        const worker = this.workerService.findAvailable(job.idArchivo);
        if (!worker) return;

        await this.cola.desencolarSimulacion();

        this.simulacionesPendientes.set(job.idPeticion, {
        resolve: (result: any) => {
            // Handle job completion
        },
        reject: (reason?: any) => {
            // Handle job rejection
        }
    });

    this.workerService.setAvailable(worker.id, false);

    this.io.to(worker.socketId).emit("job", {
      jobId: job.idPeticion,
      payload: job.data
    });
    }
    */
    
    completeJob(jobId: string, result: any) {
        let job = this.simulacionesPendientes.get(jobId);
        if (job) {
            job = Promise.resolve(result);            
            this.simulacionesPendientes.delete(jobId);
        }
    }

    /*
    async gestionarSimulacion(datosSimulacion: SimulacionDTO): Promise<string> {
      
        
        let respuesta : string = "ERROR";
        console.log("PeticionService -> AtenderPeticion: RECIBIDA:");
        
        const promesaEspera = this.maximaEsperaRespuesta(2500);
        const resultadoSimulacion =  new Promise<string>( async (resolve, reject) => {
            const respuestaSimulacion = await this.gestionarSimulacionV2(datosSimulacion);
            resolve(respuestaSimulacion);
        });

        
        await Promise.race([promesaEspera, resultadoSimulacion]).then((value) => {
            respuesta = value;
        });
        

        return respuesta;
    }
    */

    /*
    async gestionarSimulacionV2(datosSimulacion: SimulacionDTO): Promise<string> {

        const workerDisponible  = this.workerService.findAvailable(datosSimulacion.idArchivo);

        if (!workerDisponible) {
            //await this.cola.encolarSimulacion(datosSimulacion);
            return "NO BOT";
        }

        this.workerService.setAvailable(workerDisponible.id, false);

        this.io.to(workerDisponible.socketId).emit("job", {
            idPeticion: datosSimulacion.idPeticion,
            data: datosSimulacion.data
        });

        return `OK RAPIDO ${datosSimulacion.idPeticion}`;
    }
    */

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

    async encolarSimulacion(simulacionDTO: SimulacionDTO, promesaResultadoSimulacion: Promise<string>): Promise<boolean> {

        await this.mutex.runExclusive(async() => {
            this.simulacionesPendientes.set(simulacionDTO.idPeticion, promesaResultadoSimulacion);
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
