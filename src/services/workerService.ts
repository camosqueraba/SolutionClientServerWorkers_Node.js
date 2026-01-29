import type { Worker } from "../models/worker";
import { Mutex } from "async-mutex";
export class WorkerService {
  private workers = new Map<string, Worker>();
  private mutex = new Mutex();

  async register(worker: Worker) : Promise<void> {
    await this.mutex.runExclusive(async() => {
      this.workers.set(worker.id, worker);
    });
  }

  async setAvailable(workerId: string, available: boolean) : Promise<void> {
    await this.mutex.runExclusive(async() => {
      const w = this.workers.get(workerId);
      if (w) w.available = available;
    });
  }

  async findAvailable(type: string): Promise<Worker | undefined> {
    
    let availableWorkers : Worker | undefined = undefined;

    await this.mutex.runExclusive(async() => {
      /*
      availableWorkers = [...this.workers.values()]
      .find(w => w.available && w.supportedTypes.includes(type));
      */
      const workersMap = this.workers;

      const workersIterator = workersMap.values();

      const workersArray = [...workersIterator];

      /*
      const evaluacion = workersArray.map(w => ({
        id: w.id,
        available: w.available,
        soportaTipo: w.supportedTypes.includes(type)
      }));
      */

      const availableWorker = workersArray.find(w => {
        const estaDisponible = w.available;
        const soportaTipo = w.supportedTypes.includes(type);

        // útil para breakpoint
        // debugger;

        return estaDisponible && soportaTipo;
      });

      availableWorkers = availableWorker;
    });
    
    return availableWorkers;    
  }

  async getBySocket(socketId: string) : Promise<Worker | undefined> {
    let workerFound : Worker | undefined = undefined;

    this.mutex.runExclusive(() => {
      workerFound = [...this.workers.values()]
      .find(w => w.socketId === socketId);
    });

    return workerFound;
  }
}