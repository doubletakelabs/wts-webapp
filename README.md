# Where There's Smoke (WTS) - ArtYard 2023 Prototype

This project is a prototype web application for the **Where There's Smoke** experience, originally exhibited at ArtYard in 2023. It provides an interactive audio interface controlled via a web socket connection.

## Prerequisites

- [Node.js](https://nodejs.org/) (Version 14 or higher recommended)

## Installation

1. Open your terminal and navigate to the project folder.
2. Install the necessary dependencies:

   ```bash
   npm install
   ```

## Audio Setup (Required)

Because this is a prototype, the audio files are not included in the repository. You must add your own audio files for the application to run correctly.

1.  Go to the `public/audio` directory.
2.  Add your main audio files here (e.g., `explore1.mp3`).

> **Tip:** You can verify exactly which filenames the code is looking for by checking the top of [public/js/main.js](public/js/main.js).

## Running the Application

To start the local server, run:

```bash
node app.js
```

You should see the message: `listening on *:3000`

## Usage

Once the server is running:

1.  **Participant View:**
    Open your browser and navigate to:
    [http://localhost:3000](http://localhost:3000)

2.  **Admin/Controller View:**
    To simulate the experience controls (starting/stopping the event), utilize the admin panel:
    [http://localhost:3000/admin](http://localhost:3000/admin)

## Project Structure

- `app.js`: Main server file (Express + Socket.io).
- `html/`: Contains the frontend HTML files for the app and admin panel.
- `public/`: Static assets (CSS, Images, Client-side JS, Audio).
