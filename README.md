# 🚀 API Optimization Demo

> A practical demonstration of how to improve RESTful API performance by 50% through query optimization, caching, and smart data loading strategies.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-4.4%2B-green)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-6.0%2B-red)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)


# Using Docker (Recommended)

## Clone the repository
git clone https://github.com/sopnonill87/api-optimization-demo.git
cd api-optimization-demo

## Start all services with Docker
docker-compose up -d

## Seed the database
docker-compose exec api npm run seed

## View logs
docker-compose logs -f api

## Access the API
curl http://localhost:3000/api/v1/health


# Manual Installation

## Clone the repository
git clone https://github.com/sopnonill87/api-optimization-demo.git
cd api-optimization-demo

## Install dependencies
npm install

## Copy environment variables
cp .env.example .env

## Start MongoDB and Redis locally
## MongoDB: 
https://docs.mongodb.com/manual/installation/
## Redis: 
https://redis.io/download

## Seed the database
npm run seed

## Start development server
npm run dev

# Installation

## Prerequisites
* Node.js >= 16.0.0
* MongoDB >= 4.4
* Redis >= 6.0
* npm or yarn
* Docker & Docker Compose (optional)


# Environment Setup
## 1. Clone the repository:
git clone https://github.com/sopnonill87/api-optimization-demo.git

cd api-optimization-demo

git clone https://github.com/sopnonill87/api-optimization-demo.git
cd api-optimization-demo

## 2. Install dependencies:
npm install

## 3. Configure environment variables:
cp .env.example .env

## 4. Start required services:
Using Docker:
docker-compose up -d mongodb redis

## 5. Seed the database:
npm run seed

## 6.Start the server:
# Development mode with hot reload
npm run dev

# Production mode
# Development mode with hot reload
npm run dev

# Production mode
npm start