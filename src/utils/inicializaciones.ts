import { SimuladoresController } from "../controllers/simuladoresController";
import { GestorSimulaciones } from "../services/gestorSimulaciones";
import { ColaSimulaciones } from "../services/colaSimulaciones";
import { WorkerService } from "../services/workerService";
import { WorkerController } from "../controllers/workerController";
import { SimuladoresRoutes } from "../routes/simuladoresRoutes";

const colaSimulaciones = new ColaSimulaciones();
const workerService = new WorkerService();
const gestorSimulaciones = new GestorSimulaciones(colaSimulaciones, workerService, null as any);
const simuladoresController = new SimuladoresController();
const simuladoresRoutes = new SimuladoresRoutes(simuladoresController);

//const gestorSimulaciones = new GestorSimulaciones();

//export const workerController = new WorkerController();
export {colaSimulaciones, workerService, simuladoresRoutes, simuladoresController, gestorSimulaciones};
 
