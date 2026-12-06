# Pet Paradise OS Simulator

A Scenario-Driven Mini Operating System Simulator

## Project Overview

Pet Paradise OS Simulator is a web-based mini operating system simulator designed around a veterinary clinic scenario. It demonstrates fundamental operating system concepts, including kernel operations, process management, thread management, and CPU scheduling.

The system uses a veterinary clinic environment to represent operating system processes and threads through familiar clinic-related activities. It provides an interactive interface where users can observe and control how processes are executed and scheduled.

## Project Highlights
[![Features](https://img.shields.io/badge/Features-green)](#features) [![Technology Used](https://img.shields.io/badge/Technology_Used-blue)](#technologies-used) [![Prerequisites](https://img.shields.io/badge/Prerequisites-orange)](#prerequisites-and-dependencies) [![Project Structure](https://img.shields.io/badge/Project_Structure-purple)](#project-structure) [![Installation](https://img.shields.io/badge/Installation-red)](#installation-and-setup) [![Deployment](https://img.shields.io/badge/Deployment-yellow)](#deployment-parameters) [![Framework and Version](https://img.shields.io/badge/Framework_and_Version-grey)](#framework-and-version-information) [![Project Purpose](https://img.shields.io/badge/Project_Purpose-brightgreen)](#project-purpose)

## Features

### 1. Kernel Management
- Demonstrates User Mode and Kernel Mode.
- Displays kernel activity logs.
- Supports process creation and termination.
- Supports thread creation and joining.
- Allows I/O requests and CPU yielding.

### 2. Process Management
- Displays Process Control Blocks (PCB).
- Shows process IDs, states, arrival times, CPU burst times, and remaining times.
- Supports parent-child process relationships.
- Allows users to create and manage processes.

### 3. Thread Management
- Supports multiple threads within processes.
- Displays Thread Control Blocks (TCB).
- Shows thread states and shared or private resources.
- Supports thread creation, joining, and finishing.

### 4. CPU Scheduling
- First Come, First Served (FCFS).
- Round Robin (RR) with a time quantum of 3.
- Displays a Gantt chart.
- Displays the ready queue.
- Tracks context switches and scheduling performance metrics.

### 5. Interactive Simulation
- Start, pause, step, and reset controls.
- Switch between OS View and Story View.
- Edit existing process information.
- Create additional processes.
- Perform process and thread operations.

## Technologies Used

- HTML5 – Webpage structure.
- CSS3 – Styling and layout.
- JavaScript – Simulation logic and interactivity.
- CodeSandbox – Online development environment.
- GitHub – Source code repository and version control.

## Prerequisites and Dependencies

The following are required to run the project:

- A modern web browser (Google Chrome, Microsoft Edge, or Mozilla Firefox).
- Internet connection for accessing the online CodeSandbox environment or GitHub repository.
- A code editor (Visual Studio Code is optional for local development).

No additional JavaScript packages or external frameworks are required.

## Project Structure

```text
Pet-Paradise-Scheduler/
│
├── FCFSScheduler.js
├── Kernel.js
├── Process.js
├── RoundRobinScheduler.js
├── Scheduler.js
├── Thread.js
├── UI.js
├── index.html
├── sim.js
├── style.css
└── README.md
```

## Installation and Setup

### Option 1: Run Using CodeSandbox

1. Open the project through the CodeSandbox link.
2. Wait for the project files to load.
3. Open the Preview panel.
4. Run the application.
5. Interact with the simulation using the available controls.

### Option 2: Run Locally

1. Clone the GitHub repository.

```bash
git clone https://github.com/3mochi-tech/Pet-Paradise-Scheduler.git
```

2. Navigate to the project directory.

```bash
cd Pet-Paradise-Scheduler
```

3. Start a local development server using Python.

```bash
python -m http.server 8000
```

For Windows, you may also use:

```bash
py -m http.server 8000
```

4. Open your browser and visit:

```text
http://localhost:8000
```

5. The application should now be accessible through your browser.

## Deployment Parameters

| Parameter | Configuration |
|---|---|
| Application Type | Static Web Application |
| Main Entry Point | index.html |
| Frontend | HTML, CSS, JavaScript |
| Build Command | None required |
| Build Output | Not applicable |
| Root Directory | / |
| External Database | None required |

## Framework and Version Information

| Technology | Version |
|---|---|
| HTML | HTML5 |
| CSS | CSS3 |
| JavaScript | Vanilla JavaScript (ES6+) |
| External Framework | None |
| Package Manager | Not required |

Note: Specific browser and JavaScript engine versions are not pinned by the repository.

## Repository Link

GitHub Repository: https://github.com/3mochi-tech/Pet-Paradise-Scheduler

CodeSandbox: https://codesandbox.io/p/sandbox/github/3mochi-tech/Pet-Paradise-Scheduler/tree/main

## Project Purpose

This project aims to provide an interactive and understandable demonstration of fundamental operating system concepts through a veterinary clinic scenario. It allows users to explore how kernels, processes, threads, and CPU scheduling work together in managing system operations.

