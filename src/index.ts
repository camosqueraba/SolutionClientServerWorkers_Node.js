import express from 'express';
import http from "http";
import cors from 'cors';
import logger from 'morgan';
import { Server } from "socket.io";
import { Inicializaciones }  from './utils/inicializaciones';

const app = express();
app.use(express.json());
app.use(cors());

app.use(logger('dev'));


const port = 3000;
const httpServer = http.createServer(app);
const conexionSocket = new Server(httpServer, { cors: { origin: "*" },
  transports: ["websocket" , "polling"] });


Inicializaciones.inicializarServicios(conexionSocket);

Inicializaciones.workerController.register();

app.get('/', (req, res) => {
  res.send('Web service simuladores is running!');
});

app.use('/api/simuladores', Inicializaciones.simuladoresRoutes.router);

httpServer.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});