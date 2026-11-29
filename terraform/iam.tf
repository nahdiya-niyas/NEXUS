
resource "aws_iam_role" "nexus_ec2_role" {
  name = "NEXUS-EC2-Role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Principal = {
        Service = "ec2.amazonaws.com"
      }
      Action = "sts:AssumeRole"
    }]
  })

  tags = {
    Name    = "NEXUS-EC2-Role"
    Project = "nexus"
  }
}

# Allow EC2 to communicate through Systems Manager
resource "aws_iam_role_policy_attachment" "nexus_ssm" {
  role       = aws_iam_role.nexus_ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

# Allow EC2 to pull Docker images from ECR
resource "aws_iam_role_policy_attachment" "nexus_ecr" {
  role       = aws_iam_role.nexus_ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
}

resource "aws_iam_instance_profile" "nexus_profile" {
  name = "NEXUS-EC2-Instance-Profile"
  role = aws_iam_role.nexus_ec2_role.name
}
