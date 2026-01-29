import { SimuladoresController } from "../controllers/simuladoresController";
import { SimulacionesService } from "../services/simulacionesService";
import { WorkerService } from "../services/workerService";
import { WorkerController } from "../controllers/workerController";
import { SimuladoresRoutes } from "../routes/simuladoresRoutes";
import { Server, Socket } from "socket.io";
import { ColaSimulacionesService } from "../services/colaSimulacionesService";
export class Inicializaciones {
   
    public static workerService : WorkerService;
    public static simulacionesService : SimulacionesService;
    public static simuladoresController : SimuladoresController;
    public static simuladoresRoutes :SimuladoresRoutes;
    public static workerController : WorkerController;
    public static conexionSocket = null as any;
    public static colaSimulacionesService : ColaSimulacionesService;

    constructor(socketServer: Server) {

        Inicializaciones.inicializarServicios(socketServer);
    }

    public static inicializarServicios(socketServer: Server) {

        this.conexionSocket = socketServer;
        this.workerService = new WorkerService();
        this.colaSimulacionesService = new ColaSimulacionesService();
        this.simulacionesService = new SimulacionesService(this.colaSimulacionesService, this.workerService, this.conexionSocket);
        this.workerController = new WorkerController(this.conexionSocket, this.workerService, this.simulacionesService);
        this.simuladoresController = new SimuladoresController();        
        this.simuladoresRoutes = new SimuladoresRoutes(this.simuladoresController);       
        
    }   
}
