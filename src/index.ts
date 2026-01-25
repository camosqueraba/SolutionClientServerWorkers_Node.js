import express from 'express';
import bodyParser from "body-parser";
import http from "http";
import { createServer } from 'node:http';
import cors from 'cors';
import logger from 'morgan';
import { Server, Socket } from "socket.io";
import { SimuladoresRoutes } from './routes/simuladoresRoutes';
import { WorkerService } from "./services/workerService";
import { SimulacionesService } from "./services/simulacionesService";
import { WorkerController } from './controllers/workerController';
import { ColaSimulacionesService } from './services/colaSimulacionesService';
import { SimuladoresController } from './controllers/simuladoresController';
import { Inicializaciones }  from './utils/inicializaciones';
import { body } from 'express-validator';

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());
app.use(logger('dev'));


const port = 3000;
const httpServer = http.createServer(app);
const conexionSocket = new Server(httpServer, { cors: { origin: "*" },
  transports: ["websocket"] });


Inicializaciones.inicializarServicios(conexionSocket);

//const inicializaciones = new Inicializaciones();
//const colaSimulaciones = Inicializaciones.colaSimulacionesService;
//const workerService = Inicializaciones.workerService;
//const simulacionesService = Inicializaciones.simulacionesService;
//const simuladoresRoutes = Inicializaciones.simuladoresRoutes;
//Inicializaciones.conexionSocket = conexionSocket;
/*
const workerController = new WorkerController(
  conexionSocket,
  workerService,
  simulacionesService
);
*/

//const simuladoresController = new SimuladoresController(dispatcherService);

Inicializaciones.workerController.register();



app.get('/', (req, res) => {
  res.send('Web service simuladores is running!');
});

app.use('/api/simuladores', Inicializaciones.simuladoresRoutes.router);

httpServer.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});