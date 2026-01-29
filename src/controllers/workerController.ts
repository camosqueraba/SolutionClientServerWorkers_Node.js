import { Server, Socket } from "socket.io";
import { WorkerService } from "../services/workerService";
import { SimulacionesService } from "../services/simulacionesService";
import { Inicializaciones } from "../utils/inicializaciones";

/**
 * Controller responsable de manejar
 * la comunicación Socket con los workers (Actor3)
 */
export class WorkerController {

  constructor(
    private readonly conexionSocket: Server,
    private readonly workerService: WorkerService,
    private readonly dispatcher: SimulacionesService
  ) {}

  public register(): void {
    this.conexionSocket.on("connection", (socket: Socket) => {
      console.log(`Worker conectado: ${socket.id}`);

      /**
       * Registro inicial del worker
       */
      socket.on("register", (data: {
        workerId: string;
        supportedTypes: string[];
      }) => {

        this.workerService.register({
          id: data.workerId,
          socketId: socket.id,
          supportedTypes: data.supportedTypes,
          available: true
        });

        console.log(`Worker registrado: ${data.workerId} con tipos: ${data.supportedTypes.join(", ")}`);
        this.dispatcher.despacharSimulaciones();
      });

      /**
       * Resultado de un job procesado
       */
      socket.on("jobResult", (data: {
        workerId: string;
        peticionId: string;
        result: any;
      }) => {
        console.log(`${new Date().toLocaleTimeString()} WorkerController -> jobResult - peticionId ${data.peticionId} RESPUESTA: ${data.result}`);
        this.workerService.setAvailable(data.workerId, true);
        this.dispatcher.completeJob(data.peticionId, data.result);
        //this.dispatcher.despacharSimulaciones();
      });

      /**
       * Desconexión
       */
      socket.on("disconnect", async() => {
        const worker = await Inicializaciones.workerService.getBySocket(socket.id);

        if (worker) {
          console.warn(`Worker desconectado: ${worker.id}`);
          this.workerService.setAvailable(worker.id, false);
        }
      });

      socket.on("mensage", (data: any) => {
        console.log(`Mensaje del worker ${socket.id}: ${data}`);
      });
    });
  }

  
}