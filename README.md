# Portfolio App

This is an app for hosting my personal portfolio website.

## Frontend
The frontend is written in React with tailwindcss and is automatically deployed to netlify.
[![Netlify Status](https://api.netlify.com/api/v1/badges/8a8ee1d0-0d4e-448a-bbf3-adddbdfc1b53/deploy-status)](https://app.netlify.com/projects/jacqueline-gurto/deploys)
To run the project locally, install Node.js and Vite and use:
```
cd ./frontend
npm run dev
```

## Backend
The backend is written with FastAPI, to run:
```
cd ./backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
fastapi dev ./app/main.py
```
A test chart can then be found at: http://127.0.0.1:8000/api/v1/charts/water-use
API documentation can be found at: http://127.0.0.1:8000/docs/
To run tests, setup as above and run: `pytest`

To setup the backend on AWS:
Start an EC2 instance.
Add an A record for api.jacqui3d.com to point to the new EC2 instance address.
SSH into the EC2 instance.
```
docker pull ghcr.io/jkgurto/portfolio-app-backend:latest
docker run -d --name portfolio-api \
  -e CORS_ORIGINS=http://localhost:5173,https://jacqui3d.com,https://www.jacqui3d.com \
  -p 8000:8000 \
  --restart unless-stopped \
  ghcr.io/jkgurto/portfolio-app-backend:latest

curl http://localhost:8000/healthz # Check if successful
```
To stop Docker
```
docker rm -f portfolio-api
```

Setup Caddy to serve http and https ports, not port 8000.
```
# Add key for thirdparty package install
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
sudo curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' > ./tmp_key.gpg
cat ./tmp_key.gpg | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
rm ./tmp_key.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
# Install Caddy
sudo apt update && sudo apt install -y caddy

# Then edit /etc/caddy/Caddyfile (sudo vim) to exactly two lines:
api.jacqui3d.com
reverse_proxy localhost:8000
```