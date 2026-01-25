import e from 'express';
import type { SimulacionDTO } from '../models/simulacionDTO';
import { Mutex } from 'async-mutex';

export class ColaSimulacionesService {

    private colaSimulaciones: Array<SimulacionDTO>;
    private mutex = new Mutex();

    constructor() {
        this.colaSimulaciones = [];
    }

    async encolarSimulacion(simulacionDTO: SimulacionDTO, promesaResultadoSimulacion: Promise<string>): Promise<boolean> {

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


