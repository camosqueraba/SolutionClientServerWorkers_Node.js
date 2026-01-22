import type { Worker } from "../models/worker";

export class WorkerService {
  private workers = new Map<string, Worker>();

  register(worker: Worker) {
    this.workers.set(worker.id, worker);
  }

  setAvailable(workerId: string, available: boolean) {
    const w = this.workers.get(workerId);
    if (w) w.available = available;
  }

  findAvailable(type: string): Worker | undefined {
    return [...this.workers.values()]
      .find(w => w.available && w.supportedTypes.includes(type));
  }

  getBySocket(socketId: string) {
    return [...this.workers.values()]
      .find(w => w.socketId === socketId);
  }
}