/**
 * Sistema de Cadastro de Alunos com Biometria Facial
 * Utiliza MediaPipe FaceMesh para captura e análise facial
 */

class CadastroAluno {
    constructor() {
        this.faceMesh = null;
        this.camera = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;
        this.faceData = null;
        this.isCapturing = false;
        this.qualityThreshold = 0.7; // Limiar de qualidade para captura automática
        
        this.initializeElements();
        this.setupEventListeners();
        this.generateMatricula();
    }

    /**
     * Inicializa os elementos DOM
     */
    initializeElements() {
        this.videoElement = document.getElementById('videoElement');
        this.canvasElement = document.getElementById('canvasElement');
        this.canvasCtx = this.canvasElement.getContext('2d');
        
        // Elementos do formulário
        this.nomeInput = document.getElementById('nomeAluno');
        this.matriculaInput = document.getElementById('matricula');
        
        // Elementos de controle
        this.iniciarCameraBtn = document.getElementById('iniciarCamera');
        this.capturarFaceBtn = document.getElementById('capturarFace');
        this.pararCameraBtn = document.getElementById('pararCamera');
        this.novoCadastroBtn = document.getElementById('novoCadastro');
        
        // Elementos de status
        this.statusMessage = document.getElementById('statusMessage');
        this.qualityScore = document.getElementById('qualityScore');
        this.faceCount = document.getElementById('faceCount');
        
        // Containers
        this.cameraContainer = document.getElementById('cameraContainer');
        this.resultadoContainer = document.getElementById('resultadoContainer');
    }

    /**
     * Configura os event listeners
     */
    setupEventListeners() {
        this.iniciarCameraBtn.addEventListener('click', () => this.iniciarCamera());
        this.capturarFaceBtn.addEventListener('click', () => this.capturarFace());
        this.pararCameraBtn.addEventListener('click', () => this.pararCamera());
        this.novoCadastroBtn.addEventListener('click', () => this.novoCadastro());
    }

