# ============================================================================
# infra/versions.tf — Terraform + provider versions and remote state backend.
#
# The backend block stores Terraform's state in S3 instead of a local file.
#
# BEFORE FIRST RUN:
#   1. Create the bucket once, by hand.
#   2. Enable versioning on it so you can roll back state.
#   3. Uncomment the backend block below and fill in the name.
# ============================================================================

terraform {
  required_version = ">= 1.9"

  # remote state
  backend "s3" {
    bucket = "portfolio-app-tfstate-298451421539-ap-southeast-2-an"
    key    = "portfolio/terraform.tfstate"
    region = "ap-southeast-2" # Sydney
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
  profile = "terraform"
}
