# NEXUS — AWS Cloud Deployment & Automated CI/CD

<p align="center">
  <strong>A Full-Stack Academic Management Platform Deployed on AWS</strong>
  <br/>
  Built with React, Node.js, PostgreSQL, Docker and AWS
</p>

<p align="center">
  <a href="http://13.236.161.124">Live Application</a> •
  <a href="https://github.com/nahdiya-niyas/NEXUS">GitHub Repository</a>
</p>

---

## 1. Project Overview

**NEXUS** is a full-stack academic management platform designed to bring students, lecturers and administrators together through a centralized digital environment.

The project demonstrates the development and deployment of a containerized application using AWS cloud infrastructure, Infrastructure as Code (IaC), and an automated CI/CD pipeline.

The primary focus of this project is implementing an AWS deployment architecture that supports automated application builds, container image management and remote production deployments.

### Live Deployment

**Production URL:** http://13.236.161.124

---

## 2. AWS Cloud Architecture

NEXUS is deployed on Amazon Web Services using a custom VPC and an Amazon EC2 instance running Docker Compose.

The frontend, backend and PostgreSQL database operate as separate containers on a dedicated Docker network.

### Architecture Diagram

![NEXUS AWS Architecture](docs/aws-architecture.png)

*AWS architecture diagram illustrating the application hosting environment, container infrastructure and automated deployment workflow.*

### AWS Services

| AWS Service | Purpose |
|---|---|
| Amazon EC2 | Hosts the production application |
| Amazon ECR | Stores frontend and backend Docker images |
| Amazon VPC | Provides isolated cloud networking |
| AWS IAM | Manages permissions and service access |
| AWS Systems Manager | Executes remote deployment commands |
| AWS STS / OIDC | Enables GitHub Actions to authenticate with AWS |
| Terraform | Infrastructure provisioning |

### Network Configuration

| Component | Configuration |
|---|---|
| AWS Region | ap-southeast-2 (Sydney) |
| VPC CIDR | 10.0.0.0/16 |
| Public Subnet | 10.0.1.0/24 |
| EC2 Instance | Amazon Linux |
| Instance Type | t3.micro |

The EC2 instance operates within the public subnet and hosts the application containers.

---

## 3. Application Architecture

The application uses a containerized three-tier architecture.

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | User interface |
| Web Server | Nginx | Serves frontend and proxies API requests |
| Backend | Node.js, Express.js | API and application logic |
| ORM | Prisma | Database access and schema management |
| Database | PostgreSQL 16 | Persistent application data |
| Containerization | Docker, Docker Compose | Container management |

### Docker Architecture

Docker Compose manages three primary services:

- `nexus-frontend` — React frontend served through Nginx.
- `nexus-backend` — Node.js and Express backend.
- `nexus-db` — PostgreSQL database.

The containers communicate through the `nexus-network` Docker network.

Nginx forwards `/api/` requests to the backend, while the backend communicates with PostgreSQL.

### Persistent Storage

Docker volumes are used to preserve application data:

- `nexus-postgres-data` — PostgreSQL database persistence.
- `nexus-uploads` — Uploaded application files.

The database runs as a PostgreSQL container on EC2; it is not hosted on Amazon RDS.

---

## 4. Automated CI/CD Pipeline

One of the main components of NEXUS is its automated deployment pipeline using **GitHub Actions**.

The workflow is triggered when changes are pushed to the `main` branch.

### Deployment Workflow

```mermaid
flowchart TD
    A["Developer pushes code"] --> B["GitHub Repository"]
    B --> C["GitHub Actions Workflow"]
    C --> D["Authenticate with AWS using OIDC"]
    D --> E["Assume AWS IAM Role"]
    E --> F["Build Backend Docker Image"]
    E --> G["Build Frontend Docker Image"]
    F --> H["Push Backend to Amazon ECR"]
    G --> I["Push Frontend to Amazon ECR"]
    H --> J["AWS Systems Manager"]
    I --> J
    J --> K["Send deployment command to EC2"]
    K --> L["Pull updated images"]
    L --> M["Replace application containers"]
    M --> N["Run deployment health checks"]
    N --> O["Updated NEXUS Application"]
```

### Pipeline Stages

**1. Source Control**

Application changes are committed and pushed to the GitHub `main` branch.

**2. AWS Authentication**

GitHub Actions authenticates with AWS through OpenID Connect (OIDC), assuming a dedicated IAM role without storing long-lived AWS access keys.

