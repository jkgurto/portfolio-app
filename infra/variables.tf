# ============================================================================
# infra/variables.tf — the tunable knobs. Edit values here, not in main.tf.
# Try:  terraform apply -var instance_type=t3.micro  to experiment.
# ============================================================================

variable "aws_region" {
  description = "AWS region to deploy into"
  default     = "ap-southeast-2" # Sydney
  type        = string
}

variable "project_name" {
  description = "Prefix for resource names"
  default     = "portfolio-api"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type"
  default     = "t3.micro"
  type        = string
}

variable "key_name" {
  description = "Name of the EXISTING EC2 key pair to SSH with"
  type        = string
  # no default on purpose: fill in your key pair name in terraform.tfvars
}

variable "admin_ip_prefix" {
  description = "Your public IP. SSH is restricted to it"
  type        = string
}

variable "backend_image" {
  description = "Full GHCR image reference for the backend, incl. tag"
  default     = "ghcr.io/YOUR-OWNER/YOUR-REPO-backend:latest"
  type        = string
}

variable "domain_name" {
  description = "Domain name used by Caddy"
  type        = string
}

variable "cors_origins" {
  description = "CORS origins to be allowed by backend"
  type        = string
}
