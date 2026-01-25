import { SimuladoresController } from "../controllers/simuladoresController";
import { SimulacionesService } from "../services/simulacionesService";
import { ColaSimulacionesService } from "../services/colaSimulacionesService";
import { WorkerService } from "../services/workerService";
import { WorkerController } from "../controllers/workerController";
import { SimuladoresRoutes } from "../routes/simuladoresRoutes";
import { Server, Socket } from "socket.io";
export class Inicializaciones {

    public static colaSimulacionesService : ColaSimulacionesService;
    public static workerService : WorkerService;
    public static simulacionesService : SimulacionesService;
    public static simuladoresController : SimuladoresController;
    public static simuladoresRoutes :SimuladoresRoutes;
    public static workerController : WorkerController;
    public static conexionSocket = null as any;

    constructor(socketServer: Server) {

        Inicializaciones.inicializarServicios(socketServer);
    }

    public static inicializarServicios(socketServer: Server) {

        this.conexionSocket = socketServer;
        this.colaSimulacionesService = new ColaSimulacionesService();
        this.workerService = new WorkerService();
        this.simulacionesService = new SimulacionesService(this.workerService, this.conexionSocket);
        this.simuladoresController = new SimuladoresController();
        this.simuladoresRoutes = new SimuladoresRoutes();
        this.workerController = new WorkerController(this.conexionSocket, this.workerService, this.simulacionesService);
    }

    
    
    /*
        public  colaSimulaciones : ColaSimulaciones ;
        public workerService : WorkerService;
        public gestorSimulaciones : GestorSimulaciones;
        public simuladoresController : SimuladoresController;
        public simuladoresRoutes : SimuladoresRoutes;

    constructor() {
        this.colaSimulaciones = new ColaSimulaciones();
        this.workerService = new WorkerService();
        this.gestorSimulaciones = new GestorSimulaciones(this.colaSimulaciones, this.workerService, null as any);
        this.simuladoresController = new SimuladoresController();
        this.simuladoresRoutes = new SimuladoresRoutes(this.simuladoresController);
    }
    */
}

/*
const colaSimulaciones = new ColaSimulaciones();
const workerService = new WorkerService();
const gestorSimulaciones = new GestorSimulaciones(colaSimulaciones, workerService, null as any);
const simuladoresController = new SimuladoresController();
const simuladoresRoutes = new SimuladoresRoutes(simuladoresController);
*/
//const gestorSimulaciones = new GestorSimulaciones();

//export const workerController = new WorkerController();
//export {ColaSimulaciones, workerService, simuladoresRoutes, simuladoresController, gestorSimulaciones};
 
