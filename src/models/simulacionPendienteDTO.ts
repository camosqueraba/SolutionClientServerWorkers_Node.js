import { SimulacionDTO } from "./simulacionDTO";

export interface SimulacionPendienteDTO extends SimulacionDTO {
    tiempoMaximoEspera: Date;
}