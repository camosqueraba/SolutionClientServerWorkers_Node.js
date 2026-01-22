import { Server, Socket } from "socket.io";
import { WorkerService } from "../services/workerService";
import { GestorSimulaciones } from "../services/gestorSimulaciones";

/**
 * Controller responsable de manejar
 * la comunicación Socket con los workers (Actor3)
 */
export class WorkerController {

  constructor(
    private readonly io: Server,
    private readonly workerService: WorkerService,
    private readonly dispatcher: GestorSimulaciones
  ) {}

  public register(): void {
    this.io.on("connection", (socket: Socket) => {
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

        console.log(`Worker registrado: ${data.workerId}`);
        this.dispatcher.despacharSimulaciones();
      });

      /**
       * Resultado de un job procesado
       */
      socket.on("jobResult", (data: {
        workerId: string;
        jobId: string;
        result: any;
      }) => {

        this.workerService.setAvailable(data.workerId, true);
        this.dispatcher.completeJob(data.jobId, data.result);
        this.dispatcher.despacharSimulaciones();
      });

      /**
       * Desconexión
       */
      socket.on("disconnect", () => {
        const worker = this.workerService.getBySocket(socket.id);

        if (worker) {
          console.warn(`Worker desconectado: ${worker.id}`);
          this.workerService.setAvailable(worker.id, false);
        }
      });
    });
  }
}