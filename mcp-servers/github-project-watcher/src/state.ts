import * as fs from 'fs';
import * as path from 'path';
import { PersistedState, ProjectEvent, BoardState, VelocityData } from './types';

const DEFAULT_STATE: PersistedState = {
  boardState: null,
  events: [],
  velocity: [],
  lastEventId: 0,
};

export class StateManager {
  private state: PersistedState;
  private filePath: string;

  constructor(stateFilePath: string) {
    this.filePath = stateFilePath;
    this.state = this.load();
  }

  private load(): PersistedState {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf-8');
        return JSON.parse(data) as PersistedState;
      }
    } catch (error) {
      console.error('Error loading state, using default:', error);
    }
    return { ...DEFAULT_STATE };
  }

  save(): void {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2));
    } catch (error) {
      console.error('Error saving state:', error);
      throw error;
    }
  }

  getBoardState(): BoardState | null {
    return this.state.boardState;
  }

  setBoardState(boardState: BoardState): void {
    this.state.boardState = boardState;
    this.save();
  }

  getEvents(includeProcessed = false): ProjectEvent[] {
    if (includeProcessed) {
      return this.state.events;
    }
    return this.state.events.filter(e => !e.processed);
  }

  addEvent(event: Omit<ProjectEvent, 'id' | 'processed'>): ProjectEvent {
    this.state.lastEventId++;
    const newEvent: ProjectEvent = {
      ...event,
      id: `evt_${this.state.lastEventId}`,
      processed: false,
    };
    this.state.events.push(newEvent);

    // Keep only last 100 events
    if (this.state.events.length > 100) {
      this.state.events = this.state.events.slice(-100);
    }

    this.save();
    return newEvent;
  }

  markEventProcessed(eventId: string): boolean {
    const event = this.state.events.find(e => e.id === eventId);
    if (event) {
      event.processed = true;
      this.save();
      return true;
    }
    return false;
  }

  markAllEventsProcessed(): number {
    let count = 0;
    this.state.events.forEach(e => {
      if (!e.processed) {
        e.processed = true;
        count++;
      }
    });
    this.save();
    return count;
  }

  getVelocityData(): VelocityData[] {
    return this.state.velocity;
  }

  addVelocityData(data: VelocityData): void {
    // Replace if same sprint exists, otherwise add
    const existingIndex = this.state.velocity.findIndex(
      v => v.sprintNumber === data.sprintNumber
    );
    if (existingIndex >= 0) {
      this.state.velocity[existingIndex] = data;
    } else {
      this.state.velocity.push(data);
    }

    // Keep only last 10 sprints
    this.state.velocity = this.state.velocity
      .sort((a, b) => b.sprintNumber - a.sprintNumber)
      .slice(0, 10);

    this.save();
  }

  getAverageVelocity(): number {
    if (this.state.velocity.length === 0) return 0;
    const total = this.state.velocity.reduce(
      (sum, v) => sum + v.pointsCompleted,
      0
    );
    return Math.round((total / this.state.velocity.length) * 10) / 10;
  }

  clearEvents(): void {
    this.state.events = [];
    this.save();
  }
}
