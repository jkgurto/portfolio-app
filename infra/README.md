# LOGIN to AWS CLI
Install AWS CLI 2 https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
```
aws update
aws login
# Check logged in
aws sts get-caller-identity
```
## Set login as environment for terraform
Edit ~/.aws/config and add:
```
[profile terraform]
credential_process = aws configure export-credentials --profile default --format process
region = ap-southeast-2
```
Edit `versions.tf` to use profile:
```
provider "aws" {
  region = var.aws_region
  profile = "terraform"
}
```
Copy `terraform.tfvars.example` to `terraform.tfvars` and edit with your private data.

# USAGE (run from inside infra/):

## Check setup
```
terraform init
terraform verify
terraform plan
```
## Create instance
```
terraform apply
```
## Destroy instance
```
terraform destroy
```

# DEPLOYING NEW VERSIONS once it's up (on the instance):
```
   cd /opt/portfolio
   docker compose pull backend
   docker compose up -d backend
```

# DEBUGGING once it's up (on the instance):
```
docker ps -a                      # shows stopped/crashed containers too
docker logs caddy                 # Caddy's output — proxy errors land here
docker logs <backend-container>   # app-level errors (missing env var, crash loop)
sudo less /var/log/cloud-init-output.log   # did the boot script complete?
```
