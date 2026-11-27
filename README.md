# Todo List Application

A browser-based task manager built with **HTML, SCSS/CSS, and vanilla JavaScript**. It includes account registration and sign-in, task organization, drag-and-drop categories, profile settings, and basic role-based permissions.

## Features

- Register an account and sign in.
- Create tasks with a due date and an optional important flag.
- View tasks in **All**, **In process**, **Important**, and **Done** categories.
- Move tasks between categories with drag and drop.
- Mark a task as done or reopen it by clicking its task text.
- Search tasks by description.
- Edit and delete tasks (subject to the current user's permissions).
- Update a profile and generate or reveal a password.
- Administer users and configure add, edit, and delete permissions.
- Persist users, the current session, and tasks in browser `localStorage`.

## Project structure

```text
TodoList/
├── auth.html              # Sign-in and registration page
├── note.html              # Main task dashboard
├── profile.html           # Profile settings
├── permision.html         # User and permission management
├── css/                   # Compiled stylesheets
├── scss/                  # SCSS source files
├── js/
│   ├── auth.js            # Registration and authentication
│   ├── data.js            # Initial administrator account
│   ├── note.js            # Task CRUD, search, categories, drag and drop
│   ├── profile.js         # Profile editing
│   ├── permision.js       # User and permission management
│   └── utils.js           # Password generation helper
├── images/                # Application images
└── fonts/                 # Font Awesome assets
```

## Run locally

The project uses JavaScript ES modules, so open it through a local HTTP server rather than directly with `file://`.

### Option 1: VS Code Live Server

1. Open the `TodoList` folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not installed.
3. Right-click `auth.html` and choose **Open with Live Server**.
4. Register a user or sign in with the initial administrator account.

### Option 2: Python

Open a terminal in the project folder and run:

```bash
python -m http.server 5500
```

Then open:

```text
http://localhost:5500/auth.html
```

## Initial administrator account

The first time the application is opened in a fresh browser storage profile, it creates this default account:

| Field | Value |
|---|---|
| Login | `admin` |
| Password | `admin` |
| Role | Administrator |

Change the default password after signing in. If the browser already has a `users` entry in `localStorage`, the default account is not automatically reinserted.

## Data storage

This version stores data in the browser's `localStorage`. Data is therefore local to the browser and origin:

- It is not synchronized between devices or browsers.
- Clearing browser site data removes the stored application data.
- There is no backend database or server-side authentication in this version.

## Important security note

This project is suitable as a learning/demo application, not as a production authentication system. Passwords are currently stored as plain text in `localStorage`, and client-side permissions can be changed by a user through browser developer tools. A production version should use a backend API, secure password hashing, server-side authorization, input validation, and HTTPS.

## Technologies

- HTML5
- CSS3 / SCSS
- JavaScript (ES modules)
- Browser `localStorage`
- HTML Drag and Drop API
- Font Awesome

## Development notes

The SCSS entry point is `scss/style.scss`; the browser loads the compiled stylesheet at `css/style.css`. If you edit SCSS, compile it to CSS using your preferred Sass compiler.

There is no `package.json` or build step required to run the current static version.
