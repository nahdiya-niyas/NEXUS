
terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# 1. VPC
resource "aws_vpc" "nexus_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name    = "nexus-vpc"
    Project = var.project_name
  }
}

# 2. Public Subnet
resource "aws_subnet" "nexus_public_subnet" {
  vpc_id                  = aws_vpc.nexus_vpc.id
  cidr_block              = "10.0.1.0/24"
  map_public_ip_on_launch = true

  tags = {
    Name    = "nexus-public-subnet"
    Project = var.project_name
  }
}

# 3. Private Subnet
resource "aws_subnet" "nexus_private_subnet" {
  vpc_id                  = aws_vpc.nexus_vpc.id
  cidr_block              = "10.0.2.0/24"
  map_public_ip_on_launch = false

  tags = {
    Name    = "nexus-private-subnet"
    Project = var.project_name
  }
}

# 4. Internet Gateway
resource "aws_internet_gateway" "nexus_igw" {
  vpc_id = aws_vpc.nexus_vpc.id

  tags = {
    Name = "nexus-igw"
  }
}

# 5. Public Route Table
resource "aws_route_table" "nexus_public_rt" {
  vpc_id = aws_vpc.nexus_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.nexus_igw.id
  }

  tags = {
    Name = "nexus-public-route-table"
  }
}

# 6. Public Route Table Association
resource "aws_route_table_association" "nexus_public_rta" {
  subnet_id      = aws_subnet.nexus_public_subnet.id
  route_table_id = aws_route_table.nexus_public_rt.id
}

# 7. Private Route Table
resource "aws_route_table" "nexus_private_rt" {
  vpc_id = aws_vpc.nexus_vpc.id

  tags = {
    Name = "nexus-private-route-table"
  }
}

# 8. Private Route Table Association
resource "aws_route_table_association" "nexus_private_rta" {
  subnet_id      = aws_subnet.nexus_private_subnet.id
  route_table_id = aws_route_table.nexus_private_rt.id
}

# 9. Security Group
resource "aws_security_group" "nexus_sg" {
  name        = "nexus-security-group"
  description = "Security group for NEXUS application"
  vpc_id      = aws_vpc.nexus_vpc.id

  # HTTP
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # SSH - Only your public IP
  ingress {
    description = "SSH from my IP"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["175.157.27.30/32"]
  }

  # Outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "nexus-security-group"
    Project = var.project_name
  }
}
