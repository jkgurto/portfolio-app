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
### Local Development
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
SSH into the EC2 instance. `ssh -i <path to key file> ubuntu@<ip address>`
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
# Install Caddy
sudo apt-get update -y
sudo apt-get install -y caddy

# Then edit /etc/caddy/Caddyfile (sudo vim) to exactly two lines:
api.jacqui3d.com
reverse_proxy localhost:8000
```

### Deployment
Use the terraform instructions in infra/README.md
To start the instance: `terraform apply`
To destroy the instance: `terraform destroy`
It automatically points the ElasticIP to the new instance when it's ready.
