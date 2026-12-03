# ============================================================================
# infra/outputs.tf — what you want printed after apply.
# ============================================================================

output "instance_public_ip" {
  description = "Public IP of the backend instance"
  value       = aws_instance.backend.public_ip
}

output "ssh_command" {
  description = "Ready-made SSH command for the new instance"
  value       = "ssh ubuntu@${aws_instance.backend.public_ip}"
}

output "elastic_ip" {
  description = "The stable public address of the backend"
  value       = aws_eip_association.backend.public_ip
}