**3. Docker Image Build**

Docker Buildx builds the frontend and backend images.

**4. Amazon ECR**

The images are pushed to their respective repositories:

- `nexus-frontend`
- `nexus-backend`

Each deployment uses a Git commit SHA as an image tag, alongside the `latest` tag.

**5. Remote Deployment**

GitHub Actions invokes AWS Systems Manager to execute the deployment script on the EC2 instance.

**6. Application Update**

The EC2 instance pulls the new images and replaces the application containers.

The deployment script performs health checks and includes rollback handling.

### CI/CD Technologies

- GitHub Actions
- Docker Buildx
- Amazon ECR
- AWS IAM
- OpenID Connect (OIDC)
- AWS Systems Manager
- Bash deployment automation

---

## 5. Infrastructure as Code

Terraform is used to manage the AWS infrastructure.

The project demonstrates Infrastructure as Code practices by defining cloud infrastructure through configuration files rather than relying exclusively on manual console configuration.

Infrastructure components include the VPC, subnet and supporting AWS resources.

---

## 6. Application Features

NEXUS provides role-based academic management functionality.

- User authentication and registration
- Role-based access for students, lecturers and administrators
- Academic module management
- Assignment creation and submissions
- Learning resource management
- Private academic file management
- Notifications
- Role-specific dashboards
- Academic reporting and management tools

---

## 7. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Containerization | Docker, Docker Compose |
| Cloud Platform | AWS |
| Compute | Amazon EC2 |
| Container Registry | Amazon ECR |
| Networking | Amazon VPC |
| Access Management | AWS IAM |
| Authentication | GitHub OIDC |
| Deployment | AWS Systems Manager |
| CI/CD | GitHub Actions |
| Infrastructure as Code | Terraform |
| Version Control | Git, GitHub |

---

## 8. Repository Structure

```text
NEXUS/
│
├── .github/
│   ├── workflows/
│   │   └── ci.yml
│   └── scripts/
│       └── deploy-ec2.sh
│
├── backend/
│   ├── prisma/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── index.html
│   └── package.json
│
├── terraform/
│   └── aws/
│
├── compose.yaml
├── .gitignore
└── README.md
```

---

## 9. Running the Project Locally

### Prerequisites

- Git
- Node.js and npm
- Docker Desktop
- Docker Compose

### Clone the Repository

```bash
git clone https://github.com/nahdiya-niyas/NEXUS.git

cd NEXUS
```

### Configure Environment Variables

Configure the required backend and frontend environment variables according to the application's configuration.

Do not commit `.env` files or production credentials.

### Start with Docker Compose

From the project root:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

View service logs:

```bash
docker compose logs -f
```

Use the application ports and environment configuration defined in `compose.yaml`.

---

## 10. Security Considerations

Security practices implemented in the deployment include:

- GitHub OIDC authentication for AWS access.
- IAM roles and least-privilege permissions for deployment operations.
- EC2 instance role for Systems Manager and ECR access.
- No long-lived AWS access keys stored in GitHub Actions.
- Environment variables for sensitive application configuration.
- Private Docker network for internal container communication.

Production credentials, database passwords and private configuration files must never be committed to the repository.

---

## 11. Project Outcomes

Through NEXUS, I gained practical experience in:

- Deploying a full-stack application on AWS.
- Designing cloud networking using Amazon VPC.
- Managing production workloads on EC2.
- Containerizing applications using Docker.
- Managing container images with Amazon ECR.
- Configuring IAM roles and permissions.
- Implementing GitHub OIDC authentication.
- Automating deployments using GitHub Actions and AWS Systems Manager.
- Managing infrastructure through Terraform.
- Troubleshooting cloud deployment and CI/CD failures.

---

## 12. Author

**Nahdiya Niyas**

BICT (Hons) Undergraduate  
Network Technology Specialization  
University of Sri Jayewardenepura

Interested in Cloud Computing, DevOps, Cloud Infrastructure and Cloud Security.

- GitHub: [@nahdiya-niyas](https://github.com/nahdiya-niyas)
- Project: [NEXUS Repository](https://github.com/nahdiya-niyas/NEXUS)
- Live Application: [NEXUS](http://13.236.161.124)

---

<p align="center">
  <strong>NEXUS — Full-Stack Development, AWS Cloud Infrastructure & Automated Deployment.</strong>
</p>
