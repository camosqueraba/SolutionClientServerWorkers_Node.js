import { Server } from "socket.io";
import { SimulacionDTO } from "../models/simulacionDTO";
import { WorkerService } from './workerService';
import { Mutex } from "async-mutex";
import { Inicializaciones } from "../utils/inicializaciones";
import { PromesasResolverModel } from "../models/PromesasResolverModel";
import { SimulacionPendienteDTO } from "../models/simulacionPendienteDTO";
import { ColaSimulacionesService } from "./colaSimulacionesService";

export class SimulacionesService {        
   
    private simulacionesPendientes: Map<string, PromesasResolverModel<string>>;
    //private colaSimulaciones: Array<SimulacionPendienteDTO>;
    private mutex = new Mutex();
    
    constructor(private colaSimulacionesService: ColaSimulacionesService, private workerService: WorkerService, private conexionSocket: Server) {
      
        //colaSimulacionesService = Inicializaciones.colaSimulacionesService;
        //workerService = Inicializaciones.workerService;
        
        this.simulacionesPendientes = new Map();
        //this.colaSimulaciones = [];
    }

    public async atenderSimulacion(simulacion: SimulacionDTO) : Promise<string> {
        
        try {

            const peticionid: string = simulacion.idPeticion;
            let respuesta : string = "ERROR";
            console.log(`${new Date().toLocaleTimeString()} SimulacionesService -> AtenderSimulacion - peticionId: ${peticionid} RECIBIDA`);            
            
            const simulacionPendiente: SimulacionPendienteDTO = {
                ...simulacion,
                tiempoMaximoEspera: new Date(Date.now() + parseInt(process.env.TIEMPO_MAXIMO_ESPERA_COLA!)) // 10 segundos de espera máxima                         
            };
            
            const promesaEspera = this.maximaEsperaRespuesta(parseInt(process.env.TIEMPO_MAXIMO_ESPERA_PETICION!));
            const promesaResultadoSimulacion =  new Promise<string>( async (resolve) => {
                this.simulacionesPendientes.set(peticionid, resolve);
            });
            
            const encolada: boolean = await this.colaSimulacionesService.encolarSimulacion(simulacionPendiente);
            
            if (!encolada) 
                return "ERROR ENCOLANDO";

            console.log(`${new Date().toLocaleTimeString()} SimulacionesService -> AtenderSimulacion - peticionId: ${peticionid} ENCOLADA`);

            this.despacharSimulaciones();
        
            await Promise.race([promesaEspera, promesaResultadoSimulacion]).then((value) => {
                respuesta = value;
            });

            console.log(`${new Date().toLocaleTimeString()} SimulacionesService -> AtenderSimulacion - peticionId: ${peticionid} FINALIZADA CON RESPUESTA: ${respuesta}`);
            return respuesta;

        } 
        catch (error) 
        {
            return `ERROR EXCEPCION ${error}`;
        }
    }
    
    public async despacharSimulaciones()
    {
        while (await this.colaSimulacionesService.getTamanioCola() > 0) {
            
            try {
                const datosSimulacion : SimulacionPendienteDTO | undefined = await this.colaSimulacionesService.desencolarSimulacion();
                
                if (!datosSimulacion)
                    break;              
                
                
                if(datosSimulacion.tiempoMaximoEspera < new Date()){
                    console.log(`SimulacionesService -> despacharSimulaciones - peticionid: ${datosSimulacion.idPeticion} EXPIRADA TIEMPO ESPERA EXCEDIDO`);
                    this.completeJob(datosSimulacion.idPeticion, "EXPIRADO");
                    continue;
                }                

                const worker = await this.workerService.findAvailable(datosSimulacion.idArchivo);
            
                if (!worker){
                    await this.colaSimulacionesService.encolarSimulacion(datosSimulacion);
                    //console.log(`SimulacionesService -> despacharSimulaciones - peticionid: ${datosSimulacion.idPeticion} REENCOLADA NINGUN WORKER DISPONIBLE`);
                    continue;
                }                     
                
                this.workerService.setAvailable(worker.id, false);
                console.log(`${new Date().toLocaleTimeString()} SimulacionesService -> despacharSimulaciones - peticionid: ${datosSimulacion.idPeticion} ASIGNADA A WORKER: ${worker.id}`);
            
                await this.enviarTareaAWorker(worker.socketId, datosSimulacion);
                //this.conexionSocket.to(worker.socketId).emit("job", datosSimulacion);   
                      
            }
            catch (error) {
                console.error(`SimulacionesService -> despacharSimulaciones - ERROR: ${error}`);
            }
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

    public async enviarTareaAWorker(workerSocketId: string, tarea: SimulacionPendienteDTO): Promise<boolean> {
        try {            
            this.conexionSocket.to(workerSocketId).emit("job", tarea);
            console.log(`${new Date().toLocaleTimeString()} SimulacionesService -> despacharSimulaciones - peticionid: ${tarea.idPeticion} ENVIADA A WORKER: ${workerSocketId}`);
            return true;
        } catch (error) {
            console.error(`SimulacionesService -> enviarTareaAWorker - ERROR: ${error}`);
            return false;
        }
    }

    /*
    async encolarSimulacion(simulacionPendiente: SimulacionPendienteDTO): Promise<boolean> {

        await this.mutex.runExclusive(async() => {
            this.colaSimulaciones.push(simulacionPendiente);
        });

        return true;        
    }

    async desencolarSimulacion(): Promise<SimulacionPendienteDTO | undefined> {
        
        let simulacionPendiente: SimulacionPendienteDTO | undefined;
        
        await this.mutex.runExclusive(async() => {
            simulacionPendiente = this.colaSimulaciones.shift();
        });

        return simulacionPendiente;
    }

    async peekSimulacion(): Promise<SimulacionPendienteDTO | undefined> {
        return this.colaSimulaciones[0];
    }

    async getTamanioCola(): Promise<number | 0> {
        let size: number = 0;
        await this.mutex.runExclusive(async() => {
            size = this.colaSimulaciones.length;
        });
        return size;
    }
    */
    
}
