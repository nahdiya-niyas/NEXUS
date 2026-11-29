
resource "aws_ecr_repository" "nexus_frontend" {
  name                 = "nexus-frontend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "AES256"
  }

  tags = {
    Name    = "nexus-frontend"
    Project = "nexus"
  }
}

resource "aws_ecr_repository" "nexus_backend" {
  name                 = "nexus-backend"
  image_tag_mutability = "MUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "AES256"
  }

  tags = {
    Name    = "nexus-backend"
    Project = "nexus"
  }
}

resource "aws_ecr_lifecycle_policy" "frontend_cleanup" {
  repository = aws_ecr_repository.nexus_frontend.name

  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep latest 5 images"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 5
      }
      action = {
        type = "expire"
      }
    }]
  })
}

resource "aws_ecr_lifecycle_policy" "backend_cleanup" {
  repository = aws_ecr_repository.nexus_backend.name

  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep latest 5 images"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 5
      }
      action = {
        type = "expire"
      }
    }]
  })
}
