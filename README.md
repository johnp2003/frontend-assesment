### Getting Started

1. git clone
2. cd frontend-assesment
3. npm i
4. npm start

### User Flow

- Create Task: new tasks start in BACKLOG
- Move States:
  - BACKLOG → TODO
  - TODO → IN_PROGRESS (only if no blockers)
  - IN_PROGRESS → DONE (only if no blockers)
  - BLOCKED → IN_PROGRESS (after removing all blockers)
  - DONE → TODO (reopen)
- Manage Dependencies: add/remove blockers; blockers prevent advancing from TODO/IN_PROGRESS
- Filter tasks by status tabs and delete tasks when no longer needed

### Screenshots

![Screenshot 1](./assets/screenshot1.JPG)
![Screenshot 2](./assets/screenshot2.JPG)
![Screenshot 3](./assets/screenshot3.JPG)
