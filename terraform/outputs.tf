
output "aws_region" {
  value = var.aws_region
}

output "project_name" {
  value = var.project_name
}


output "nexus_ec2_instance_id" {
  value = aws_instance.nexus_server.id
}

output "nexus_ec2_public_ip" {
  value = aws_instance.nexus_server.public_ip
}

output "nexus_ec2_public_dns" {
  value = aws_instance.nexus_server.public_dns
}


output "frontend_ecr_url" {
  value = aws_ecr_repository.nexus_frontend.repository_url
}

output "backend_ecr_url" {
  value = aws_ecr_repository.nexus_backend.repository_url
}