    /**
     * Gera uma matrícula única
     */
    generateMatricula() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        const matricula = `ALU${timestamp.toString().slice(-6)}${random.toString().padStart(3, '0')}`;
        this.matriculaInput.value = matricula;
    }

    /**
     * Inicializa a câmera e o MediaPipe
     */
    async iniciarCamera() {
        try {
            if (!this.nomeInput.value.trim()) {
                this.showStatus('Por favor, digite o nome do aluno antes de iniciar a câmera.', 'error');
                return;
            }

            this.showStatus('Inicializando câmera...', 'info');
            
            // Inicializar MediaPipe FaceMesh
            this.faceMesh = new FaceMesh({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                }
            });

            this.faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            this.faceMesh.onResults((results) => this.onFaceMeshResults(results));

            // Inicializar câmera
            this.camera = new Camera(this.videoElement, {
                onFrame: async () => {
                    await this.faceMesh.send({ image: this.videoElement });
                },
                width: 640,
                height: 480
            });

            await this.camera.start();
            
            this.cameraContainer.style.display = 'block';
            this.iniciarCameraBtn.disabled = true;
            this.showStatus('Câmera iniciada. Posicione seu rosto na tela.', 'info');
            
        } catch (error) {
            console.error('Erro ao iniciar câmera:', error);
            this.showStatus('Erro ao acessar a câmera. Verifique as permissões.', 'error');
        }
    }

    /**
     * Processa os resultados do MediaPipe FaceMesh
     */
    onFaceMeshResults(results) {
        // Limpar canvas
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        this.canvasCtx.drawImage(results.image, 0, 0, this.canvasElement.width, this.canvasElement.height);

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];
            
            // Desenhar landmarks faciais
            this.drawFaceLandmarks(landmarks);
            
            // Calcular qualidade da face
            const quality = this.calculateFaceQuality(landmarks);
            this.updateFaceQuality(quality, results.multiFaceLandmarks.length);
            
            // Armazenar dados faciais para captura
            this.faceData = {
                landmarks: landmarks,
                quality: quality,
                timestamp: Date.now()
            };
            
            // Habilitar captura se qualidade for boa
            this.capturarFaceBtn.disabled = quality < this.qualityThreshold;
            
            // Captura automática se qualidade for excelente
            if (quality > 0.9 && !this.isCapturing) {
                setTimeout(() => {
                    if (this.faceData && this.faceData.quality > 0.9) {
                        this.capturarFace();
                    }
                }, 1000);
            }
            
        } else {
            this.faceCount.textContent = '0';
            this.qualityScore.textContent = '0%';
            this.capturarFaceBtn.disabled = true;
            this.faceData = null;
        }

        this.canvasCtx.restore();
    }

    /**
     * Desenha os landmarks faciais no canvas
     */
    drawFaceLandmarks(landmarks) {
        // Desenhar contorno do rosto
        this.canvasCtx.strokeStyle = '#00FF00';
        this.canvasCtx.lineWidth = 2;
        this.canvasCtx.beginPath();
        
        // Contorno facial (pontos específicos do MediaPipe)
        const faceOval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
        
        for (let i = 0; i < faceOval.length; i++) {
            const point = landmarks[faceOval[i]];
            const x = point.x * this.canvasElement.width;
            const y = point.y * this.canvasElement.height;
            
            if (i === 0) {
                this.canvasCtx.moveTo(x, y);
            } else {
                this.canvasCtx.lineTo(x, y);
            }
        }
        this.canvasCtx.closePath();
        this.canvasCtx.stroke();
        
        // Desenhar pontos dos olhos
        this.drawEyeLandmarks(landmarks);
    }

    /**
     * Desenha landmarks dos olhos
     */
    drawEyeLandmarks(landmarks) {
        this.canvasCtx.fillStyle = '#FF0000';
        
        // Olho esquerdo
        const leftEye = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
        // Olho direito  
        const rightEye = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
        
        [leftEye, rightEye].forEach(eye => {
            eye.forEach(pointIndex => {
                const point = landmarks[pointIndex];
                const x = point.x * this.canvasElement.width;
                const y = point.y * this.canvasElement.height;
                
                this.canvasCtx.beginPath();
                this.canvasCtx.arc(x, y, 2, 0, 2 * Math.PI);
                this.canvasCtx.fill();
            });
        });
    }

    /**
     * Calcula a qualidade da face detectada
     */
    calculateFaceQuality(landmarks) {
        if (!landmarks || landmarks.length === 0) return 0;
        
        // Calcular tamanho da face
        const faceWidth = Math.abs(landmarks[234].x - landmarks[454].x);
        const faceHeight = Math.abs(landmarks[10].y - landmarks[152].y);
        
        // Qualidade baseada no tamanho (faces muito pequenas ou grandes são penalizadas)
        let sizeQuality = 1.0;
        if (faceWidth < 0.2 || faceWidth > 0.8) sizeQuality *= 0.5;
        if (faceHeight < 0.2 || faceHeight > 0.8) sizeQuality *= 0.5;
        
        // Calcular simetria facial
        const leftEyeX = landmarks[33].x;
        const rightEyeX = landmarks[362].x;
        const noseX = landmarks[1].x;
        const faceCenterX = (leftEyeX + rightEyeX) / 2;
        const symmetryScore = 1 - Math.abs(noseX - faceCenterX) * 2;
        
        // Calcular estabilidade (baseado em landmarks bem definidos)
        const stabilityScore = Math.min(1.0, landmarks.length / 468);
        
        // Pontuação final
        const finalQuality = (sizeQuality * 0.4 + symmetryScore * 0.3 + stabilityScore * 0.3);
        return Math.max(0, Math.min(1, finalQuality));
    }

    /**
     * Atualiza a interface com informações de qualidade
     */
    updateFaceQuality(quality, faceCount) {
        this.qualityScore.textContent = `${Math.round(quality * 100)}%`;
        this.faceCount.textContent = faceCount.toString();
        
        if (quality > 0.8) {
            this.showStatus('Excelente! Face detectada com alta qualidade.', 'success');
        } else if (quality > 0.6) {
            this.showStatus('Boa qualidade. Você pode capturar a face.', 'info');
        } else {
            this.showStatus('Posicione melhor seu rosto na câmera.', 'info');
        }
    }

    /**
     * Captura os dados faciais
     */
    async capturarFace() {
        if (!this.faceData || this.isCapturing) return;
        
        this.isCapturing = true;
        this.capturarFaceBtn.disabled = true;
        
        try {
            this.showStatus('Capturando dados faciais...', 'info');
            
            // Criar snapshot da imagem
            const canvas = document.createElement('canvas');
            canvas.width = this.videoElement.videoWidth;
            canvas.height = this.videoElement.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(this.videoElement, 0, 0);
            const imageData = canvas.toDataURL('image/jpeg', 0.8);
            
            // Preparar dados do aluno
            const alunoData = {
                matricula: this.matriculaInput.value,
                nome: this.nomeInput.value.trim(),
                dadosFaciais: {
                    landmarks: this.faceData.landmarks,
                    quality: this.faceData.quality,
                    image: imageData,
                    capturedAt: new Date().toISOString()
                },
                cadastradoEm: new Date().toISOString()
            };
            
            // Salvar no IndexedDB
            await this.salvarAluno(alunoData);
            
            this.showStatus('Face capturada com sucesso!', 'success');
            this.pararCamera();
            this.mostrarResultado(alunoData);
            
        } catch (error) {
            console.error('Erro ao capturar face:', error);
            this.showStatus('Erro ao capturar dados faciais.', 'error');
        } finally {
            this.isCapturing = false;
        }
    }

    /**
     * Salva os dados do aluno no IndexedDB
     */
    async salvarAluno(alunoData) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                const transaction = db.transaction(['alunos'], 'readwrite');
                const store = transaction.objectStore('alunos');
                
                const addRequest = store.add(alunoData);
                addRequest.onsuccess = () => resolve();
                addRequest.onerror = () => reject(addRequest.error);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains('alunos')) {
                    const store = db.createObjectStore('alunos', { keyPath: 'matricula' });
                    store.createIndex('nome', 'nome', { unique: false });
                }
                if (!db.objectStoreNames.contains('acessos')) {
                    const acessoStore = db.createObjectStore('acessos', { keyPath: 'id', autoIncrement: true });
                    acessoStore.createIndex('matricula', 'matricula', { unique: false });
                    acessoStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
            };
        });
    }

    /**
     * Para a câmera
     */
    pararCamera() {
        if (this.camera) {
            this.camera.stop();
            this.camera = null;
        }
        
        if (this.faceMesh) {
            this.faceMesh.close();
            this.faceMesh = null;
        }
        
        this.cameraContainer.style.display = 'none';
        this.iniciarCameraBtn.disabled = false;
        this.isCapturing = false;
    }

    /**
     * Mostra o resultado do cadastro
     */
    mostrarResultado(alunoData) {
        const dadosDiv = document.getElementById('dadosAluno');
        dadosDiv.innerHTML = `
            <p><strong>Matrícula:</strong> ${alunoData.matricula}</p>
            <p><strong>Nome:</strong> ${alunoData.nome}</p>
            <p><strong>Qualidade Facial:</strong> ${Math.round(alunoData.dadosFaciais.quality * 100)}%</p>
            <p><strong>Data/Hora:</strong> ${new Date(alunoData.cadastradoEm).toLocaleString('pt-BR')}</p>
        `;
        
        this.resultadoContainer.style.display = 'block';
    }

    /**
     * Reinicia o formulário para novo cadastro
     */
    novoCadastro() {
        this.nomeInput.value = '';
        this.generateMatricula();
        this.resultadoContainer.style.display = 'none';
        this.faceData = null;
        this.showStatus('Pronto para novo cadastro.', 'info');
    }

    /**
     * Exibe mensagens de status
     */
    showStatus(message, type) {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message status-${type}`;
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new CadastroAluno();
});