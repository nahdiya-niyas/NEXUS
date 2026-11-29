
resource "aws_instance" "nexus_server" {
  ami                    = "ami-0e9262cbb2344d5ee"
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.nexus_public_subnet.id
  vpc_security_group_ids = [aws_security_group.nexus_sg.id]

  associate_public_ip_address = true

  iam_instance_profile = aws_iam_instance_profile.nexus_profile.name

  user_data = <<-EOF
    #!/bin/bash
    dnf update -y
    dnf install -y docker
    systemctl enable docker
    systemctl start docker
    usermod -aG docker ec2-user
  EOF

  user_data_replace_on_change = true

  root_block_device {
    volume_size           = 8
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true
  }

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required"
  }

  tags = {
    Name    = "NEXUS-EC2-Server"
    Project = "nexus"
  }
}
