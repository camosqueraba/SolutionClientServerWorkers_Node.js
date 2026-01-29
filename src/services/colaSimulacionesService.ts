import { SimulacionDTO } from "../models/simulacionDTO.js";
import { Mutex } from "async-mutex";
import { SimulacionPendienteDTO } from "../models/simulacionPendienteDTO.js";

export class ColaSimulacionesService {       
    
    private colaSimulaciones: Array<SimulacionPendienteDTO>;
    private mutex = new Mutex();

    constructor() {      
        this.colaSimulaciones = [];
    }

    async encolarSimulacion(simulacionDTO: SimulacionPendienteDTO): Promise<boolean> {

        await this.mutex.runExclusive(async() => {
            this.colaSimulaciones.push(simulacionDTO);
        });

        return true;        
    }

    async desencolarSimulacion(): Promise<SimulacionPendienteDTO | undefined> {
        
        let simulacion: SimulacionPendienteDTO | undefined;
        
        await this.mutex.runExclusive(async() => {
            simulacion = this.colaSimulaciones.shift();
        });

        return simulacion;
    }

    async peekSimulacion(): Promise<SimulacionDTO | undefined> {
        let simulacion: SimulacionDTO | undefined;

        await this.mutex.runExclusive(async() => {
            simulacion = this.colaSimulaciones[0];
        });

        return simulacion;
    }

    async getTamanioCola(): Promise<number> {
        let tamanio: number = 0;

        await this.mutex.runExclusive(() => {
            tamanio = this.colaSimulaciones.length;
        });

        return tamanio;
    }
}