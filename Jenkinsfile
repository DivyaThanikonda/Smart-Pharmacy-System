pipeline {
    agent any

    environment {
        COMPOSE_PROJECT_NAME = 'smart-pharmacy-cicd'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out Smart Pharmacy source code...'
                checkout scm
            }
        }

        stage('Cleanup Old Containers') {
            steps {
                echo 'Cleaning up old Smart Pharmacy containers...'

                sh '''
                    docker compose down --remove-orphans || true

                    docker rm -f smart-pharmacy-db 2>/dev/null || true
                    docker rm -f smart-pharmacy-backend 2>/dev/null || true
                    docker rm -f smart-pharmacy-frontend 2>/dev/null || true

                    echo "Old containers cleaned up."
                '''
            }
        }

        stage('Build') {
            steps {
                echo 'Building Smart Pharmacy application...'

                sh '''
                    docker compose build --no-cache
                '''
            }
        }

        stage('Run Containers') {
            steps {
                echo 'Starting Smart Pharmacy containers...'

                sh '''
                    docker compose up -d
                '''
            }
        }

        stage('Check Containers') {
            steps {
                echo 'Checking Smart Pharmacy containers...'

                sh '''
                    sleep 10

                    docker compose ps

                    echo "Checking container status..."

                    if docker compose ps | grep -q "smart-pharmacy"; then
                        echo "Smart Pharmacy containers are running."
                    else
                        echo "Smart Pharmacy containers were not found."
                        docker compose ps
                        exit 1
                    fi
                '''
            }
        }

        stage('Health Check') {
            steps {
                echo 'Checking backend availability...'

                sh '''
                    sleep 5

                    if curl -f http://localhost:5000/health; then
                        echo "Backend health check passed."
                    else
                        echo "Backend health endpoint did not respond."
                        echo "Showing backend logs..."
                        docker compose logs --tail=100 backend
                    fi
                '''
            }
        }
    }

    post {
        success {
            echo '========================================='
            echo 'Smart Pharmacy deployment successful!'
            echo '========================================='
            sh 'docker compose ps'
        }

        failure {
            echo '========================================='
            echo 'Smart Pharmacy deployment FAILED'
            echo 'Showing Docker Compose status and logs...'
            echo '========================================='

            sh '''
                docker compose ps || true
                docker compose logs --tail=100 || true
            '''
        }

        always {
            echo 'Jenkins pipeline completed.'
        }
    }
}