import { defineShape } from "../common.js";

export const AZURE_PALETTE = { id: "azure", name: "Azure · arquitectura cloud" };
export const AZURE_SHAPES = [
  defineShape("azure.resource-group", "Resource Group", { variant: "package", icon: "cloud", category: "cloud", subtitle: "Azure Resource Manager" }),
  defineShape("azure.virtual-machine", "Virtual Machine", { icon: "server", category: "cloud", subtitle: "Azure Compute" }),
  defineShape("azure.blob-storage", "Blob Storage", { variant: "cylinder", icon: "database", category: "cloud", subtitle: "Azure Storage" }),
  defineShape("azure.sql-database", "SQL Database", { variant: "cylinder", icon: "database", category: "data", subtitle: "Azure SQL" }),
  defineShape("azure.functions", "Functions", { variant: "pill", icon: "code", category: "cloud", subtitle: "Azure Functions" }),
  defineShape("azure.app-service", "App Service", { icon: "globe", category: "cloud", subtitle: "Aplicación web" }),
  defineShape("azure.vnet", "Virtual Network", { variant: "parallelogram", icon: "network", category: "cloud", subtitle: "VNet / subredes" }),
  defineShape("azure.api-management", "API Management", { icon: "webhook", category: "cloud", subtitle: "APIM / API gateway" }),
  defineShape("azure.service-bus", "Service Bus", { variant: "wide", icon: "message", category: "cloud", subtitle: "Mensajería" }),
  defineShape("azure.monitor", "Azure Monitor", { variant: "wide", icon: "activity", category: "cloud", subtitle: "Logs y métricas" }),
];

export const AWS_PALETTE = { id: "aws", name: "AWS · arquitectura cloud" };
export const AWS_SHAPES = [
  defineShape("aws.account", "Cuenta / VPC", { variant: "package", icon: "cloud", category: "cloud", subtitle: "Account · VPC" }),
  defineShape("aws.ec2", "EC2", { icon: "server", category: "cloud", subtitle: "Compute" }),
  defineShape("aws.s3", "S3", { variant: "cylinder", icon: "database", category: "cloud", subtitle: "Object storage" }),
  defineShape("aws.rds", "RDS", { variant: "cylinder", icon: "database", category: "data", subtitle: "Managed database" }),
  defineShape("aws.lambda", "Lambda", { variant: "pill", icon: "code", category: "cloud", subtitle: "Serverless" }),
  defineShape("aws.api-gateway", "AWS API Gateway", { icon: "webhook", category: "cloud", subtitle: "API Gateway administrado" }),
  defineShape("aws.load-balancer", "AWS Load Balancer", { variant: "wide", icon: "network", category: "cloud", subtitle: "ALB / NLB" }),
  defineShape("aws.iam", "IAM", { variant: "wide", icon: "shield", category: "cloud", subtitle: "Identidad y acceso" }),
  defineShape("aws.sqs-sns", "SQS / SNS", { variant: "wide", icon: "message", category: "cloud", subtitle: "Colas y eventos" }),
  defineShape("aws.cloudwatch", "CloudWatch", { variant: "wide", icon: "activity", category: "cloud", subtitle: "Logs y monitoreo" }),
];

export const DIGITALOCEAN_PALETTE = { id: "digitalocean", name: "DigitalOcean · arquitectura cloud" };
export const DIGITALOCEAN_SHAPES = [
  defineShape("digitalocean.project", "Project", { variant: "package", icon: "cloud", category: "cloud", subtitle: "Organización de recursos" }),
  defineShape("digitalocean.droplet", "Droplet", { icon: "server", category: "cloud", subtitle: "Compute instance" }),
  defineShape("digitalocean.spaces", "Spaces", { variant: "cylinder", icon: "database", category: "cloud", subtitle: "Object storage · CDN" }),
  defineShape("digitalocean.managed-db", "Managed Database", { variant: "cylinder", icon: "database", category: "data", subtitle: "Base administrada" }),
  defineShape("digitalocean.vpc", "VPC", { variant: "parallelogram", icon: "network", category: "cloud", subtitle: "Red privada" }),
  defineShape("digitalocean.load-balancer", "DigitalOcean Load Balancer", { variant: "wide", icon: "network", category: "cloud", subtitle: "Distribución de tráfico" }),
  defineShape("digitalocean.app-platform", "App Platform", { icon: "globe", category: "cloud", subtitle: "Aplicación gestionada" }),
];

