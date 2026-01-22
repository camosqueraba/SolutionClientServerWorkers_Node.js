import express from 'express';
import { Server, Socket } from "socket.io";
import { SimuladoresRoutes } from './routes/simuladoresRoutes';
import { WorkerService } from "./services/workerService";
import { GestorSimulaciones } from "./services/gestorSimulaciones";
import { WorkerController } from './controllers/workerController';
import { ColaSimulaciones } from './services/colaSimulaciones';
import { SimuladoresController } from './controllers/simuladoresController';
import { simuladoresRoutes }  from './utils/inicializaciones';

const app = express();
const port = 3000;
const httpServer = app.listen(0);
const io = new Server(httpServer, { cors: { origin: "*" } });

const colaSimulaciones = new ColaSimulaciones();
const workerService = new WorkerService();
const dispatcherService = new GestorSimulaciones(colaSimulaciones,workerService, io);

const workerController = new WorkerController(
  io,
  workerService,
  dispatcherService
);

//const simuladoresController = new SimuladoresController(dispatcherService);

workerController.register();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Web service simuladores is running!');
});

app.use('/api/simuladores', simuladoresRoutes.router);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});