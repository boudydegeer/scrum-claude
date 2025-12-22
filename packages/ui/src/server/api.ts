import { Router, Request, Response, NextFunction } from 'express';
import type { Backend, CreateIssueData, ProjectIssue, Sprint } from './backend.js';

/**
 * Async handler wrapper to catch errors
 */
function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Create the API router with all endpoints
 */
export function createApiRouter(backend: Backend): Router {
  const router = Router();

  // =========================================================================
  // Board Endpoints
  // =========================================================================

  router.get('/board', asyncHandler(async (req: Request, res: Response) => {
    const boardState = await backend.getBoardState();
    res.json(boardState);
  }));

  router.post('/board/sync', asyncHandler(async (req: Request, res: Response) => {
    const result = await backend.syncBoard();
    res.json(result);
  }));

  // =========================================================================
  // Issue Endpoints
  // =========================================================================

  router.get('/issues', asyncHandler(async (req: Request, res: Response) => {
    const boardState = await backend.getBoardState();
    res.json(boardState.issues);
  }));

  router.get('/issues/:number', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const issue = await backend.getIssueWithDescription(issueNumber);

    if (!issue) {
      res.status(404).json({ error: `Issue #${issueNumber} not found` });
      return;
    }

    res.json(issue);
  }));

  router.post('/issues', asyncHandler(async (req: Request, res: Response) => {
    const data: CreateIssueData = req.body;

    if (!data.title || typeof data.title !== 'string') {
      res.status(400).json({ error: 'Title is required' });
      return;
    }

    const issue = await backend.createIssue(data);
    res.status(201).json(issue);
  }));

  router.patch('/issues/:number', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const data: Partial<ProjectIssue> = req.body;

    try {
      const issue = await backend.updateIssue(issueNumber, data);
      res.json(issue);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  router.delete('/issues/:number', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    try {
      await backend.deleteIssue(issueNumber);
      res.status(204).send();
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  router.post('/issues/:number/move', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const { status } = req.body;

    if (!status || typeof status !== 'string') {
      res.status(400).json({ error: 'Status is required' });
      return;
    }

    const result = await backend.moveIssue(issueNumber, status);

    if (!result.valid) {
      res.status(400).json({
        error: result.error,
        allowedTransitions: result.allowedTransitions
      });
      return;
    }

    res.json({ success: true });
  }));

  router.post('/issues/:number/assign-sprint', asyncHandler(async (req: Request, res: Response) => {
    const issueNumber = parseInt(req.params.number, 10);

    if (isNaN(issueNumber)) {
      res.status(400).json({ error: 'Invalid issue number' });
      return;
    }

    const { sprint } = req.body;
    const sprintNumber = sprint === null ? null : parseInt(sprint, 10);

    if (sprint !== null && isNaN(sprintNumber as number)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    try {
      await backend.assignToSprint(issueNumber, sprintNumber);
      res.json({ success: true });
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  // =========================================================================
  // Backlog Endpoints
  // =========================================================================

  router.get('/backlog', asyncHandler(async (req: Request, res: Response) => {
    const issues = await backend.getBacklog();
    res.json(issues);
  }));

  // =========================================================================
  // Sprint Endpoints
  // =========================================================================

  router.get('/sprints', asyncHandler(async (req: Request, res: Response) => {
    const sprints = await backend.getSprints();
    res.json(sprints);
  }));

  router.get('/sprints/:number', asyncHandler(async (req: Request, res: Response) => {
    const sprintNumber = parseInt(req.params.number, 10);

    if (isNaN(sprintNumber)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    const sprint = await backend.getSprint(sprintNumber);

    if (!sprint) {
      res.status(404).json({ error: `Sprint #${sprintNumber} not found` });
      return;
    }

    res.json(sprint);
  }));

  router.get('/sprints/:number/issues', asyncHandler(async (req: Request, res: Response) => {
    const sprintNumber = parseInt(req.params.number, 10);

    if (isNaN(sprintNumber)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    const issues = await backend.getSprintIssues(sprintNumber);
    res.json(issues);
  }));

  router.post('/sprints', asyncHandler(async (req: Request, res: Response) => {
    const data: Omit<Sprint, 'number'> = req.body;

    if (!data.name || typeof data.name !== 'string') {
      res.status(400).json({ error: 'Sprint name is required' });
      return;
    }

    if (!data.startDate || !data.endDate) {
      res.status(400).json({ error: 'Start and end dates are required' });
      return;
    }

    const sprint = await backend.createSprint(data);
    res.status(201).json(sprint);
  }));

  router.patch('/sprints/:number', asyncHandler(async (req: Request, res: Response) => {
    const sprintNumber = parseInt(req.params.number, 10);

    if (isNaN(sprintNumber)) {
      res.status(400).json({ error: 'Invalid sprint number' });
      return;
    }

    const data: Partial<Sprint> = req.body;

    try {
      const sprint = await backend.updateSprint(sprintNumber, data);
      res.json(sprint);
    } catch (error) {
      if ((error as Error).message.includes('not found')) {
        res.status(404).json({ error: (error as Error).message });
        return;
      }
      throw error;
    }
  }));

  // =========================================================================
  // Event Endpoints
  // =========================================================================

  router.get('/events', asyncHandler(async (req: Request, res: Response) => {
    const includeProcessed = req.query.includeProcessed === 'true';
    const events = await backend.getEvents(includeProcessed);
    res.json(events);
  }));

  router.post('/events/mark-processed', asyncHandler(async (req: Request, res: Response) => {
    const { eventIds } = req.body;

    if (!eventIds) {
      res.status(400).json({ error: 'eventIds is required (array or "all")' });
      return;
    }

    const count = await backend.markEventsProcessed(eventIds);
    res.json({ processed: count });
  }));

  // =========================================================================
  // Velocity/Metrics Endpoints
  // =========================================================================

  router.get('/velocity', asyncHandler(async (req: Request, res: Response) => {
    const velocity = await backend.getVelocityData();
    res.json(velocity);
  }));

  router.get('/velocity/average', asyncHandler(async (req: Request, res: Response) => {
    const average = await backend.getAverageVelocity();
    res.json({ average });
  }));

  router.post('/velocity', asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;

    if (typeof data.sprintNumber !== 'number') {
      res.status(400).json({ error: 'sprintNumber is required' });
      return;
    }

    await backend.recordVelocity(data);
    res.status(201).json({ success: true });
  }));

  // =========================================================================
  // Process State Endpoints
  // =========================================================================

  router.get('/process-state', asyncHandler(async (req: Request, res: Response) => {
    const state = await backend.getProcessState();
    res.json(state);
  }));

  router.patch('/process-state', asyncHandler(async (req: Request, res: Response) => {
    const updates = req.body;
    await backend.updateProcessState(updates);
    const state = await backend.getProcessState();
    res.json(state);
  }));

  router.patch('/ceremonies/:ceremony', asyncHandler(async (req: Request, res: Response) => {
    const ceremony = req.params.ceremony;
    const validCeremonies = [
      'sprintPlanning', 'dailyStandup', 'sprintReview',
      'sprintRetrospective', 'backlogRefinement', 'estimation', 'release'
    ];

    if (!validCeremonies.includes(ceremony)) {
      res.status(400).json({ error: `Invalid ceremony: ${ceremony}` });
      return;
    }

    const status = req.body;
    await backend.updateCeremony(ceremony as Parameters<typeof backend.updateCeremony>[0], status);

    const state = await backend.getProcessState();
    res.json(state.ceremonies[ceremony as keyof typeof state.ceremonies]);
  }));

  // =========================================================================
  // Workflow Endpoints
  // =========================================================================

  router.get('/workflow', asyncHandler(async (req: Request, res: Response) => {
    const config = backend.getWorkflowConfig();
    res.json(config);
  }));

  router.get('/workflow/transitions/:status', asyncHandler(async (req: Request, res: Response) => {
    const status = req.params.status;
    const transitions = backend.getAllowedTransitions(status);
    res.json({ status, allowedTransitions: transitions });
  }));

  router.post('/workflow/validate-transition', asyncHandler(async (req: Request, res: Response) => {
    const { fromStatus, toStatus } = req.body;

    if (!fromStatus || !toStatus) {
      res.status(400).json({ error: 'fromStatus and toStatus are required' });
      return;
    }

    const result = backend.validateTransition(fromStatus, toStatus);
    res.json(result);
  }));

  return router;
}