export const CONTAINER_PALETTE = { id: "containers", name: "Contenedores · Kubernetes" };
export const CONTAINER_SHAPES = [
  defineShape("container.dockerfile", "Dockerfile", { variant: "note", icon: "file", category: "cloud", subtitle: "Instrucciones de build reproducible" }),
  defineShape("container.docker-image", "Imagen Docker", { variant: "package", icon: "container", category: "cloud", subtitle: "Imagen · tag · digest" }),
  defineShape("container.docker-compose", "Docker Compose", { variant: "wide", icon: "boxes", category: "cloud", subtitle: "Servicios locales coordinados" }),
  defineShape("container.docker-registry", "Registry de contenedores", { variant: "cylinder", icon: "package", category: "cloud", subtitle: "Publicación y descarga de imágenes" }),
  defineShape("container.docker-volume", "Volumen Docker", { variant: "cylinder", icon: "hard-drive", category: "cloud", subtitle: "Persistencia de contenedores" }),
  defineShape("container.docker-network", "Red Docker", { variant: "parallelogram", icon: "network", category: "cloud", subtitle: "Comunicación entre servicios" }),
  defineShape("container.cluster", "Cluster", { variant: "package", icon: "boxes", category: "cloud", subtitle: "Cluster / namespace" }),
  defineShape("container.kubernetes", "Kubernetes", { variant: "package", icon: "layers", category: "cloud", subtitle: "Control plane" }),
  defineShape("container.pod", "Pod", { variant: "wide", icon: "boxes", category: "cloud", subtitle: "Workload" }),
  defineShape("container.runtime", "Container", { icon: "container", category: "cloud", subtitle: "Runtime" }),
  defineShape("container.ingress", "Ingress", { variant: "parallelogram", icon: "network", category: "cloud", subtitle: "Entrada de tráfico" }),
  defineShape("container.registry", "Registry", { variant: "cylinder", icon: "package", category: "cloud", subtitle: "Imágenes" }),
  defineShape("container.volume", "Persistent Volume", { variant: "cylinder", icon: "hard-drive", category: "cloud", subtitle: "Volumen persistente" }),
];

export const NETWORK_PALETTE = { id: "network", name: "Redes · infraestructura" };
export const NETWORK_SHAPES = [
  defineShape("network.internet", "Internet", { variant: "cloud", icon: "globe", category: "cloud", subtitle: "Red externa" }),
  defineShape("network.router", "Router", { variant: "wide", icon: "router", category: "cloud", subtitle: "Enrutamiento" }),
  defineShape("network.switch", "Switch", { variant: "wide", icon: "network", category: "cloud", subtitle: "Conmutación LAN" }),
  defineShape("network.firewall", "Firewall", { variant: "wide", icon: "shield", category: "alert", subtitle: "Seguridad perimetral" }),
  defineShape("network.dns", "DNS", { variant: "pill", icon: "globe", category: "cloud", subtitle: "Resolución de nombres" }),
  defineShape("network.api-gateway", "API Gateway", { variant: "wide", icon: "webhook", category: "cloud", subtitle: "Enrutamiento API" }),
  defineShape("network.load-balancer", "Balanceador", { variant: "wide", icon: "network", category: "cloud", subtitle: "Alta disponibilidad" }),
  defineShape("network.on-prem-server", "Servidor on-premise", { icon: "server", category: "integration", subtitle: "Centro de datos local" }),
  defineShape("network.storage", "Almacenamiento SAN / NAS", { variant: "cylinder", icon: "hard-drive", category: "data", subtitle: "Storage" }),
];
