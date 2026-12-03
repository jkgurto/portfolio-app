# infra/main.tf — the infrastructure: security group + EC2 instance.

# Look up the current Ubuntu AMI dynamically — hardcoding AMI ids
# goes stale per-region per-release; this always resolves the latest.
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical's AWS account

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-resolute-26.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

resource "aws_security_group" "backend" {
  name        = "${var.project_name}-sg"
  description = "Portfolio backend: HTTP/HTTPS in, everything else locked down"

  # HTTP from anywhere
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS from anywhere
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # SSH only from YOUR IP, not the whole internet. Fill in your_ip_prefix.
  # Update it when your home IP changes.
  ingress {
    description = "SSH from admin"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["${var.admin_ip_prefix}/32"]
  }

  egress {
    description = "allow all outbound"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.project_name}-sg"
  }
}

resource "aws_instance" "backend" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.backend.id]

  # Docker install. Runs once on boot.
  user_data = <<-EOF
              #!/bin/bash
              apt-get update -y
              apt-get install -y docker.io caddy
              systemctl enable --now docker
              usermod -a -G docker ubuntu

              mkdir -p /opt/portfolio

              cat > /opt/portfolio/Caddyfile <<'CADDY'
              ${var.domain_name}
              reverse_proxy localhost:8000
              CADDY

              cp /opt/portfolio/Caddyfile /etc/caddy/Caddyfile
              caddy fmt --overwrite /etc/caddy/Caddyfile
              systemctl reload caddy

              cat > /opt/portfolio/backend.env <<'ENV'
              CORS_ORIGINS=${var.cors_origins}
              ENV

              chmod u=rw,g=,o= /opt/portfolio/backend.env

              cd /opt/portfolio
              docker pull ${var.backend_image}
              docker run -d --name portfolio-api \
              --env-file backend.env \
              -p 8000:8000 \
              --restart unless-stopped \
              ${var.backend_image}

              EOF

  tags = {
    Name    = "${var.project_name}-backend"
    Project = var.project_name
    Managed = "terraform"
  }
}

# ElasticIP reallocation
resource "aws_eip_association" "backend" {
  allocation_id = "eipalloc-0ae6ce3ad1c6b5825"
  instance_id   = aws_instance.backend.id
}
