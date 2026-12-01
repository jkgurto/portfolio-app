# Portfolio App

This is an app for hosting my personal portfolio website.

The frontend is written in React with tailwindcss and is automatically deployed to netlify.
[![Netlify Status](https://api.netlify.com/api/v1/badges/8a8ee1d0-0d4e-448a-bbf3-adddbdfc1b53/deploy-status)](https://app.netlify.com/projects/jacqueline-gurto/deploys)
To run the project locally, install Node.js and Vite and use:
`cd ./frontend`
`npm run dev`

The backend is written with fastapi, to run:
`cd ./backend`
`python -m venv .venv`
`.venv\Scripts\activate`
`pip install -r requirements.txt`
`fastapi dev ./app/main.py`
A test chart can then be found at: http://127.0.0.1:8000/api/v1/charts/water-use
API documentation can be found at: http://127.0.0.1:8000/docs/
To run tests, setup as above and run: `pytest`
