// Fantasy Game Interface JavaScript
// Simplified Look Around System Implementation

// Speech Recognition Controller
class SpeechController {
    constructor(gameController) {
        this.gameController = gameController;
        this.recognition = null;
        this.isActive = false;
        this.isListening = false;
        this.statusIndicator = null;
        this.debugPanel = null;
        this.lastTranscript = '';
        this.lastConfidence = 0;
        this.lastProcessedCommand = '';
        
        // Voice commands mapping
        this.voiceCommands = {
            movement: {
                'direita': () => this.gameController.moveByVoice('right'),
                'esquerda': () => this.gameController.moveByVoice('left')
            },
            actions: {
                'mapa': () => this.gameController.openMapModal(),
                'fechar': () => this.gameController.closeAllModals(),
                'fogo': () => this.gameController.magicSystem?.castFireball(),
                'bola de fogo': () => this.gameController.magicSystem?.castFireball(),
                'bola de': () => this.gameController.magicSystem?.castFireball(),
                'gelo': () => this.gameController.magicSystem?.castBlizzard(),
                'nevasca': () => this.gameController.magicSystem?.castBlizzard(),
                'trovão': () => this.gameController.magicSystem?.castThunder(),
                'raio': () => this.gameController.magicSystem?.castThunder(),
                'choque do trovão': () => this.gameController.magicSystem?.castThunder(),
                'pikachu': () => this.gameController.magicSystem?.castThunder(),
                'choque': () => this.gameController.magicSystem?.castThunder(),
                'bolsa': () => this.gameController.openInventoryModal(),
                'mochila': () => this.gameController.openInventoryModal(),
                'inventário': () => this.gameController.openInventoryModal(),
                'água': () => this.gameController.magicSystem?.castWave(),
                'onda': () => this.gameController.magicSystem?.castWave(),
                'squirtle': () => this.gameController.magicSystem?.castWave(),
                'surf': () => this.gameController.magicSystem?.castWave(),
                'morre diabo': () => this.gameController.magicSystem?.castDeathSkull(),
                'quest': () => this.gameController.openQuestModal(),
                'quests': () => this.gameController.openQuestModal(),
                'missão': () => this.gameController.openQuestModal(),
                'missões': () => this.gameController.openQuestModal()
            }
        };
        
        this.init();
        this.showConfirmationModal(); // Auto-show modal on load
    }
    
    init() {
        this.setupStatusIndicator();
        this.setupDebugPanel();
        
        // Check if Web Speech API is supported
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.log('Web Speech API não é suportada neste navegador');
            return;
        }
        
        // Initialize speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // Configure recognition
        this.recognition.continuous = true;
        this.recognition.interimResults = false;
        this.recognition.lang = 'pt-BR';
        
        // Event listeners
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateStatusIndicator();
            console.log('Reconhecimento de voz iniciado');
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            this.updateStatusIndicator();
            // Restart if still active
            if (this.isActive) {
                setTimeout(() => {
                    if (this.isActive) {
                        this.recognition.start();
                    }
                }, 100);
            }
        };
        
        this.recognition.onresult = (event) => {
            const lastResult = event.results[event.results.length - 1];
            if (lastResult.isFinal) {
                const transcript = lastResult[0].transcript.toLowerCase().trim();
                const confidence = lastResult[0].confidence;
                
                // Update debug info
                this.lastTranscript = transcript;
                this.lastConfidence = confidence;
                
                console.log('Comando de voz detectado:', transcript, 'Confiança:', confidence);
                this.processVoiceCommand(transcript);
                this.updateDebugPanel();
            }
        };
        
        this.recognition.onerror = (event) => {
            console.log('Erro no reconhecimento de voz:', event.error);
            
            // Update debug with error information
            if (this.debugPanel.rawSpeech) {
                this.debugPanel.rawSpeech.textContent = `Erro: ${event.error}`;
                this.debugPanel.rawSpeech.className = 'debug-value error';
            }
            
            // Check for specific errors and provide hints
            let errorHint = '';
            switch(event.error) {
                case 'not-allowed':
                    errorHint = 'Permissão negada - verifique configurações do microfone';
                    break;
                case 'no-speech':
                    errorHint = 'Nenhuma fala detectada - teste seu microfone';
                    break;
                case 'audio-capture':
                    errorHint = 'Erro de captura de áudio - microfone pode estar ocupado';
                    break;
                case 'network':
                    errorHint = 'Erro de rede - serviço de reconhecimento indisponível';
                    break;
            }
            
            if (errorHint && this.debugPanel.processed) {
                this.debugPanel.processed.textContent = errorHint;
                this.debugPanel.processed.className = 'debug-value error';
            }
        };
    }
    
    processVoiceCommand(transcript) {
        let commandProcessed = false;
        
        // Check movement commands
        for (const [command, action] of Object.entries(this.voiceCommands.movement)) {
            if (transcript.includes(command)) {
                console.log(`Executando comando de movimento: ${command}`);
                this.lastProcessedCommand = `Movimento: ${command} (50px)`;
                action();
                commandProcessed = true;
                break;
            }
        }
        
        // Check action commands if movement not found
        if (!commandProcessed) {
            for (const [command, action] of Object.entries(this.voiceCommands.actions)) {
                if (transcript.includes(command)) {
                    console.log(`Executando comando de ação: ${command}`);
                    this.lastProcessedCommand = `Ação: ${command}`;
                    action();
                    commandProcessed = true;
                    break;
                }
            }
        }
        
        if (!commandProcessed) {
            console.log('Comando de voz não reconhecido:', transcript);
            this.lastProcessedCommand = 'Não reconhecido';
        }
        
        this.updateDebugPanel();
    }
    
    setupStatusIndicator() {
        // Use the fixed status indicator in top-left corner
        this.statusIndicator = document.getElementById('voiceStatusFixed');
        if (!this.statusIndicator) {
            console.error('Voice status indicator not found!');
        }
    }
    
    setupDebugPanel() {
        this.debugPanel = {
            status: document.getElementById('debugStatus'),
            permission: document.getElementById('debugPermission'),
            microphone: document.getElementById('debugMicrophone'),
            listening: document.getElementById('debugListening'),
            rawSpeech: document.getElementById('debugRawSpeech'),
            lastCommand: document.getElementById('debugLastCommand'),
            confidence: document.getElementById('debugConfidence'),
            processed: document.getElementById('debugProcessed')
        };
        
        // Initialize debug values
        this.updateDebugPanel();
        this.checkMicrophonePermissions();
        this.detectMicrophones();
    }
    
    activate() {
        if (!this.recognition) {
            console.log('Reconhecimento de voz não disponível');
            return false;
        }
        
        this.isActive = true;
        this.recognition.start();
        this.updateStatusIndicator();
        console.log('Reconhecimento de voz ativado');
        return true;
    }
    
    deactivate() {
        this.isActive = false;
        this.isListening = false;
        if (this.recognition) {
            this.recognition.stop();
        }
        this.updateStatusIndicator();
        console.log('Reconhecimento de voz desativado');
    }
    
    toggle() {
        if (this.isActive) {
            this.deactivate();
        } else {
            this.activate();
        }
    }
    
    toggleSpeechRecognition() {
        this.toggle();
    }
    
    updateStatusIndicator() {
        if (!this.statusIndicator) return;
        
        if (this.isActive) {
            this.statusIndicator.classList.add('active');
            if (this.isListening) {
                this.statusIndicator.classList.add('listening');
                this.statusIndicator.textContent = '🎤 Voz: Ouvindo...';
            } else {
                this.statusIndicator.classList.remove('listening');
                this.statusIndicator.textContent = '🎤 Voz: Ativo';
            }
        } else {
            this.statusIndicator.classList.remove('active', 'listening');
            this.statusIndicator.textContent = '🎤 Voz: Inativo';
        }
        
        this.updateDebugPanel();
    }
    
    updateDebugPanel() {
        if (!this.debugPanel.status) return;
        
        // Update debug information
        this.debugPanel.status.textContent = this.isActive ? 'Ativo' : 'Inativo';
        this.debugPanel.status.className = 'debug-value ' + (this.isActive ? 'active' : '');
        
        this.debugPanel.listening.textContent = this.isListening ? 'Sim' : 'Não';
        this.debugPanel.listening.className = 'debug-value ' + (this.isListening ? 'listening' : '');
        
        this.debugPanel.rawSpeech.textContent = this.lastTranscript || '--';
        this.debugPanel.rawSpeech.className = 'debug-value ' + (this.lastTranscript ? 'active' : '');
        
        this.debugPanel.lastCommand.textContent = this.lastTranscript || '--';
        this.debugPanel.confidence.textContent = this.lastConfidence ? (this.lastConfidence * 100).toFixed(1) + '%' : '--';
        this.debugPanel.processed.textContent = this.lastProcessedCommand || '--';
        this.debugPanel.processed.className = 'debug-value ' + (this.lastProcessedCommand ? 'processed' : '');
    }
    
    async checkMicrophonePermissions() {
        try {
            const permission = await navigator.permissions.query({ name: 'microphone' });
            const permissionText = permission.state === 'granted' ? 'Permitido' : 
                                 permission.state === 'denied' ? 'Negado' : 'Não perguntado';
            
            if (this.debugPanel.permission) {
                this.debugPanel.permission.textContent = permissionText;
                this.debugPanel.permission.className = 'debug-value ' + 
                    (permission.state === 'granted' ? 'active' : 
                     permission.state === 'denied' ? 'error' : '');
            }
            
            // Listen for permission changes
            permission.onchange = () => {
                this.checkMicrophonePermissions();
            };
        } catch (error) {
            console.log('Erro ao verificar permissões:', error);
            if (this.debugPanel.permission) {
                this.debugPanel.permission.textContent = 'Erro ao verificar';
            }
        }
    }
    
    async detectMicrophones() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const audioInputs = devices.filter(device => device.kind === 'audioinput');
            
            if (audioInputs.length === 0) {
                if (this.debugPanel.microphone) {
                    this.debugPanel.microphone.textContent = 'Nenhum encontrado';
                    this.debugPanel.microphone.className = 'debug-value error';
                }
                return;
            }
            
            // Try to get the default microphone
            const defaultMic = audioInputs.find(device => device.deviceId === 'default') || audioInputs[0];
            const micName = defaultMic.label || `Microfone ${audioInputs.length > 1 ? '(1 de ' + audioInputs.length + ')' : ''}`;
            
            if (this.debugPanel.microphone) {
                this.debugPanel.microphone.textContent = micName;
                this.debugPanel.microphone.className = 'debug-value active';
            }
            
            console.log('Microfones detectados:', audioInputs.map(mic => mic.label || 'Sem nome'));
        } catch (error) {
            console.log('Erro ao detectar microfones:', error);
            if (this.debugPanel.microphone) {
                this.debugPanel.microphone.textContent = 'Erro ao detectar';
                this.debugPanel.microphone.className = 'debug-value error';
            }
        }
    }
    
    showConfirmationModal() {
        const modal = document.getElementById('speechConfirmModal');
        if (modal) {
            modal.style.display = 'block';
            
            // Handle yes button
            const yesBtn = document.getElementById('speechYes');
            const noBtn = document.getElementById('speechNo');
            
            if (yesBtn) {
                yesBtn.onclick = () => {
                    this.activate();
                    modal.style.display = 'none';
                };
            }
            
            if (noBtn) {
                noBtn.onclick = () => {
                    modal.style.display = 'none';
                };
            }
        }
    }
    
    // Method to add new voice commands (for future spells)
    addVoiceCommand(commandText, action, type = 'actions') {
        this.voiceCommands[type][commandText.toLowerCase()] = action;
        console.log(`Novo comando de voz adicionado: "${commandText}"`);
    }
}

class GameController {
    constructor() {
        this.viewport = null;
        this.minimap = null;
        this.minimapImage = null;
        this.modal = null;
        this.helpModal = null;
        this.backgroundPosition = 0; // Current X position of background
        this.viewportWidth = 0; // Will be set based on actual viewport size
        this.backgroundWidth = 0; // Will be calculated as 300% of viewport
        this.maxMovement = 0; // Will be calculated to prevent image going off-screen
        this.movementSpeed = 3; // Pixels per frame for smooth movement
        
        // Game state
        this.fakeConditionActive = false; // Toggle for normal WASD vs movement
        this.isMoving = false;
        this.animationFrame = null;
        this.movementBlocked = false; // Block movement during magic casting
        
        // Key mappings
        this.keys = {
            // Movement keys (WASD + Arrows)
            left: ['KeyA', 'ArrowLeft'],
            right: ['KeyD', 'ArrowRight'],
            up: ['KeyW', 'ArrowUp'],
            down: ['KeyS', 'ArrowDown'],
            // Toggle key for fake condition
            toggle: ['KeyT'],
            // Number keys for action slots (2-9)
            numbers: ['Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'],
            // System keys
            help: ['F1'],
            speechToggle: ['KeyF'],
            inventory: ['KeyI'],
            quest: ['KeyQ']
        };
        
        this.pressedKeys = new Set();
        this.activeMovement = {
            left: false,
            right: false
        };
        
        // Initialize magic system
        this.magicSystem = null;
        
        // Initialize speech controller
        this.speechController = null;
        
        // Player stats
        this.playerStats = {
            health: {
                current: 5000,
                max: 5000
            },
            mana: {
                current: 1000,
                max: 1000
            }
        };
        
        // Chain pull system
        this.chainPullActive = false;
        this.battleModeActive = false;
        this.playerDead = false;
        
        // Player marks system
        this.playerMarks = this.loadPlayerMarks();
        this.currentMarkId = Date.now();
        this.selectedMark = null;
        this.pendingMarkPosition = null;
        
        // Death system
        this.playerDead = false;
        
        // Elemental status effects
        this.elementalEffects = {
            wizard: { effect: null, endTime: 0 },
            monster: { effect: null, endTime: 0 }
        };
        this.holdingChains = [];
        this.chainedToMonster = false;
        
        this.init();
    }
    
    init() {
        this.viewport = document.getElementById('viewport');
        this.minimap = document.getElementById('minimap');
        this.minimapImage = document.getElementById('minimapImage');
        this.modal = document.getElementById('mapModal');
        this.helpModal = document.getElementById('helpModal');
        
        this.calculateDimensions();
        this.setupEventListeners();
        this.updateBackgroundPosition();
        this.startMovementLoop();
        
        // Initialize magic system
        this.magicSystem = new MagicSystem(this);
        
        // Initialize speech controller
        this.speechController = new SpeechController(this);
        
        // Initialize monster system
        this.initializeMonsterSystem();
        
        // Initialize conversation system
        this.conversationState = {
            hasSpokenToJovem: false,
            hasDecidedFate: false,
            hasSpokenToMago: false
        };
        this.wizardConversationInitialized = false;
        this.movementBlockedMessageShown = false;
        
        // Initialize quest system
        this.questSystem = {
            quests: {
                'tutorial': {
                    id: 'tutorial',
                    title: 'Converse com o Mago Ancião',
                    description: 'Fale com o Mago Ancião para aprender sobre este mundo e seus perigos.',
                    status: 'active',
                    icon: '🎯'
                },
                'explore-world': {
                    id: 'explore-world',
                    title: 'Descubra mais sobre o mundo',
                    description: 'Explore o ambiente e descubra os segredos deste reino mágico.',
                    status: 'inactive',
                    icon: '🗺️'
                },
                'help-world': {
                    id: 'help-world',
                    title: 'Ajude a livrar o mundo dos Omvej',
                    description: 'Use suas habilidades mágicas para proteger o reino das criaturas corrompidas.',
                    status: 'inactive',
                    icon: '⚔️'
                },
                'defeat-omvej': {
                    id: 'defeat-omvej',
                    title: 'Derrote o Omvej do Vale Mental',
                    description: 'Use suas magias para derrotar a criatura corrompida que ataca tudo ao redor.',
                    status: 'inactive',
                    icon: '👹'
                },
                'choose-fate': {
                    id: 'choose-fate',
                    title: 'Decida o Destino do Jovem Lamentável',
                    description: 'Após descobrir a verdade, escolha entre piedade ou justiça.',
                    status: 'inactive',
                    icon: '⚖️'
                }
            },
            panelCollapsed: false
        };
        
        // Initialize wizard conversation
        setTimeout(() => {
            this.initializeWizardConversation();
        }, 1000); // Wait for DOM to be ready
        
        // Setup quest system
        this.setupQuestSystem();
        
        // Initialize player marks system
        this.initializePlayerMarksSystem();
        
        // Initialize player stats UI
        this.initializePlayerStatsUI();
        
        // Start regeneration system
        this.startRegeneration();
        
        console.log('Controlador do Jogo inicializado!');
        console.log('💡 Pressione F1 para guia completo de ajuda e controles!');
        console.log('Início Rápido: WASD para olhar ao redor, 5 para Bola de Fogo, T para alternar modos');
        console.log(`Viewport: ${this.viewportWidth}px, Fundo: ${this.backgroundWidth}px, Movimento máximo: ${this.maxMovement}px`);
    }
    
    calculateDimensions() {
        if (!this.viewport) return;
        
        // Get the actual viewport dimensions
        const parent = this.viewport.parentElement;
        this.viewportWidth = parent.clientWidth;
        
        // Background is 300% of viewport width
        this.backgroundWidth = this.viewportWidth * 3;
        
        // Maximum movement: background can move until its right edge reaches viewport's right edge
        // This means: (backgroundWidth - viewportWidth) is the maximum we can move left
        this.maxMovement = this.backgroundWidth - this.viewportWidth;
        
        // Start at center position (middle of the image)
        this.backgroundPosition = this.maxMovement / 2;
        
        console.log(`Calculated dimensions - Viewport: ${this.viewportWidth}px, Background: ${this.backgroundWidth}px, Max: ${this.maxMovement}px`);
        console.log(`Starting at center position: ${this.backgroundPosition}px`);
    }
    
    // Player Stats Management
    initializePlayerStatsUI() {
        this.updateHealthBar();
        this.updateManaBar();
        console.log('❤️ Player stats UI initialized!');
    }
    
    updateHealthBar() {
        const healthFill = document.getElementById('playerHealthFill');
        const healthText = document.getElementById('playerHealthText');
        
        if (healthFill && healthText) {
            const percentage = (this.playerStats.health.current / this.playerStats.health.max) * 100;
            healthFill.style.width = percentage + '%';
            healthText.textContent = `${this.playerStats.health.current} / ${this.playerStats.health.max}`;
        }
    }
    
    updateManaBar() {
        const manaFill = document.getElementById('playerManaFill');
        const manaText = document.getElementById('playerManaText');
        
        if (manaFill && manaText) {
            const percentage = (this.playerStats.mana.current / this.playerStats.mana.max) * 100;
            manaFill.style.width = percentage + '%';
            manaText.textContent = `${this.playerStats.mana.current} / ${this.playerStats.mana.max}`;
        }
    }
    
    // Modify player health
    modifyHealth(amount) {
        // Block health changes if player is dead
        if (this.playerDead) {
            return;
        }
        
        this.playerStats.health.current = Math.max(0, Math.min(this.playerStats.health.max, this.playerStats.health.current + amount));
        this.updateHealthBar();
        
        if (amount < 0) {
            console.log(`💔 Player took ${Math.abs(amount)} damage! Health: ${this.playerStats.health.current}/${this.playerStats.health.max}`);
        } else if (amount > 0) {
            console.log(`❤️ Player healed ${amount} HP! Health: ${this.playerStats.health.current}/${this.playerStats.health.max}`);
        }
        
        // Check if player died
        if (this.playerStats.health.current <= 0) {
            console.log('☠️ Player died!');
            this.handlePlayerDeath();
        }
    }
    
    // Modify player mana
    modifyMana(amount) {
        this.playerStats.mana.current = Math.max(0, Math.min(this.playerStats.mana.max, this.playerStats.mana.current + amount));
        this.updateManaBar();
        
        if (amount < 0) {
            console.log(`⚡ Player used ${Math.abs(amount)} mana! Mana: ${this.playerStats.mana.current}/${this.playerStats.mana.max}`);
        } else if (amount > 0) {
            console.log(`✨ Player restored ${amount} mana! Mana: ${this.playerStats.mana.current}/${this.playerStats.mana.max}`);
        }
    }
    
    // Start regeneration system
    startRegeneration() {
        // Regenerate mana every 2 seconds
        setInterval(() => {
            if (this.playerStats.mana.current < this.playerStats.mana.max) {
                this.modifyMana(2); // Regenerate 2 mana per tick
            }
            
            // Regenerate health every 5 seconds (slower)
            if (this.playerStats.health.current < this.playerStats.health.max) {
                this.modifyHealth(1); // Regenerate 1 health per tick
            }
            
            // Check for chain pull effect
            this.checkMonsterChainPull();
        }, 2000); // Every 2 seconds
        
        console.log('🔄 Regeneration system started!');
    }
    
    // Check if monster should pull player with chains
    checkMonsterChainPull() {
        // Don't pull if battle mode is already active
        if (this.battleModeActive) return;
        
        const monster = document.querySelector('.monster-npc');
        if (!monster || monster.style.display === 'none') return;
        
        const monsterRect = monster.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Check if monster is fully visible on screen
        const isFullyVisible = (
            monsterRect.left >= 0 &&
            monsterRect.right <= viewportWidth &&
            monsterRect.top >= 0 &&
            monsterRect.bottom <= viewportHeight
        );
        
        if (isFullyVisible && !this.chainPullActive) {
            this.triggerChainPull();
            
            // Activate monster quest on first encounter
            if (!this.monsterEncountered) {
                this.monsterEncountered = true;
                this.onMonsterFirstEncounter();
                
                // Create curse reversal button when monster is first encountered
                setTimeout(() => {
                    this.createCurseReversalButton();
                }, 2000); // After chain pull animation
            }
        }
    }
    
    // Trigger the chain pull effect
    triggerChainPull() {
        if (this.chainPullActive) return; // Prevent multiple activations
        
        this.chainPullActive = true;
        console.log('⛓️ Monster chains activated! Pulling player...');
        
        // Create chain container
        const chainContainer = document.createElement('div');
        chainContainer.className = 'chain-container active';
        document.body.appendChild(chainContainer);
        
        // Create screen pull effect
        const pullEffect = document.createElement('div');
        pullEffect.className = 'chain-pull-effect';
        document.body.appendChild(pullEffect);
        
        // Get monster position
        const monster = document.querySelector('.monster-npc');
        const monsterRect = monster.getBoundingClientRect();
        
        // Skip chain creation - just use pull effect
        
        // Force move player toward monster
        setTimeout(() => {
            this.moveTowardMonster();
        }, 1000);
        
        // Hide pulling chains after pull starts
        setTimeout(() => {
            chainContainer.classList.remove('active');
        }, 1800);
        
        // Clean up chains and activate battle mode after pull
        setTimeout(() => {
            chainContainer.remove();
            pullEffect.remove();
            this.chainPullActive = false;
            this.activateBattleMode();
            console.log('⛓️ Chain pull completed - Battle mode activated!');
        }, 2800);
    }
    
    // Create individual chain

    
    // Move player view toward monster
    moveTowardMonster() {
        const monster = document.querySelector('.monster-npc');
        if (!monster) return;
        
        // Get current background position
        const currentPos = this.backgroundPosition;
        
        // Monster is at 70% of background width, we need to position viewport so monster appears at center
        // Calculate exact position to center the monster
        const monsterBackgroundPos = this.backgroundWidth * 0.7; // Monster's absolute position in background
        const viewportCenter = this.viewportWidth / 2; // Center of viewport
        const targetPos = monsterBackgroundPos - viewportCenter; // Background position to center monster
        
        // Clamp to valid range
        const clampedTargetPos = Math.max(0, Math.min(this.maxMovement, targetPos));
        
        // Smooth movement toward monster
        const steps = 30;
        const stepSize = (clampedTargetPos - currentPos) / steps;
        let currentStep = 0;
        
        const moveInterval = setInterval(() => {
            if (currentStep >= steps) {
                clearInterval(moveInterval);
                return;
            }
            
            this.backgroundPosition += stepSize;
            this.backgroundPosition = Math.max(0, Math.min(this.maxMovement, this.backgroundPosition));
            this.updateBackgroundPosition();
            currentStep++;
        }, 50); // Smooth 1.5 second movement
        
        // Player is now in battle position
        setTimeout(() => {
            console.log('⛓️ You are pulled into battle position!');
        }, 1500);
    }
    
    // Activate battle mode (blocks movement like magic casting)
    activateBattleMode() {
        this.battleModeActive = true;
        this.movementBlocked = true;
        
        console.log('⚔️ Battle mode activated! Movement blocked until monster is defeated.');
        
        // Add visual indicator for battle mode
        this.showBattleModeIndicator();
        
        // Start monster combat system
        this.startMonsterCombat();
    }
    
    // Deactivate battle mode when monster is killed
    deactivateBattleMode() {
        console.log('🔄 Deactivating battle mode...');
        console.log('  - Before: battleModeActive =', this.battleModeActive);
        console.log('  - Before: movementBlocked =', this.movementBlocked);
        console.log('  - Before: monsterCombatActive =', this.monsterCombatActive);
        
        this.battleModeActive = false;
        this.movementBlocked = false;
        this.monsterCombatActive = false;
        
        console.log('✅ Battle mode deactivated! Movement restored.');
        console.log('  - After: battleModeActive =', this.battleModeActive);
        console.log('  - After: movementBlocked =', this.movementBlocked);
        console.log('  - After: monsterCombatActive =', this.monsterCombatActive);
        
        // Remove visual indicator
        this.hideBattleModeIndicator();
    }
    
    // Show battle mode visual indicator
    showBattleModeIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'battleModeIndicator';
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(139, 0, 0, 0.9);
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            font-weight: bold;
            font-size: 18px;
            z-index: 1000;
            border: 2px solid #ff4444;
            box-shadow: 0 0 20px rgba(139, 0, 0, 0.8);
            animation: battlePulse 2s ease-in-out infinite;
            text-align: center;
        `;
        indicator.textContent = '⚔️ BATTLE MODE - Defeat the Monster! ⚔️';
        document.body.appendChild(indicator);
        
        // Add battle pulse animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes battlePulse {
                0%, 100% { opacity: 0.8; transform: translate(-50%, -50%) scale(1); }
                50% { opacity: 1; transform: translate(-50%, -50%) scale(1.05); }
            }
            @keyframes float {
                0%, 100% { transform: translateX(-50%) translateY(0px); }
                50% { transform: translateX(-50%) translateY(-5px); }
            }
            @keyframes reactionPop {
                0% { transform: translateX(-50%) scale(0); opacity: 0; }
                50% { transform: translateX(-50%) scale(1.2); opacity: 1; }
                100% { transform: translateX(-50%) scale(1); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        // Auto-hide indicator after 3 seconds
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.style.opacity = '0';
                indicator.style.transition = 'opacity 1s';
                setTimeout(() => indicator.remove(), 1000);
            }
        }, 3000);
    }
    
    // Hide battle mode indicator
    hideBattleModeIndicator() {
        const indicator = document.getElementById('battleModeIndicator');
        if (indicator) {
            indicator.remove();
        }
    }
    
    // Monster Combat System
    startMonsterCombat() {
        this.monsterCombatActive = true;
        this.lastMonsterAttack = Date.now();
        
        console.log('👹 Monster combat system activated! Prepare for battle!');
        
        // Start combat loop with 2-second intervals
        this.monsterCombatLoop();
    }
    
    monsterCombatLoop() {
        if (!this.battleModeActive || !this.monsterCombatActive || this.monsterCurrentHealth <= 0 || this.playerDead || this.monsterDefeated) {
            console.log('🛑 Combat loop stopped - conditions not met');
            return; // Stop combat if conditions aren't met
        }
        
        const now = Date.now();
        const timeSinceLastAttack = now - this.lastMonsterAttack;
        
        if (timeSinceLastAttack >= 6000) { // 6 seconds between attacks
            this.executeMonsterSkill();
            this.lastMonsterAttack = now;
        }
        
        // Continue loop
        setTimeout(() => this.monsterCombatLoop(), 100);
    }
    
    executeMonsterSkill() {
        // Update time-based effects
        this.updateMonsterEffects();
        
        const now = Date.now();
        
        // Choose random skill with smart filtering
        const availableSkills = this.monsterSkills.filter(skill => {
            // Basic cooldown check
            if (now < skill.cooldown) return false;
            
            // Don't use Stone Armor if already active
            if (skill.name === 'Stone Armor' && now < this.monsterDefenseEndTime) {
                console.log('🛡️ Skipping Stone Armor - already active');
                return false;
            }
            
            return true;
        });
        
        if (availableSkills.length === 0) {
            console.log('👹 No available skills - waiting...');
            return;
        }
        
        const randomSkill = availableSkills[Math.floor(Math.random() * availableSkills.length)];
        this.useMonsterSkill(randomSkill);
    }
    
    useMonsterSkill(skill) {
        console.log(`👹 Monster uses ${skill.name}: ${skill.description}`);
        
        switch(skill.name) {
            case 'Shadow Strike':
                this.shadowStrike(skill);
                break;
            case 'Poison Cloud':
                this.poisonCloud(skill);
                break;
            case 'Life Drain':
                this.lifeDrain(skill);
                break;
            case 'Stone Armor':
                this.stoneArmor(skill);
                break;
            case 'Earthquake':
                this.earthquake(skill);
                break;
        }
        
        // Set cooldown (optional future feature)
        skill.cooldown = Date.now() + (skill.baseCooldown || 0);
    }
    
    // Monster Skills Implementation
    shadowStrike(skill) {
        const damage = skill.damage;
        this.modifyHealth(-damage);
        this.showMonsterSkillEffect('shadow-strike', '🗡️💀 SHADOW STRIKE!');
        console.log(`⚔️ Shadow Strike deals ${damage} dark damage!`);
    }
    
    poisonCloud(skill) {
        const damage = skill.damage;
        this.modifyHealth(-damage);
        
        // Apply poison DoT
        this.playerPoisonEndTime = Date.now() + skill.dotDuration;
        this.showMonsterSkillEffect('poison-cloud', '☠️💚 POISON CLOUD!');
        console.log(`☠️ Poison Cloud deals ${damage} initial damage + DoT for ${skill.dotDuration/1000}s!`);
    }
    
    lifeDrain(skill) {
        const damage = skill.damage;
        const heal = skill.heal;
        
        this.modifyHealth(-damage);
        
        // Heal monster directly
        const oldHealth = this.monsterCurrentHealth;
        this.monsterCurrentHealth = Math.min(this.monsterMaxHealth, this.monsterCurrentHealth + heal);
        this.updateMonsterHealthBar();
        console.log(`🧛‍♂️ Monster healed from ${oldHealth} to ${this.monsterCurrentHealth}`);
        
        this.showMonsterSkillEffect('life-drain', '🧛‍♂️💉 LIFE DRAIN!');
        console.log(`🧛‍♂️ Life Drain: ${damage} damage to player, ${heal} healing to monster!`);
    }
    
    stoneArmor(skill) {
        this.monsterDefenseBonus = skill.defense;
        this.monsterDefenseEndTime = Date.now() + skill.duration;
        
        this.showMonsterSkillEffect('stone-armor', '🛡️🗿 STONE ARMOR!');
        
        // Add visual buff indicator
        this.showElementalEffect('monster', 'stone-armor');
        
        console.log(`🛡️ Monster gains ${skill.defense * 100}% damage reduction for ${skill.duration/1000}s!`);
    }
    
    earthquake(skill) {
        const damage = skill.damage;
        this.modifyHealth(-damage);
        
        // Screen shake effect
        this.screenShake(1000);
        this.showMonsterSkillEffect('earthquake', '🌍💥 EARTHQUAKE!');
        console.log(`🌍 Earthquake deals massive ${damage} AoE damage!`);
    }
    
    // Update time-based effects
    updateMonsterEffects() {
        const now = Date.now();
        
        // Handle poison DoT
        if (now < this.playerPoisonEndTime) {
            const poisonSkill = this.monsterSkills.find(s => s.name === 'Poison Cloud');
            if (poisonSkill && (now - this.lastMonsterAttack) % 6000 < 100) { // Every 6 seconds
                this.modifyHealth(-poisonSkill.dotDamage);
                console.log(`☠️ Poison deals ${poisonSkill.dotDamage} DoT damage!`);
            }
        }
        
        // Remove expired defense buff
        if (now >= this.monsterDefenseEndTime && this.monsterDefenseBonus > 0) {
            console.log('🛡️ Stone Armor effect expired');
            this.monsterDefenseBonus = 0;
            this.hideElementalEffect('monster');
        }
    }
    
    // Monster health management
    monsterHealth(amount) {
        const oldHealth = this.monsterCurrentHealth;
        this.monsterCurrentHealth = Math.max(0, Math.min(this.monsterMaxHealth, this.monsterCurrentHealth + amount));
        
        if (amount < 0) {
            console.log(`💔 Monster took ${Math.abs(amount)} damage! Health: ${this.monsterCurrentHealth}/${this.monsterMaxHealth}`);
        } else {
            console.log(`❤️ Monster healed ${amount} HP! Health: ${this.monsterCurrentHealth}/${this.monsterMaxHealth}`);
        }
        
        this.updateMonsterHealthBar();
        
        if (this.monsterCurrentHealth <= 0) {
            console.log('💀 Monster defeated!');
            this.onMonsterDefeated();
        }
    }
    
    // Screen shake effect
    screenShake(duration = 500) {
        const gameArea = document.querySelector('.game-area');
        if (!gameArea) return;
        
        gameArea.style.animation = `shake 0.5s ease-in-out`;
        
        setTimeout(() => {
            gameArea.style.animation = '';
        }, duration);
    }
    
    // Show monster skill visual effects
    showMonsterSkillEffect(skillType, message) {
        // Create floating damage indicator
        const effectDiv = document.createElement('div');
        effectDiv.className = `monster-skill-effect ${skillType}`;
        effectDiv.textContent = message;
        effectDiv.style.cssText = `
            position: fixed;
            top: 30%;
            left: 50%;
            transform: translateX(-50%);
            font-size: 32px;
            font-weight: bold;
            z-index: 9999;
            pointer-events: none;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
            animation: skillEffect 2s ease-out forwards;
        `;
        
        // Skill-specific colors
        switch(skillType) {
            case 'shadow-strike':
                effectDiv.style.color = '#8B0000';
                break;
            case 'poison-cloud':
                effectDiv.style.color = '#32CD32';
                break;
            case 'life-drain':
                effectDiv.style.color = '#FF1493';
                break;
            case 'stone-armor':
                effectDiv.style.color = '#696969';
                break;
            case 'earthquake':
                effectDiv.style.color = '#8B4513';
                break;
        }
        
        document.body.appendChild(effectDiv);
        
        setTimeout(() => effectDiv.remove(), 2000);
    }
    
    // Death System
    handlePlayerDeath() {
        console.log('💀 Handling player death...');
        
        // Stop all game systems immediately
        this.playerDead = true;
        this.monsterCombatActive = false;
        this.movementBlocked = true;
        this.battleModeActive = false;
        
        console.log('🛑 All game systems stopped');
        console.log('Game state:', {
            playerDead: this.playerDead,
            monsterCombatActive: this.monsterCombatActive,
            battleModeActive: this.battleModeActive
        });
        
        // Stop speech recognition
        if (this.speechController && typeof this.speechController.deactivate === 'function') {
            this.speechController.deactivate();
        }
        
        // Show death modal after brief delay for dramatic effect
        setTimeout(() => {
            this.showDeathModal();
        }, 1000);
    }
    
    showDeathModal() {
        console.log('💀 Attempting to show death modal...');
        const deathModal = document.getElementById('deathModal');
        const restartBtn = document.getElementById('deathRestartBtn');
        
        console.log('Modal elements found:', {
            deathModal: !!deathModal,
            restartBtn: !!restartBtn
        });
        
        if (!deathModal || !restartBtn) {
            console.error('Death modal elements not found!');
            // Fallback - force reload
            location.reload();
            return;
        }
        
        // Show modal with proper class and styling
        deathModal.classList.add('open');
        deathModal.style.display = 'flex';
        deathModal.style.visibility = 'visible';
        deathModal.style.opacity = '1';
        deathModal.style.zIndex = '99999';
        
        console.log('💀 Death modal should now be visible');
        console.log('Modal classes:', deathModal.classList.toString());
        console.log('Modal computed style:', getComputedStyle(deathModal).display);
        
        // Setup restart button
        restartBtn.onclick = () => {
            console.log('🔄 Restarting game...');
            location.reload();
        };
        
        // Prevent all forms of closing the modal
        this.preventModalClose(deathModal);
    }
    
    preventModalClose(modal) {
        // Prevent ESC key
        const preventEscape = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                console.log('🚫 Nice try! Use the restart button.');
                return false;
            }
        };
        
        // Prevent clicking outside modal
        const preventClickOutside = (event) => {
            if (event.target === modal) {
                event.preventDefault();
                event.stopPropagation();
                console.log('🚫 No shortcuts! Click the restart button.');
                return false;
            }
        };
        
        // Prevent all keyboard shortcuts
        const preventShortcuts = (event) => {
            // Block common shortcuts
            if (event.ctrlKey || event.altKey || event.metaKey) {
                event.preventDefault();
                event.stopPropagation();
                console.log('🚫 Keyboard shortcuts disabled! Use the restart button.');
                return false;
            }
            
            // Block F5, F12, etc.
            if (event.keyCode >= 112 && event.keyCode <= 123) {
                event.preventDefault();
                event.stopPropagation();
                console.log('🚫 Function keys disabled! Use the restart button.');
                return false;
            }
        };
        
        // Add event listeners with high priority
        document.addEventListener('keydown', preventEscape, true);
        document.addEventListener('keydown', preventShortcuts, true);
        modal.addEventListener('click', preventClickOutside, true);
        
        // Prevent context menu
        document.addEventListener('contextmenu', (event) => {
            event.preventDefault();
            console.log('🚫 Right-click disabled! Use the restart button.');
        }, true);
        
        // Block back/forward browser buttons
        window.addEventListener('popstate', (event) => {
            event.preventDefault();
            console.log('🚫 Browser navigation disabled! Use the restart button.');
            location.reload();
        }, true);
    }
    
    // Apply elemental effect to target
    applyElementalEffect(target, element, duration = 5000) {
        const now = Date.now();
        this.elementalEffects[target] = {
            effect: element,
            endTime: now + duration
        };
        
        console.log(`✨ ${target} is now affected by ${element} for ${duration/1000}s`);
        this.showElementalEffect(target, element);
    }
    
    // Check and handle elemental reactions
    checkElementalReaction(target, newElement, damage) {
        const currentEffect = this.elementalEffects[target];
        const now = Date.now();
        
        // Check if current effect is still active
        if (!currentEffect || !currentEffect.effect || now > currentEffect.endTime) {
            // No active effect, apply new element
            this.applyElementalEffect(target, newElement);
            return damage; // Normal damage
        }
        
        // Handle elemental reactions
        const currentElement = currentEffect.effect;
        let finalDamage = damage;
        let reactionOccurred = false;
        
        if (currentElement === 'water' && newElement === 'lightning') {
            // Water + Lightning = Double lightning damage
            finalDamage = damage * 2;
            console.log('⚡💧 ELECTRIFIED! Lightning damage doubled!');
            this.showReactionEffect(target, 'electrified');
            reactionOccurred = true;
        } else if (currentElement === 'water' && newElement === 'ice') {
            // Water + Ice = Freeze effect
            this.applyFreezeEffect(target);
            console.log('❄️💧 FROZEN! Target is frozen for 2 seconds!');
            this.showReactionEffect(target, 'frozen');
            reactionOccurred = true;
        }
        
        // Remove previous effect after reaction
        if (reactionOccurred) {
            this.elementalEffects[target] = { effect: null, endTime: 0 };
            this.hideElementalEffect(target);
        } else {
            // Apply new element effect if no reaction occurred
            this.applyElementalEffect(target, newElement);
        }
        
        return finalDamage;
    }
    
    // Apply freeze effect
    applyFreezeEffect(target) {
        const duration = 2000; // 2 seconds
        const now = Date.now();
        
        this.elementalEffects[target] = {
            effect: 'frozen',
            endTime: now + duration
        };
        
        // Visual freeze effect
        const targetElement = target === 'wizard' ? 
            document.getElementById('wizardNpc') : 
            document.querySelector('.monster-npc');
            
        if (targetElement) {
            targetElement.style.filter = 'brightness(0.7) hue-rotate(180deg) saturate(150%)';
            targetElement.style.animation = 'none'; // Stop idle animation
            
            setTimeout(() => {
                if (targetElement) {
                    targetElement.style.filter = '';
                    targetElement.style.animation = ''; // Restore animation
                }
                this.elementalEffects[target] = { effect: null, endTime: 0 };
                console.log(`❄️ ${target} is no longer frozen`);
            }, duration);
        }
    }
    
    // Check if target is frozen (can't attack)
    isTargetFrozen(target) {
        const effect = this.elementalEffects[target];
        const now = Date.now();
        return effect.effect === 'frozen' && now <= effect.endTime;
    }
    
    // Show elemental effect visual
    showElementalEffect(target, element) {
        const targetElement = target === 'wizard' ? 
            document.getElementById('wizardNpc') : 
            document.querySelector('.monster-npc');
            
        if (!targetElement) return;
        
        // Remove existing effect indicator
        const existingEffect = targetElement.querySelector('.elemental-effect');
        if (existingEffect) existingEffect.remove();
        
        // Create effect indicator
        const effectDiv = document.createElement('div');
        effectDiv.className = 'elemental-effect';
        effectDiv.style.cssText = `
            position: absolute;
            top: -40px;
            left: 50%;
            transform: translateX(-50%);
            font-size: 20px;
            z-index: 20;
            animation: float 2s ease-in-out infinite;
        `;
        
        switch (element) {
            case 'water':
                effectDiv.textContent = '💧';
                effectDiv.style.color = '#4FC3F7';
                break;
            case 'fire':
                effectDiv.textContent = '🔥';
                effectDiv.style.color = '#FF5722';
                break;
            case 'ice':
                effectDiv.textContent = '❄️';
                effectDiv.style.color = '#81D4FA';
                break;
            case 'lightning':
                effectDiv.textContent = '⚡';
                effectDiv.style.color = '#FFEB3B';
                break;
            case 'frozen':
                effectDiv.textContent = '🧊';
                effectDiv.style.color = '#B3E5FC';
                break;
            case 'stone-armor':
                effectDiv.textContent = '🛡️';
                effectDiv.style.color = '#696969';
                break;
            case 'death':
                effectDiv.textContent = '💀';
                effectDiv.style.color = '#FF0000';
                effectDiv.style.textShadow = '0 0 10px #FF0000';
                break;
        }
        
        targetElement.appendChild(effectDiv);
    }
    
    // Show reaction effect
    showReactionEffect(target, reactionType) {
        const targetElement = target === 'wizard' ? 
            document.getElementById('wizardNpc') : 
            document.querySelector('.monster-npc');
            
        if (!targetElement) return;
        
        const reactionDiv = document.createElement('div');
        reactionDiv.style.cssText = `
            position: absolute;
            top: -60px;
            left: 50%;
            transform: translateX(-50%);
            font-size: 24px;
            font-weight: bold;
            z-index: 25;
            animation: reactionPop 1s ease-out forwards;
        `;
        
        switch (reactionType) {
            case 'electrified':
                reactionDiv.textContent = '⚡💥 ELECTRIFIED!';
                reactionDiv.style.color = '#ffff00';
                break;
            case 'frozen':
                reactionDiv.textContent = '❄️🧊 FROZEN!';
                reactionDiv.style.color = '#00ffff';
                break;
        }
        
        targetElement.appendChild(reactionDiv);
        
        setTimeout(() => {
            if (reactionDiv.parentNode) {
                reactionDiv.remove();
            }
        }, 1000);
    }
    
    // Hide elemental effect visual
    hideElementalEffect(target) {
        const targetElement = target === 'wizard' ? 
            document.getElementById('wizardNpc') : 
            document.querySelector('.monster-npc');
            
        if (targetElement) {
            const effectDiv = targetElement.querySelector('.elemental-effect');
            if (effectDiv) effectDiv.remove();
        }
    }
    
    setupEventListeners() {
        // Keyboard event listeners
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Prevent default behavior for game keys
        document.addEventListener('keydown', (e) => {
            if (Object.values(this.keys).flat().includes(e.code)) {
                e.preventDefault();
            }
        });
        
        // Minimap click event
        if (this.minimap) {
            this.minimap.addEventListener('click', () => this.openMapModal());
        }
        
        // Modal event listeners
        if (this.modal) {
            const closeBtn = document.getElementById('modalClose');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeMapModal());
            }
            
            // Close modal when clicking outside content
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) {
                    this.closeMapModal();
                }
            });
            
            // Close modal with Escape key
            document.addEventListener('keydown', (e) => {
                if (e.code === 'Escape') {
                    const inventoryModal = document.getElementById('inventoryModal');
                    if (inventoryModal && inventoryModal.classList.contains('open')) {
                        this.closeInventoryModal();
                    } else if (this.modal.classList.contains('open')) {
                        this.closeMapModal();
                    } else if (this.helpModal && this.helpModal.classList.contains('open')) {
                        this.closeHelpModal();
                    }
                }
            });
        }
        
        // Help modal event listeners
        if (this.helpModal) {
            const helpCloseBtn = document.getElementById('helpModalClose');
            if (helpCloseBtn) {
                helpCloseBtn.addEventListener('click', () => this.closeHelpModal());
            }
            
            // Close help modal when clicking outside content
            this.helpModal.addEventListener('click', (e) => {
                if (e.target === this.helpModal) {
                    this.closeHelpModal();
                }
            });
        }
        
        // Magic spell buttons
        const div5 = document.querySelector('.div5');
        if (div5) {
            div5.addEventListener('click', () => {
                if (this.magicSystem) {
                    this.magicSystem.castFireball();
                }
            });
        }
        
        const div6 = document.querySelector('.div6');
        if (div6) {
            div6.addEventListener('click', () => {
                if (this.magicSystem) {
                    this.magicSystem.castBlizzard();
                }
            });
        }
        
        const div7 = document.querySelector('.div7');
        if (div7) {
            div7.addEventListener('click', () => {
                if (this.magicSystem) {
                    this.magicSystem.castThunder();
                }
            });
        }
        
        const div8 = document.querySelector('.div8');
        if (div8) {
            div8.addEventListener('click', () => {
                if (this.magicSystem) {
                    this.magicSystem.castWave();
                }
            });
        }
        
        const div9 = document.querySelector('.div9');
        if (div9) {
            div9.addEventListener('click', () => {
                // Quest scroll - opens quest modal
                this.openQuestModal();
            });
        }
        
        // Add heal spell to div4
        const div4 = document.querySelector('.div4');
        if (div4) {
            div4.addEventListener('click', () => {
                if (this.magicSystem) {
                    this.magicSystem.castHeal();
                }
            });
        }
        
        // Grid item hover effects (preserved from original)
        const gridItems = document.querySelectorAll('.parent > div:not(.div1)');
        gridItems.forEach((item, index) => {
            // Skip div5 as it has special styling
            if (!item.classList.contains('div5')) {
                item.addEventListener('mouseenter', function() {
                    this.style.transform = 'scale(1.05)';
                    this.style.transition = 'transform 0.2s ease';
                });
                
                item.addEventListener('mouseleave', function() {
                    this.style.transform = 'scale(1)';
                });
            }
        });
        
        // Wizard NPC interaction is now handled by the new conversation system
        
        // Father NPC interaction
        const fatherNpc = document.getElementById('fatherNpc');
        if (fatherNpc) {
            fatherNpc.addEventListener('click', () => {
                this.startConversationWith('father');
            });
        }
        
        // Inventory system
        const div2 = document.querySelector('.div2');
        if (div2) {
            div2.addEventListener('click', () => {
                this.toggleInventoryModal();
            });
        }
        
        // Inventory modal controls
        const inventoryModal = document.getElementById('inventoryModal');
        const inventoryCloseBtn = document.getElementById('inventoryModalClose');
        
        if (inventoryModal && inventoryCloseBtn) {
            inventoryCloseBtn.addEventListener('click', () => {
                this.closeInventoryModal();
            });
            
            // Close inventory when clicking outside content
            inventoryModal.addEventListener('click', (e) => {
                if (e.target === inventoryModal) {
                    this.closeInventoryModal();
                }
            });
        }
    }
    
    startMovementLoop() {
        const moveLoop = () => {
            // Check if any movement keys are active
            if (this.activeMovement.left || this.activeMovement.right) {
                this.updateMovement();
            }
            
            this.animationFrame = requestAnimationFrame(moveLoop);
        };
        
        moveLoop();
    }
    
    handleKeyDown(e) {
        // Block all inputs if player is dead
        if (this.playerDead) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        
        // Help key (F1)
        if (this.keys.help.includes(e.code)) {
            if (!this.pressedKeys.has(e.code)) {
                this.toggleHelpModal();
                this.pressedKeys.add(e.code);
            }
            return;
        }
        
        // Speech toggle key (F)
        if (this.keys.speechToggle.includes(e.code)) {
            if (!this.pressedKeys.has(e.code)) {
                this.speechController.toggleSpeechRecognition();
                this.pressedKeys.add(e.code);
            }
            return;
        }
        
        // Inventory key (I)
        if (this.keys.inventory.includes(e.code)) {
            if (!this.pressedKeys.has(e.code)) {
                this.toggleInventoryModal();
                this.pressedKeys.add(e.code);
            }
            return;
        }
        
        // Quest key (Q)
        if (this.keys.quest.includes(e.code)) {
            if (!this.pressedKeys.has(e.code)) {
                this.openQuestModal();
                this.pressedKeys.add(e.code);
            }
            return;
        }
        
        // Toggle fake condition
        if (this.keys.toggle.includes(e.code)) {
            if (!this.pressedKeys.has(e.code)) {
                this.toggleInputMode();
                this.pressedKeys.add(e.code);
            }
            return;
        }
        
        // Handle movement or normal inputs based on condition
        if (this.fakeConditionActive) {
            this.handleNormalInput(e.code);
        } else {
            this.handleMovementInput(e.code);
        }
        
        this.pressedKeys.add(e.code);
    }
    
    handleKeyUp(e) {
        this.pressedKeys.delete(e.code);
        
        // Stop movement when key is released
        if (this.keys.left.includes(e.code)) {
            this.activeMovement.left = false;
        }
        if (this.keys.right.includes(e.code)) {
            this.activeMovement.right = false;
        }
    }
    
    handleMovementInput(keyCode) {
        console.log('⌨️ Processing movement input:', keyCode);
        console.log('🔍 Movement input state check:');
        console.log('  - movementBlocked:', this.movementBlocked);
        console.log('  - battleModeActive:', this.battleModeActive);
        console.log('  - fakeConditionActive:', this.fakeConditionActive);
        
        // Start continuous movement when key is pressed
        if (this.keys.left.includes(keyCode)) {
            console.log('⬅️ Left movement key detected');
            this.activeMovement.left = true;
        } else if (this.keys.right.includes(keyCode)) {
            console.log('➡️ Right movement key detected');
            this.activeMovement.right = true;
        }
        // Handle number keys for action slots (2-9)
        else if (this.keys.numbers.includes(keyCode)) {
            console.log('🔢 Number key detected:', keyCode);
            this.handleNumberKey(keyCode);
        }
        // Note: Up/Down movement can be added later for vertical looking
    }
    
    handleNormalInput(keyCode) {
        // When fake condition is active, treat WASD as normal inputs
        let inputAction = '';
        
        if (this.keys.left.includes(keyCode)) {
            inputAction = 'Entrada Normal Esquerda';
        } else if (this.keys.right.includes(keyCode)) {
            inputAction = 'Entrada Normal Direita';
        } else if (this.keys.up.includes(keyCode)) {
            inputAction = 'Entrada Normal Cima';
        } else if (this.keys.down.includes(keyCode)) {
            inputAction = 'Entrada Normal Baixo';
        } else if (this.keys.numbers.includes(keyCode)) {
            // In normal input mode, number keys are treated as text input
            const number = keyCode.replace('Digit', '');
            inputAction = `Entrada Numérica Normal: ${number}`;
        }
        
        if (inputAction && !this.pressedKeys.has(keyCode)) {
            console.log(`Modo Entrada Normal: ${inputAction}`);
            // Add your normal input logic here
        }
    }
    
    handleNumberKey(keyCode) {
        // Extract number from keyCode (Digit2 -> 2)
        const number = parseInt(keyCode.replace('Digit', ''));
        
        // Map number to corresponding div (2->div2, 3->div3, etc.)
        const divClass = `.div${number}`;
        const targetDiv = document.querySelector(divClass);
        
        if (targetDiv && !this.pressedKeys.has(keyCode)) {
            console.log(`Ativando ${divClass} via teclado`);
            
            // Add visual feedback
            targetDiv.style.transform = 'scale(0.9)';
            setTimeout(() => {
                targetDiv.style.transform = '';
            }, 150);
            
            // Execute action based on div number
            this.executeAction(number);
        }
    }
    
    executeAction(actionNumber) {
        switch(actionNumber) {
            case 2:
                console.log('Ação 2: Futura magia/habilidade');
                // Future implementation
                break;
            case 3:
                console.log('Ação 3: Futura magia/habilidade');
                // Future implementation
                break;
            case 4:
                // Heal spell
                if (this.magicSystem) {
                    this.magicSystem.castHeal();
                }
                break;
            case 5:
                // Fireball spell
                if (this.magicSystem) {
                    this.magicSystem.castFireball();
                }
                break;
            case 6:
                // Blizzard spell
                if (this.magicSystem) {
                    this.magicSystem.castBlizzard();
                }
                break;
            case 7:
                // Thunder spell
                if (this.magicSystem) {
                    this.magicSystem.castThunder();
                }
                break;
            case 8:
                // Wave spell
                if (this.magicSystem) {
                    this.magicSystem.castWave();
                }
                break;
            case 9:
                // Quest scroll - opens quest modal
                this.openQuestModal();
                break;
            default:
                console.log(`Ação desconhecida: ${actionNumber}`);
        }
    }
    
    updateMovement() {
        // Block movement if magic is being cast or in battle mode
        if (this.movementBlocked) {
            return;
        }
        
        // Block lateral movement until player talks to mago
        if (!this.conversationState.hasSpokenToMago) {
            console.log('🔒 Movement blocked - hasSpokenToMago:', this.conversationState.hasSpokenToMago);
            // Show message if player tries to move without talking to mago
            if (this.activeMovement.left || this.activeMovement.right) {
                console.log('🚫 Showing mage conversation requirement message');
                if (!this.movementBlockedMessageShown) {
                    this.showMessage('Fale com o Mago Ancião primeiro para aprender sobre este mundo!');
                    this.movementBlockedMessageShown = true;
                    // Reset flag after 5 seconds to allow message to show again
                    setTimeout(() => {
                        this.movementBlockedMessageShown = false;
                    }, 5000);
                }
            }
            return;
        }
        
        let moved = false;
        
        // Move left (background moves right, showing more of the left side of image)
        // Don't move if we're already at the leftmost position (position 0)
        if (this.activeMovement.left && this.backgroundPosition > 0) {
            this.backgroundPosition -= this.movementSpeed;
            if (this.backgroundPosition < 0) this.backgroundPosition = 0;
            moved = true;
        }
        
        // Move right (background moves left, showing more of the right side of image)
        // Don't move if we're already at the rightmost position (max negative movement)
        if (this.activeMovement.right && this.backgroundPosition < this.maxMovement) {
            this.backgroundPosition += this.movementSpeed;
            if (this.backgroundPosition > this.maxMovement) this.backgroundPosition = this.maxMovement;
            moved = true;
        }
        
        // Update position if movement occurred
        if (moved) {
            this.updateBackgroundPosition();
        }
    }
    
    updateBackgroundPosition() {
        if (!this.viewport) return;
        
        // Apply negative translateX to move the background (opposite of position value)
        this.viewport.style.transform = `translateX(-${this.backgroundPosition}px)`;
        
        // Update wizard NPC position to stay at center of background
        this.updateWizardPosition();
        
        // Update minimap position to match main background
        this.updateMinimapPosition();
    }
    
    updateWizardPosition() {
        const wizardNpc = document.getElementById('wizardNpc');
        if (!wizardNpc) return;
        
        // Calculate wizard's position in the background
        // The wizard should stay at the center of the original background (50% of backgroundWidth)
        const backgroundCenterX = this.backgroundWidth / 2;
        
        // Calculate the wizard's position relative to the current viewport
        // When backgroundPosition = 0, wizard should be at backgroundCenterX
        // When backgroundPosition = maxMovement, wizard should be at (backgroundCenterX - maxMovement)
        const wizardRelativeX = backgroundCenterX - this.backgroundPosition;
        
        // Convert to percentage of viewport width for positioning
        const wizardXPercent = (wizardRelativeX / this.viewportWidth) * 100;
        
        // Only show wizard if it's within or near the viewport bounds (with some margin)
        const marginPercent = 10; // 10% margin on each side
        const isVisible = wizardXPercent >= -marginPercent && wizardXPercent <= (100 + marginPercent);
        
        if (isVisible) {
            wizardNpc.style.display = 'block';
            wizardNpc.style.left = `${wizardXPercent}%`;
        } else {
            wizardNpc.style.display = 'none';
        }
    }
    

    
    updateMinimapPosition() {
        if (!this.minimapImage) return;
        
        // Calculate minimap movement proportional to main background movement
        // The minimap is much smaller (120px width) compared to viewport width
        // So we need to scale the movement proportionally
        const minimapWidth = 120; // Minimap circle width
        const minimapImageWidth = minimapWidth * 3; // 300% like main background
        const movementRatio = minimapImageWidth / this.backgroundWidth; // Scale factor
        
        // Calculate scaled movement for minimap
        const minimapMovement = -this.backgroundPosition * movementRatio;
        
        this.minimapImage.style.transform = `translateX(${minimapMovement}px)`;
        
        console.log(`Minimap movement: ${minimapMovement}px (ratio: ${movementRatio.toFixed(3)})`);
    }
    
    openMapModal() {
        if (this.modal) {
            this.modal.classList.add('open');
            console.log('Modal do mapa aberto');
        }
    }
    
    closeMapModal() {
        if (this.modal) {
            this.modal.classList.remove('open');
            console.log('Modal do mapa fechado');
        }
    }
    
    toggleHelpModal() {
        if (this.helpModal) {
            if (this.helpModal.classList.contains('open')) {
                this.closeHelpModal();
            } else {
                this.openHelpModal();
            }
        }
    }
    
    openHelpModal() {
        if (this.helpModal) {
            this.helpModal.classList.add('open');
            console.log('Modal de ajuda aberto');
        }
    }
    
    closeHelpModal() {
        if (this.helpModal) {
            this.helpModal.classList.remove('open');
            console.log('Modal de ajuda fechado');
        }
    }
    
    // Inventory Modal Methods
    toggleInventoryModal() {
        const inventoryModal = document.getElementById('inventoryModal');
        if (!inventoryModal) return;
        
        if (inventoryModal.classList.contains('open')) {
            this.closeInventoryModal();
        } else {
            this.openInventoryModal();
        }
    }
    
    openInventoryModal() {
        const inventoryModal = document.getElementById('inventoryModal');
        if (inventoryModal) {
            inventoryModal.classList.add('open');
            console.log('Inventário aberto');
        }
    }
    
    closeInventoryModal() {
        const inventoryModal = document.getElementById('inventoryModal');
        if (inventoryModal) {
            inventoryModal.classList.remove('open');
            console.log('Inventário fechado');
        }
    }
    
    // Voice-specific movement method with longer distance
    moveByVoice(direction) {
        // Block movement if player is dead
        if (this.playerDead) {
            return;
        }
        
        // Block movement if magic is being cast
        if (this.movementBlocked) {
            console.log('Movimento bloqueado durante casting de magia');
            this.showMovementBlockedFeedback();
            return;
        }
        
        console.log(`Movimento por voz: ${direction}`);
        
        if (direction === 'right') {
            // Move right (increase backgroundPosition) - more than normal movement
            const movement = 50; // 50px movement for voice commands
            this.backgroundPosition += movement;
            if (this.backgroundPosition > this.maxMovement) {
                this.backgroundPosition = this.maxMovement;
            }
            console.log(`Movendo para a direita por voz (${movement}px) - Nova posição: ${this.backgroundPosition}`);
        } else if (direction === 'left') {
            // Move left (decrease backgroundPosition) - more than normal movement
            const movement = 50; // 50px movement for voice commands
            this.backgroundPosition -= movement;
            if (this.backgroundPosition < 0) {
                this.backgroundPosition = 0;
            }
            console.log(`Movendo para a esquerda por voz (${movement}px) - Nova posição: ${this.backgroundPosition}`);
        }
        
        // Update the visual position
        this.updateBackgroundPosition();
        
        // Visual feedback for voice movement
        this.showVoiceMovementFeedback(direction);
    }
    
    showMovementBlockedFeedback() {
        // Create temporary visual indicator for blocked movement
        const indicator = document.createElement('div');
        indicator.textContent = '🚫 Movimento Bloqueado';
        indicator.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 0, 0, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            font-weight: bold;
            z-index: 2000;
            pointer-events: none;
            animation: blockFeedback 1s ease-out forwards;
        `;
        
        // Add animation keyframes if not exists
        if (!document.getElementById('blockFeedbackStyle')) {
            const style = document.createElement('style');
            style.id = 'blockFeedbackStyle';
            style.textContent = `
                @keyframes blockFeedback {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                    50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(1); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(indicator);
        
        // Remove after animation
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 1000);
    }
    
    showVoiceMovementFeedback(direction) {
        // Create temporary visual indicator for voice movement
        const indicator = document.createElement('div');
        indicator.textContent = direction === 'right' ? '➡️ Direita' : '⬅️ Esquerda';
        indicator.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 150, 255, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            font-weight: bold;
            z-index: 2000;
            pointer-events: none;
            animation: voiceFeedback 1s ease-out forwards;
        `;
        
        // Add animation keyframes if not exists
        if (!document.getElementById('voiceFeedbackStyle')) {
            const style = document.createElement('style');
            style.id = 'voiceFeedbackStyle';
            style.textContent = `
                @keyframes voiceFeedback {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                    50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(1); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(indicator);
        
        // Remove after animation
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.parentNode.removeChild(indicator);
            }
        }, 1000);
    }
    
    // Helper methods for speech controller (kept for compatibility)
    simulateKeyPress(key) {
        const keyCode = this.getKeyCodeFromString(key);
        if (keyCode) {
            if (key === 'direita') {
                this.activeMovement.right = true;
                setTimeout(() => {
                    this.activeMovement.right = false;
                }, 200); // Simulate brief key press
            } else if (key === 'esquerda') {
                this.activeMovement.left = true;
                setTimeout(() => {
                    this.activeMovement.left = false;
                }, 200); // Simulate brief key press
            }
        }
    }
    
    getKeyCodeFromString(key) {
        const keyMap = {
            'direita': 'KeyD',
            'esquerda': 'KeyA',
            'cima': 'KeyW',
            'baixo': 'KeyS'
        };
        return keyMap[key] || null;
    }
    
    closeAllModals() {
        this.closeMapModal();
        this.closeHelpModal();
        this.closeInventoryModal();
        
        // Close speech confirmation modal if it exists
        const speechModal = document.getElementById('speechConfirmModal');
        if (speechModal && speechModal.style.display === 'block') {
            speechModal.style.display = 'none';
        }
    }
    
    toggleInputMode() {
        this.fakeConditionActive = !this.fakeConditionActive;
        console.log(`Modo de Entrada: ${this.fakeConditionActive ? 'Entradas Normais' : 'Movimento de Olhar ao Redor'}`);
        
        // Visual feedback
        const overlay = document.querySelector('.game-overlay');
        if (overlay) {
            const modeText = overlay.querySelector('.mode-indicator') || document.createElement('div');
            modeText.className = 'mode-indicator';
            modeText.style.cssText = 'font-size: 12px; margin-top: 20px; color: #f39c12;';
            modeText.textContent = `Modo: ${this.fakeConditionActive ? 'Entrada Normal' : 'Olhar ao Redor'}`;
            
            if (!overlay.querySelector('.mode-indicator')) {
                overlay.appendChild(modeText);
            }
        }
    }
    
    // Monster System Methods - DENTRO da classe GameController
    initializeMonsterSystem() {
        console.log('🔧 Inicializando sistema do monstro...');
        
        // Configurar valores de vida
        this.monsterMaxHealth = 100000; // Boss-level health for extended combat
        this.monsterCurrentHealth = this.monsterMaxHealth;
        
        // Flag to track if player has encountered monster
        this.monsterEncountered = false;
        this.monsterDefeated = false;
        
        // Monster combat system
        this.monsterSkills = [
            {
                name: 'Shadow Strike',
                damage: 1000,
                cooldown: 0,
                description: 'A swift dark attack that pierces through defenses'
            },
            {
                name: 'Poison Cloud',
                damage: 600,
                dotDamage: 200,
                dotDuration: 6000,
                cooldown: 0,
                description: 'Creates toxic cloud that deals damage over time'
            },
            {
                name: 'Life Drain',
                damage: 800,
                heal: 2000,
                cooldown: 0,
                description: 'Drains player life to heal monster'
            },
            {
                name: 'Stone Armor',
                defense: 0.5,
                duration: 8000,
                cooldown: 0,
                description: 'Reduces incoming damage by 50% for 8 seconds'
            },
            {
                name: 'Earthquake',
                damage: 1200,
                aoe: true,
                cooldown: 0,
                description: 'Devastating area attack that shakes the battlefield'
            }
        ];
        
        this.monsterCombatActive = false;
        this.monsterDefenseBonus = 0;
        this.monsterDefenseEndTime = 0;
        this.playerPoisonEndTime = 0;
        this.lastMonsterAttack = 0;
        
        console.log('❤️ Vida configurada:', {
            max: this.monsterMaxHealth,
            current: this.monsterCurrentHealth
        });
        
        // Buscar elementos usando seletores corretos
        this.monsterElement = document.querySelector('.monster-npc');
        this.healthBarFill = document.getElementById('monsterHealthFill'); // Usando ID correto
        this.healthBarText = document.getElementById('monsterHealthText'); // Usando ID correto
        
        console.log('🎯 Elementos encontrados:', {
            monsterElement: !!this.monsterElement,
            healthBarFill: !!this.healthBarFill,
            healthBarText: !!this.healthBarText
        });
        
        // Log de debug dos elementos
        if (!this.monsterElement) {
            console.error('❌ Elemento .monster-npc não encontrado!');
            console.log('Elementos disponíveis:', document.querySelectorAll('[class*="monster"]'));
        }
        
        if (!this.healthBarFill) {
            console.error('❌ Elemento #monsterHealthFill não encontrado!');
            console.log('Elementos de barra disponíveis:', document.querySelectorAll('[id*="Health"]'));
        }
        
        if (!this.healthBarText) {
            console.error('❌ Elemento #monsterHealthText não encontrado!');
        }
        
        this.updateMonsterHealthBar();
        console.log('✅ Sistema do monstro inicializado! Vida:', this.monsterCurrentHealth);
    }
    
    updateMonsterHealthBar() {
        console.log('📊 Atualizando barra de vida do monstro...');
        console.log('Valores atuais:', {
            current: this.monsterCurrentHealth,
            max: this.monsterMaxHealth,
            fillElement: !!this.healthBarFill,
            textElement: !!this.healthBarText
        });
        
        if (!this.healthBarFill || !this.healthBarText) {
            console.error('❌ Elementos da barra de vida não encontrados!');
            return;
        }
        
        // Verificar se os valores são válidos
        if (isNaN(this.monsterCurrentHealth) || isNaN(this.monsterMaxHealth)) {
            console.error('❌ Valores de vida inválidos!', {
                current: this.monsterCurrentHealth,
                max: this.monsterMaxHealth
            });
            return;
        }
        
        const healthPercentage = (this.monsterCurrentHealth / this.monsterMaxHealth) * 100;
        console.log('📈 Porcentagem de vida:', healthPercentage + '%');
        
        this.healthBarFill.style.width = `${healthPercentage}%`;
        this.healthBarText.textContent = `${this.monsterCurrentHealth} / ${this.monsterMaxHealth}`;
        
        // Change color based on health percentage
        if (healthPercentage > 60) {
            this.healthBarFill.style.background = 'linear-gradient(135deg, #e74c3c 0%, #c0392b 50%, #e74c3c 100%)';
        } else if (healthPercentage > 30) {
            this.healthBarFill.style.background = 'linear-gradient(135deg, #f39c12 0%, #e67e22 50%, #f39c12 100%)';
        } else {
            this.healthBarFill.style.background = 'linear-gradient(135deg, #27ae60 0%, #229954 50%, #27ae60 100%)';
        }
        
        console.log('✅ Barra de vida atualizada!');
    }
    
    onMonsterHit(spellType) {
        console.log(`💥 MÉTODO onMonsterHit CHAMADO com ${spellType}!`);
        
        // Special handling for Jovem Lamentável - dies instantly to any attack
        if (this.isJovemLamentavel) {
            console.log(`😢 Jovem Lamentável foi atingido por ${spellType} e sucumbiu instantaneamente...`);
            this.monsterCurrentHealth = 0;
            this.onJovemLamentavelDefeated();
            return;
        }
        
        // 🛡️ HABILIDADE: Proteção Fora da Tela
        if (this.isMonsterOffScreen()) {
            console.log(`🛡️ PROTEÇÃO ATIVA! Monstro está fora da tela - imune a todos os ataques`);
            console.log(`👻 ${spellType} não teve efeito no monstro protegido`);
            return; // Cancela completamente o ataque
        }
        
        console.log(`🎯 Monstro está na tela - ataque prossegue`);
        
        // Verificar se o sistema foi inicializado corretamente
        if (isNaN(this.monsterCurrentHealth) || isNaN(this.monsterMaxHealth)) {
            console.error('❌ Sistema do monstro não inicializado corretamente!');
            console.log('🔧 Tentando reinicializar...');
            this.initializeMonsterSystem();
            
            // Se ainda não funcionar, sair
            if (isNaN(this.monsterCurrentHealth) || isNaN(this.monsterMaxHealth)) {
                console.error('❌ Falha na reinicialização do sistema do monstro!');
                return;
            }
        }
        
        console.log(`👹 Status atual do monstro:`, {
            currentHealth: this.monsterCurrentHealth,
            maxHealth: this.monsterMaxHealth,
            element: !!this.monsterElement,
            healthBar: !!this.healthBarFill
        });
        
        // Define damage for each spell type
        let damage = 0;
        switch(spellType) {
            case 'fireball':
                damage = 80; // Moderate damage
                break;
            case 'blizzard':
                damage = 120; // Higher damage (area spell)
                break;
            case 'thunder':
                damage = 150; // Highest damage (powerful spell)
                break;
            case 'wave':
                damage = 100; // Water damage
                break;
            case 'deathskull':
                damage = 1000000; // Death skull - massive damage for testing
                break;
        }
        
        // Check if monster is frozen (take damage but can't retaliate)
        const isFrozen = this.isTargetFrozen('monster');
        if (isFrozen) {
            console.log('❄️ Monster is frozen and cannot retaliate!');
        }
        
        // Apply elemental reactions and get modified damage
        const element = this.getSpellElement(spellType);
        console.log(`🔥 Monster hit with ${spellType} (${element} element)`);
        // Check for reactions and get modified damage (this handles applying effects too)
        damage = this.checkElementalReaction('monster', element, damage);
        console.log(`💥 Final damage after elemental reactions: ${damage}`);
        
        
        // Apply defense bonus if active
        if (this.monsterDefenseBonus > 0) {
            const reducedDamage = Math.floor(damage * (1 - this.monsterDefenseBonus));
            console.log(`🛡️ Stone Armor reduces damage from ${damage} to ${reducedDamage}`);
            damage = reducedDamage;
        }
        
        console.log(`⚔️ Aplicando ${damage} de dano com ${spellType}`);
        
        // Apply damage
        const oldHealth = this.monsterCurrentHealth;
        this.monsterCurrentHealth = Math.max(0, this.monsterCurrentHealth - damage);
        
        console.log(`❤️ Vida alterada: ${oldHealth} → ${this.monsterCurrentHealth}`);
        
        this.updateMonsterHealthBar();
        
        // Visual feedback
        this.monsterHitEffect();
        
        console.log(`✅ Monstro sofreu ${damage} de dano! Vida restante: ${this.monsterCurrentHealth}/${this.monsterMaxHealth}`);
        
        // Check if monster is defeated
        if (this.monsterCurrentHealth <= 0) {
            console.log('💀 Monstro derrotado!');
            this.onMonsterDefeated();
        }
    }
    
    monsterHitEffect() {
        if (!this.monsterElement) return;
        
        // Flash red effect com mais intensidade
        this.monsterElement.style.filter = 'drop-shadow(0px 0px 30px rgba(231, 76, 60, 1)) saturate(200%) brightness(1.5)';
        
        // Adicionar classe de shake CSS em vez de manipular transform diretamente
        this.monsterElement.classList.add('monster-hit-shake');
        
        // Remove effects after short duration
        setTimeout(() => {
            this.monsterElement.style.filter = 'drop-shadow(3px 3px 6px rgba(0, 0, 0, 0.7))';
            this.monsterElement.classList.remove('monster-hit-shake');
        }, 300);
    }
    
    onMonsterDefeated() {
        console.log('🎉 Monstro derrotado! Omvej do Vale Mental foi vencido!');
        
        // Deactivate battle mode when monster is killed
        if (this.gameController && this.gameController.battleModeActive) {
            this.gameController.deactivateBattleMode();
        }
        
        // Victory effect - anagram animation
        if (this.monsterElement) {
            this.monsterElement.style.animation = 'none';
            this.monsterElement.style.transform = 'translate(-50%, -50%) scale(0) rotate(360deg)';
            this.monsterElement.style.opacity = '0';
            
            // Start anagram animation
            setTimeout(() => {
                this.startAnagramAnimation();
            }, 500);
        }
    }
    
    startAnagramAnimation() {
        // Create anagram animation overlay
        const anagramOverlay = document.createElement('div');
        anagramOverlay.className = 'anagram-overlay';
        anagramOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            font-family: 'Courier New', monospace;
        `;
        
        document.body.appendChild(anagramOverlay);
        
        // Phase 1: Show original name horizontally
        const originalName = 'Omvej do Vale Mental';
        const finalName = 'Jovem Lamentável';
        
        // Create container for horizontal text
        const textContainer = document.createElement('div');
        textContainer.style.cssText = `
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: center;
            gap: 5px;
        `;
        anagramOverlay.appendChild(textContainer);
        
        // Create original name letter by letter
        const originalLetters = originalName.split('');
        const letterElements = [];
        
        originalLetters.forEach((letter, index) => {
            const letterDiv = document.createElement('div');
            letterDiv.textContent = letter === ' ' ? '\u00A0' : letter; // Use non-breaking space
            letterDiv.style.cssText = `
                font-size: 3rem;
                color: #ff0000;
                text-shadow: 0 0 10px #ff0000;
                opacity: 0;
                transform: translateY(50px) rotate(0deg);
                transition: all 0.8s ease;
                display: inline-block;
                min-width: ${letter === ' ' ? '20px' : 'auto'};
            `;
            textContainer.appendChild(letterDiv);
            letterElements.push(letterDiv);
        });
        
        // Phase 1: Animate original letters appearing horizontally
        letterElements.forEach((letterDiv, index) => {
            setTimeout(() => {
                letterDiv.style.opacity = '1';
                letterDiv.style.transform = 'translateY(0px) rotate(0deg)';
            }, index * 100);
        });
        
        // Phase 2: Transform to anagram
        setTimeout(() => {
            // Animate letters scrambling
            letterElements.forEach((letterDiv, index) => {
                setTimeout(() => {
                    letterDiv.style.transform = `translateY(${Math.random() * 100 - 50}px) rotate(${Math.random() * 720 - 360}deg) scale(${0.5 + Math.random() * 0.5})`;
                    letterDiv.style.opacity = '0.3';
                }, index * 50);
            });
            
            // Phase 3: Show final result
            setTimeout(() => {
                textContainer.innerHTML = '';
                
                // Create final name letters
                const finalLetters = finalName.split('');
                finalLetters.forEach((letter, index) => {
                    const letterDiv = document.createElement('div');
                    letterDiv.textContent = letter === ' ' ? '\u00A0' : letter;
                    letterDiv.style.cssText = `
                        font-size: 4rem;
                        color: #ff6600;
                        text-shadow: 0 0 20px #ff6600;
                        opacity: 0;
                        transform: translateY(-50px) rotate(0deg) scale(0.5);
                        transition: all 1s ease;
                        display: inline-block;
                        min-width: ${letter === ' ' ? '25px' : 'auto'};
                    `;
                    textContainer.appendChild(letterDiv);
                    
                    // Animate final letters appearing
                    setTimeout(() => {
                        letterDiv.style.opacity = '1';
                        letterDiv.style.transform = 'translateY(0px) rotate(0deg) scale(1)';
                    }, index * 100);
                });
                
                // Add pulse effect
                setTimeout(() => {
                    const style = document.createElement('style');
                    style.textContent = `
                        @keyframes pulse {
                            0%, 100% { transform: scale(1); }
                            50% { transform: scale(1.1); }
                        }
                    `;
                    document.head.appendChild(style);
                    
                    textContainer.style.animation = 'pulse 2s infinite';
                    
                    // Remove overlay after showing final result
                    setTimeout(() => {
                        document.body.removeChild(anagramOverlay);
                        document.head.removeChild(style);
                        
                        // Spawn new NPC "Jovem Lamentável"
                        this.spawnJovemLamentavel();
                    }, 4000);
                }, 1000);
            }, 1500);
        }, originalLetters.length * 100 + 2000);
    }
    
    spawnJovemLamentavel() {
        console.log('👶 Spawning Jovem Lamentável...');
        console.log('🔍 State at spawn:');
        console.log('  - battleModeActive:', this.battleModeActive);
        console.log('  - movementBlocked:', this.movementBlocked);
        console.log('  - monsterCombatActive:', this.monsterCombatActive);
        
        // Ensure battle mode is deactivated and mage conversation requirement is met
        if (this.battleModeActive || this.movementBlocked) {
            console.log('⚠️ Battle mode still active, forcing deactivation...');
            this.deactivateBattleMode();
        }
        
        // Ensure mage conversation state allows movement
        if (!this.conversationState.hasSpokenToMago) {
            console.log('🔓 Setting hasSpokenToMago to true for movement');
            this.conversationState.hasSpokenToMago = true;
        }
        
        // Reset monster state for new NPC
        this.monsterCurrentHealth = 1; // Only 1 HP - dies to any attack
        this.monsterMaxHealth = 1;
        this.isJovemLamentavel = true; // Flag to identify this special NPC
        
        // Deactivate battle mode and restore movement
        this.deactivateBattleMode();
        
        // Get or create monster element
        let jovemElement = document.querySelector('.monster-npc');
        if (!jovemElement) {
            // Create new monster element if it doesn't exist
            const viewport = document.getElementById('viewport');
            jovemElement = document.createElement('div');
            jovemElement.className = 'monster-npc';
            viewport.appendChild(jovemElement);
        }
        
        // Update monster appearance and name
        jovemElement.innerHTML = `
            <div class="monster-name">Jovem Lamentável</div>
            <div class="monster-body">🧒</div>
        `;
        
        // Reset monster element reference
        this.monsterElement = jovemElement;
        
        // Show monster with entrance animation
        jovemElement.style.display = 'block';
        jovemElement.style.opacity = '0';
        jovemElement.style.transform = 'translate(-50%, -50%) scale(0.5)';
        jovemElement.style.transition = 'all 1s ease';
        
        // Animate entrance
        setTimeout(() => {
            jovemElement.style.opacity = '1';
            jovemElement.style.transform = 'translate(-50%, -50%) scale(1)';
            jovemElement.style.animation = 'monsterIdle 3s ease-in-out infinite';
        }, 100);
        
        console.log('👶 Jovem Lamentável surgiu! Ele parece frágil...');
        
        // Complete defeat quest and activate final quest
        this.completeQuest('defeat-omvej');
        this.completeQuest('help-world');
        this.activateQuest('choose-fate');
        
        // Add conversation system
        this.conversationState = {
            hasSpokenToJovem: false,
            hasDecidedFate: false,
            jovemFate: null // 'spared' or 'killed'
        };
        
        // Add click listener for Jovem dialogue
        jovemElement.addEventListener('click', () => {
            this.startJovemDialogue();
        });
        jovemElement.style.cursor = 'pointer';
        
        console.log('✅ Jovem Lamentável spawn completed!');
        console.log('🔍 Final state after spawn:');
        console.log('  - battleModeActive:', this.battleModeActive);
        console.log('  - movementBlocked:', this.movementBlocked);
        console.log('  - monsterCombatActive:', this.monsterCombatActive);
        console.log('  - isJovemLamentavel:', this.isJovemLamentavel);
        
        // Auto-start dialogue after spawn animation
        setTimeout(() => {
            this.startJovemDialogue();
        }, 1500);
    }

    onMonsterFirstEncounter() {
        console.log('First monster encounter - activating defeat quest');
        this.activateQuest('defeat-omvej');
        this.updateQuestPanel();
        
        // Create curse reversal button immediately
        console.log('🔮 Creating curse reversal button on monster encounter');
        this.createCurseReversalButton();
        
        // Activate monster combat immediately since there's no dialog anymore
        setTimeout(() => {
            if (this.battleModeActive && !this.monsterCombatActive) {
                console.log('⚔️ Activating monster combat system');
                this.startMonsterCombat();
            }
        }, 1000);
        
        // No need for dialog modal anymore - button provides better UX
        console.log('⚔️ Monster encounter ready - use magic attacks or curse reversal button');
    }

    startMonsterDialog() {
        // Create monster dialog overlay
        const dialogOverlay = document.createElement('div');
        dialogOverlay.className = 'monster-dialog-overlay';
        dialogOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            font-family: 'Courier New', monospace;
        `;

        const dialogBox = document.createElement('div');
        dialogBox.style.cssText = `
            background: linear-gradient(135deg, #2c3e50, #34495e);
            border: 3px solid #e74c3c;
            border-radius: 15px;
            padding: 30px;
            max-width: 600px;
            text-align: center;
            box-shadow: 0 0 30px rgba(231, 76, 60, 0.5);
        `;

        // Monster roar text
        const roarText = document.createElement('div');
        roarText.style.cssText = `
            color: #e74c3c;
            font-size: 2.5rem;
            font-weight: bold;
            margin-bottom: 30px;
            text-shadow: 0 0 10px #e74c3c;
            animation: monsterRoar 1s ease-in-out;
        `;
        roarText.textContent = 'RAAAAAAAAAAAAAAAAAAAAAWR';

        // Options container
        const optionsContainer = document.createElement('div');
        optionsContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 20px;
            align-items: center;
        `;

        // Attack button
        const attackButton = document.createElement('button');
        attackButton.textContent = '⚔️ Atacar';
        attackButton.style.cssText = `
            background: linear-gradient(135deg, #e74c3c, #c0392b);
            color: white;
            border: 2px solid #e74c3c;
            border-radius: 8px;
            padding: 10px 25px;
            font-size: 1rem;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
            white-space: nowrap;
            z-index: 10002;
            pointer-events: auto;
        `;

        // Add hover effects for attack button
        attackButton.addEventListener('mouseenter', () => {
            attackButton.style.background = 'linear-gradient(135deg, #c0392b, #a93226)';
            attackButton.style.transform = 'scale(1.05)';
        });
        attackButton.addEventListener('mouseleave', () => {
            attackButton.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
            attackButton.style.transform = 'scale(1)';
        });

        // Event listeners
        attackButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            document.body.removeChild(dialogOverlay);
            this.startMonsterBattle();
        });

        // Add monster roar animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes monsterRoar {
                0% { transform: scale(0.8); opacity: 0; }
                50% { transform: scale(1.2); opacity: 1; }
                100% { transform: scale(1); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        // Assemble dialog with only attack option
        optionsContainer.appendChild(attackButton);
        
        dialogBox.appendChild(roarText);
        dialogBox.appendChild(optionsContainer);
        dialogOverlay.appendChild(dialogBox);
        document.body.appendChild(dialogOverlay);

        // Prevent game keyboard handlers from interfering
        dialogOverlay.addEventListener('keydown', (e) => {
            e.stopPropagation();
        });

        dialogOverlay.addEventListener('keyup', (e) => {
            e.stopPropagation();
        });

        // Add focus styling for input
        curseInput.addEventListener('focus', () => {
            curseInput.style.borderColor = '#2980b9';
            curseInput.style.boxShadow = '0 0 10px rgba(52, 152, 219, 0.5)';
        });

        curseInput.addEventListener('blur', () => {
            curseInput.style.borderColor = '#3498db';
            curseInput.style.boxShadow = 'none';
        });


    }

    startMonsterBattle() {
        console.log('⚔️ Iniciando batalha com o monstro!');
        this.showMessage('A batalha começou! Use suas magias para derrotar o monstro!');
        
        // Keep curse reversal button visible - player can still choose to reverse curse during battle
        console.log('🔮 Keeping curse reversal button available during combat');
        
        // Here the normal battle system would continue
    }

    createCurseReversalButton() {
        console.log('🔮 Tentando criar botão de reversão da maldição...');
        
        // Remove existing button if any
        const existingButton = document.getElementById('curseReversalButton');
        if (existingButton) {
            console.log('🔮 Removendo botão existente...');
            existingButton.remove();
        }

        // Create curse reversal button
        const curseButton = document.createElement('div');
        curseButton.id = 'curseReversalButton';
        curseButton.style.cssText = `
            position: fixed;
            left: 50%;
            bottom: 80px;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #9b59b6, #8e44ad);
            color: white;
            border: 3px solid #c39bd3;
            border-radius: 12px;
            padding: 12px 25px;
            font-size: 1rem;
            font-weight: bold;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 0 0 10px rgba(0, 0, 0, 0.7);
            box-shadow: 0 8px 20px rgba(155, 89, 182, 0.6);
            z-index: 9999;
            text-align: center;
            user-select: none;
            animation: curseButtonPulse 1.5s ease-in-out infinite;
            min-width: 280px;
            display: block;
            visibility: visible;
            opacity: 1;
        `;
        curseButton.innerHTML = `
            <div style="font-size: 1.2rem; margin-bottom: 5px;">✨ 🔮 ✨</div>
            <div>Reverter Maldição por meio de Palavras</div>
        `;

        // Add hover effect
        curseButton.addEventListener('mouseenter', () => {
            curseButton.style.background = 'linear-gradient(135deg, #8e44ad, #7d3c98)';
            curseButton.style.transform = 'translateX(-50%) scale(1.05)';
            curseButton.style.boxShadow = '0 8px 25px rgba(155, 89, 182, 0.6)';
        });

        curseButton.addEventListener('mouseleave', () => {
            curseButton.style.background = 'linear-gradient(135deg, #9b59b6, #8e44ad)';
            curseButton.style.transform = 'translateX(-50%) scale(1)';
            curseButton.style.boxShadow = '0 5px 15px rgba(155, 89, 182, 0.4)';
        });

        // Click event to open curse reversal modal
        curseButton.addEventListener('click', () => {
            this.openCurseReversalModal();
        });

        // Add pulsing animation
        const style = document.createElement('style');
        style.id = 'curseButtonStyle';
        style.textContent = `
            @keyframes curseButtonPulse {
                0%, 100% { 
                    box-shadow: 0 8px 20px rgba(155, 89, 182, 0.6);
                    border-color: #c39bd3;
                    transform: translateX(-50%) scale(1);
                }
                50% { 
                    box-shadow: 0 12px 30px rgba(155, 89, 182, 0.8), 0 0 25px rgba(155, 89, 182, 0.4);
                    border-color: #e8d5f0;
                    transform: translateX(-50%) scale(1.03);
                }
            }
        `;
        if (!document.getElementById('curseButtonStyle')) {
            document.head.appendChild(style);
        }

        // Add to page
        document.body.appendChild(curseButton);

        console.log('🔮 Botão de reversão da maldição criado!');
        console.log('🔮 Button element:', curseButton);
        console.log('🔮 Button in DOM:', document.getElementById('curseReversalButton'));
        
        // Verify button is visible after a short delay
        setTimeout(() => {
            const button = document.getElementById('curseReversalButton');
            if (button) {
                console.log('✅ Button confirmed visible in DOM');
                console.log('✅ Button computed style:', window.getComputedStyle(button).display);
            } else {
                console.error('❌ Button not found in DOM after creation!');
            }
        }, 100);
    }

    openCurseReversalModal() {
        console.log('🔮 Abrindo modal de reversão da maldição');

        // Create modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'curse-reversal-modal';
        modalOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            font-family: 'Courier New', monospace;
        `;

        const modalBox = document.createElement('div');
        modalBox.style.cssText = `
            background: linear-gradient(135deg, #2c3e50, #34495e);
            border: 3px solid #9b59b6;
            border-radius: 15px;
            padding: 40px;
            max-width: 600px;
            text-align: center;
            box-shadow: 0 0 40px rgba(155, 89, 182, 0.5);
            animation: modalAppear 0.3s ease-out;
        `;

        // Modal title
        const modalTitle = document.createElement('div');
        modalTitle.style.cssText = `
            color: #9b59b6;
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 20px;
            text-shadow: 0 0 15px rgba(155, 89, 182, 0.7);
        `;
        modalTitle.innerHTML = '🔮 Reversão da Maldição 🔮';

        // Modal description
        const modalDesc = document.createElement('div');
        modalDesc.style.cssText = `
            color: #ecf0f1;
            font-size: 1.1rem;
            margin-bottom: 30px;
            line-height: 1.6;
        `;
        modalDesc.innerHTML = `
            <p>Para reverter a maldição que transformou a vítima em Omvej,</p>
            <p>você deve descobrir e pronunciar a <strong style="color: #f39c12;">palavra-chave</strong> que causou a transformação.</p>
            <p style="color: #e74c3c; font-size: 0.9rem; margin-top: 15px;">💡 Dica: Converse com outros NPCs para descobrir pistas...</p>
        `;

        // Input container
        const inputContainer = document.createElement('div');
        inputContainer.style.cssText = `
            display: flex;
            gap: 15px;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
            flex-wrap: wrap;
        `;

        const curseInput = document.createElement('input');
        curseInput.type = 'text';
        curseInput.placeholder = 'Digite a palavra da maldição...';
        curseInput.style.cssText = `
            padding: 12px 18px;
            border: 2px solid #9b59b6;
            border-radius: 8px;
            font-family: 'Courier New', monospace;
            font-size: 1.1rem;
            width: 280px;
            text-align: center;
            background: #ecf0f1;
            color: #2c3e50;
            outline: none;
            transition: all 0.3s ease;
        `;

        // Button container
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
            display: flex;
            gap: 20px;
            justify-content: center;
            flex-wrap: wrap;
        `;

        const reverseButton = document.createElement('button');
        reverseButton.textContent = '✨ Reverter Maldição';
        reverseButton.style.cssText = `
            background: linear-gradient(135deg, #27ae60, #229954);
            color: white;
            border: 2px solid #27ae60;
            border-radius: 8px;
            padding: 12px 25px;
            font-size: 1rem;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
        `;

        const cancelButton = document.createElement('button');
        cancelButton.textContent = '❌ Cancelar';
        cancelButton.style.cssText = `
            background: linear-gradient(135deg, #95a5a6, #7f8c8d);
            color: white;
            border: 2px solid #95a5a6;
            border-radius: 8px;
            padding: 12px 25px;
            font-size: 1rem;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
        `;

        // Event listeners
        reverseButton.addEventListener('click', () => {
            const inputText = curseInput.value.toLowerCase().trim();
            if (inputText.includes('lamentavel') || inputText.includes('lamentável')) {
                document.body.removeChild(modalOverlay);
                this.removeCurseReversalButton();
                this.monsterDead = false; // Transform mode
                this.startCurseReversalAnimation();
            } else {
                this.showMessage('❌ As palavras não tiveram efeito... Tente descobrir a origem da maldição.');
                curseInput.value = '';
                setTimeout(() => curseInput.focus(), 100);
            }
        });

        cancelButton.addEventListener('click', () => {
            document.body.removeChild(modalOverlay);
        });

        // Allow Enter key and prevent game keyboard interference
        curseInput.addEventListener('keydown', (e) => {
            e.stopPropagation(); // Prevent game keyboard handlers
            if (e.key === 'Enter') {
                e.preventDefault();
                reverseButton.click();
            }
        });

        // Prevent all keyboard events from being captured by game
        curseInput.addEventListener('keypress', (e) => {
            e.stopPropagation();
        });

        curseInput.addEventListener('keyup', (e) => {
            e.stopPropagation();
        });

        curseInput.addEventListener('input', (e) => {
            e.stopPropagation();
        });

        // Prevent modal overlay from capturing keyboard events
        modalOverlay.addEventListener('keydown', (e) => {
            e.stopPropagation();
        });

        modalOverlay.addEventListener('keypress', (e) => {
            e.stopPropagation();
        });

        modalOverlay.addEventListener('keyup', (e) => {
            e.stopPropagation();
        });

        // Input focus effects
        curseInput.addEventListener('focus', () => {
            curseInput.style.borderColor = '#c39bd3';
            curseInput.style.boxShadow = '0 0 15px rgba(155, 89, 182, 0.5)';
        });

        curseInput.addEventListener('blur', () => {
            curseInput.style.borderColor = '#9b59b6';
            curseInput.style.boxShadow = 'none';
        });

        // Button hover effects
        reverseButton.addEventListener('mouseenter', () => {
            reverseButton.style.background = 'linear-gradient(135deg, #229954, #1e8449)';
            reverseButton.style.transform = 'scale(1.05)';
        });
        reverseButton.addEventListener('mouseleave', () => {
            reverseButton.style.background = 'linear-gradient(135deg, #27ae60, #229954)';
            reverseButton.style.transform = 'scale(1)';
        });

        cancelButton.addEventListener('mouseenter', () => {
            cancelButton.style.background = 'linear-gradient(135deg, #7f8c8d, #6c7b7d)';
            cancelButton.style.transform = 'scale(1.05)';
        });
        cancelButton.addEventListener('mouseleave', () => {
            cancelButton.style.background = 'linear-gradient(135deg, #95a5a6, #7f8c8d)';
            cancelButton.style.transform = 'scale(1)';
        });

        // Add modal animation
        const modalStyle = document.createElement('style');
        modalStyle.textContent = `
            @keyframes modalAppear {
                0% { opacity: 0; transform: scale(0.8); }
                100% { opacity: 1; transform: scale(1); }
            }
        `;
        document.head.appendChild(modalStyle);

        // Assemble modal
        inputContainer.appendChild(curseInput);
        buttonContainer.appendChild(reverseButton);
        buttonContainer.appendChild(cancelButton);
        
        modalBox.appendChild(modalTitle);
        modalBox.appendChild(modalDesc);
        modalBox.appendChild(inputContainer);
        modalBox.appendChild(buttonContainer);
        modalOverlay.appendChild(modalBox);
        document.body.appendChild(modalOverlay);

        // Focus input
        setTimeout(() => {
            curseInput.focus();
            curseInput.select();
        }, 300);
    }

    removeCurseReversalButton() {
        const button = document.getElementById('curseReversalButton');
        if (button) {
            button.remove();
            console.log('🔮 Botão de reversão da maldição removido');
        }
    }

    startJovemDialogue() {
        console.log('💬 Starting Jovem Lamentável dialogue');
        
        // Ensure movement is unblocked before dialogue
        this.deactivateBattleMode();
        
        // Ensure mage conversation requirement is satisfied
        this.conversationState.hasSpokenToMago = true;
        
        // Create dialogue overlay
        const dialogueOverlay = document.createElement('div');
        dialogueOverlay.className = 'jovem-dialogue-overlay';
        dialogueOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.85);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            font-family: 'Courier New', monospace;
        `;

        const dialogueBox = document.createElement('div');
        dialogueBox.style.cssText = `
            background: linear-gradient(135deg, #1a1a1a, #2d3748);
            border: 3px solid #4a90e2;
            border-radius: 15px;
            padding: 40px;
            max-width: 700px;
            text-align: center;
            box-shadow: 0 0 30px rgba(74, 144, 226, 0.3);
        `;

        // Jovem's dialogue text
        const dialogueText = document.createElement('div');
        dialogueText.style.cssText = `
            color: #e2e8f0;
            font-size: 1.2rem;
            margin-bottom: 30px;
            line-height: 1.6;
            text-shadow: 0 0 10px rgba(226, 232, 240, 0.3);
        `;
        dialogueText.innerHTML = `
            <div style="color: #4a90e2; font-size: 1.5rem; margin-bottom: 20px; font-weight: bold;">👶 Jovem Lamentável</div>
            <p>"Por favor... eu me lembro agora... Eu era apenas uma criança quando a maldição me transformou..."</p>
            <p>"Você pode me dar uma segunda chance de viver, ou... acabar com meu sofrimento para sempre."</p>
            <p style="color: #ffd700; font-weight: bold;">Qual será o destino dele?</p>
        `;

        // Options container
        const optionsContainer = document.createElement('div');
        optionsContainer.style.cssText = `
            display: flex;
            gap: 30px;
            justify-content: center;
            flex-wrap: wrap;
        `;

        // Spare option
        const spareButton = document.createElement('button');
        spareButton.textContent = '✨ Dar uma Segunda Chance';
        spareButton.style.cssText = `
            background: linear-gradient(135deg, #48bb78, #38a169);
            color: white;
            border: 2px solid #48bb78;
            border-radius: 10px;
            padding: 15px 25px;
            font-size: 1.1rem;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
            min-width: 200px;
        `;

        // Kill option
        const killButton = document.createElement('button');
        killButton.textContent = '💀 Acabar com o Sofrimento';
        killButton.style.cssText = `
            background: linear-gradient(135deg, #e53e3e, #c53030);
            color: white;
            border: 2px solid #e53e3e;
            border-radius: 10px;
            padding: 15px 25px;
            font-size: 1.1rem;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
            min-width: 200px;
        `;

        // Hover effects
        spareButton.addEventListener('mouseenter', () => {
            spareButton.style.background = 'linear-gradient(135deg, #38a169, #2f855a)';
            spareButton.style.transform = 'scale(1.05)';
        });
        spareButton.addEventListener('mouseleave', () => {
            spareButton.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
            spareButton.style.transform = 'scale(1)';
        });

        killButton.addEventListener('mouseenter', () => {
            killButton.style.background = 'linear-gradient(135deg, #c53030, #9c2626)';
            killButton.style.transform = 'scale(1.05)';
        });
        killButton.addEventListener('mouseleave', () => {
            killButton.style.background = 'linear-gradient(135deg, #e53e3e, #c53030)';
            killButton.style.transform = 'scale(1)';
        });

        // Event listeners
        spareButton.addEventListener('click', () => {
            document.body.removeChild(dialogueOverlay);
            this.spareJovemLamentavel();
        });

        killButton.addEventListener('click', () => {
            document.body.removeChild(dialogueOverlay);
            this.killJovemLamentavel();
        });

        // Assemble dialogue
        optionsContainer.appendChild(spareButton);
        optionsContainer.appendChild(killButton);
        dialogueBox.appendChild(dialogueText);
        dialogueBox.appendChild(optionsContainer);
        dialogueOverlay.appendChild(dialogueBox);
        document.body.appendChild(dialogueOverlay);

        // Prevent other interactions during dialogue
        dialogueOverlay.addEventListener('keydown', (e) => {
            e.stopPropagation();
        });
    }

    startCurseReversalAnimation() {
        console.log('✨ Iniciando animação de reversão da maldição!');
        
        // Create purification animation overlay
        const purificationOverlay = document.createElement('div');
        purificationOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(135, 206, 235, 0.6) 50%, rgba(255, 215, 0, 0.4) 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10001;
            animation: purificationGlow 3s ease-in-out;
        `;

        const purificationText = document.createElement('div');
        purificationText.style.cssText = `
            color: #fff;
            font-size: 3rem;
            font-weight: bold;
            text-shadow: 0 0 20px #ffd700;
            text-align: center;
            font-family: 'Courier New', monospace;
            animation: purificationPulse 2s ease-in-out;
        `;
        purificationText.innerHTML = `
            ✨ MALDIÇÃO REVERTIDA! ✨<br>
            <span style="font-size: 1.5rem;">Dano: 999,999,999</span>
        `;

        purificationOverlay.appendChild(purificationText);
        document.body.appendChild(purificationOverlay);

        // Add purification animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes purificationGlow {
                0% { opacity: 0; }
                50% { opacity: 1; }
                100% { opacity: 0; }
            }
            @keyframes purificationPulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }
        `;
        document.head.appendChild(style);

        // Deal massive damage to monster - set health to 0 and stop all combat systems
        this.monsterCurrentHealth = 0;
        this.monsterCombatActive = false;
        this.battleModeActive = false;
        this.movementBlocked = false;
        
        // Explicitly call deactivateBattleMode to ensure all flags are properly reset
        console.log('🔄 Curse reversal: calling deactivateBattleMode()');
        this.deactivateBattleMode();
        
        // Mark monster as defeated (but don't set monsterDead here - let the button handler decide)
        this.monsterDefeated = true;
        
        // Clear all debuffs and DoT effects
        this.playerPoisonEndTime = 0;
        this.monsterDefenseEndTime = 0;
        this.monsterDefenseBonus = 0;
        
        // Stop any ongoing combat loops or timers
        if (this.combatInterval) {
            clearInterval(this.combatInterval);
            this.combatInterval = null;
        }
        
        // Update health bar visually
        if (this.monsterElement) {
            const healthBar = document.getElementById('monsterHealthFill');
            const healthText = document.getElementById('monsterHealthText');
            
            if (healthBar && healthText) {
                healthBar.style.width = '0%';
                healthText.textContent = '0 / 10000';
            }
        }
        
        // Update the health bar through the proper system
        this.updateMonsterHealthBar();
        
        console.log('🏆 Monstro derrotado pela reversão da maldição! Vida:', this.monsterCurrentHealth);

        // Remove overlay and continue with defeat sequence
        setTimeout(() => {
            document.body.removeChild(purificationOverlay);
            document.head.removeChild(style);
            this.triggerMonsterDefeat();
        }, 3000);
    }

    triggerMonsterDefeat() {
        console.log('👹 Monstro derrotado pela reversão da maldição!');
        
        // Check if monster is actually dead or just transformed
        if (this.monsterDead) {
            console.log('💀 Monster is dead - no transformation');
            // Complete quests without transformation
            this.completeQuest('defeat-omvej');
            this.completeQuest('help-world');
            this.showMessage('✅ O monstro foi completamente destruído pela reversão da maldição!');
        } else {
            console.log('🔄 Monster transformed - starting anagram animation');
            this.startAnagramAnimation();
        }
    }
    
    triggerJovemDeathMagic() {
        console.log('💀 Triggering death magic on Jovem Lamentável');
        
        // Create death animation effect
        const deathOverlay = document.createElement('div');
        deathOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: radial-gradient(circle, rgba(139, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.9) 50%, rgba(75, 0, 130, 0.6) 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10001;
            animation: deathMagicPulse 2s ease-in-out;
        `;

        const deathText = document.createElement('div');
        deathText.style.cssText = `
            color: #8b0000;
            font-size: 3rem;
            font-weight: bold;
            text-shadow: 0 0 20px #8b0000;
            text-align: center;
            font-family: 'Courier New', monospace;
            animation: deathTextGlow 1.5s ease-in-out;
        `;
        deathText.innerHTML = `
            💀 MORTE PIEDOSA 💀<br>
            <span style="font-size: 1.5rem;">999,999,999 dano</span>
        `;

        deathOverlay.appendChild(deathText);
        document.body.appendChild(deathOverlay);

        // Add death animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes deathMagicPulse {
                0% { opacity: 0; }
                50% { opacity: 1; }
                100% { opacity: 0; }
            }
            @keyframes deathTextGlow {
                0%, 100% { transform: scale(1); text-shadow: 0 0 20px #8b0000; }
                50% { transform: scale(1.1); text-shadow: 0 0 30px #8b0000, 0 0 40px #ff0000; }
            }
        `;
        document.head.appendChild(style);

        // Remove Jovem with death effect
        if (this.monsterElement) {
            this.monsterElement.style.transition = 'all 2s ease';
            this.monsterElement.style.opacity = '0';
            this.monsterElement.style.transform = 'translate(-50%, -50%) scale(0.1)';
            this.monsterElement.style.filter = 'brightness(0) contrast(5)';
        }

        // Clean up after animation
        setTimeout(() => {
            document.body.removeChild(deathOverlay);
            document.head.removeChild(style);
            
            if (this.monsterElement) {
                this.monsterElement.style.display = 'none';
            }
        }, 2000);
    }

    spareJovemLamentavel() {
        console.log('✨ Player chose to spare Jovem Lamentável');
        
        // Record the choice
        this.conversationState.jovemFate = 'spared';
        this.conversationState.hasDecidedFate = true;
        
        // Show mercy message
        this.showMessage('Você escolheu dar uma segunda chance ao Jovem Lamentável. Ele sorri com gratidão e desaparece em uma luz dourada.');
        
        // Gentle fade out with golden light effect
        if (this.monsterElement) {
            this.monsterElement.style.transition = 'all 3s ease';
            this.monsterElement.style.opacity = '0';
            this.monsterElement.style.transform = 'translate(-50%, -50%) scale(1.2)';
            this.monsterElement.style.filter = 'brightness(2) sepia(1) hue-rotate(20deg)';
            
            setTimeout(() => {
                if (this.monsterElement) {
                    this.monsterElement.style.display = 'none';
                }
                
                // Complete final quest with mercy ending
                this.completeQuest('choose-fate');
                this.showMessage('🌟 Final da Misericórdia: Sua compaixão salvou uma alma perdida.');
                
                // Ensure movement is fully restored
                this.deactivateBattleMode();
                this.isJovemLamentavel = false;
            }, 3000);
        }
    }

    killJovemLamentavel() {
        console.log('💀 Player chose to kill Jovem Lamentável');
        
        // Record the choice
        this.conversationState.jovemFate = 'killed';
        this.conversationState.hasDecidedFate = true;
        
        // Trigger death magic animation without respawning
        this.triggerJovemDeathMagic();
        
        // Show darker message
        this.showMessage('Você escolheu acabar com o sofrimento dele. O Jovem Lamentável agradece antes de partir em paz.');
        
        setTimeout(() => {
            // Complete final quest with death ending
            this.completeQuest('choose-fate');
            this.showMessage('⚰️ Final da Piedade: Você libertou uma alma atormentada do sofrimento eterno.');
            
            // Ensure movement is fully restored after death spell
            this.deactivateBattleMode();
            this.isJovemLamentavel = false;
        }, 2000);
    }

    onJovemLamentavelDefeated() {
        console.log('😢 Jovem Lamentável foi derrotado...');
        
        // Reset flag
        this.isJovemLamentavel = false;
        
        // Simple fade out animation
        if (this.monsterElement) {
            this.monsterElement.style.transition = 'all 2s ease';
            this.monsterElement.style.opacity = '0';
            this.monsterElement.style.transform = 'translate(-50%, -50%) scale(0.3)';
            
            setTimeout(() => {
                if (this.monsterElement) {
                    this.monsterElement.style.display = 'none';
                }
                
                // Show final message
                this.showFinalMessage();
            }, 2000);
        } else {
            this.showFinalMessage();
        }
    }
    
    showMessage(message) {
        // Create simple message overlay for notifications
        const messageOverlay = document.createElement('div');
        messageOverlay.style.cssText = `
            position: fixed;
            top: 50px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.9);
            color: #ffd700;
            padding: 15px 25px;
            border-radius: 10px;
            border: 2px solid #ffd700;
            font-family: 'Courier New', monospace;
            font-size: 1.2rem;
            font-weight: bold;
            text-shadow: 0 0 10px #ffd700;
            z-index: 9999;
            animation: messageSlideIn 0.5s ease-out;
            max-width: 400px;
            text-align: center;
        `;
        
        messageOverlay.textContent = message;
        document.body.appendChild(messageOverlay);
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes messageSlideIn {
                0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                100% { opacity: 1; transform: translateX(-50%) translateY(0px); }
            }
            @keyframes messageSlideOut {
                0% { opacity: 1; transform: translateX(-50%) translateY(0px); }
                100% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
            }
        `;
        document.head.appendChild(style);
        
        // Remove message after 3 seconds
        setTimeout(() => {
            messageOverlay.style.animation = 'messageSlideOut 0.5s ease-in';
            setTimeout(() => {
                if (document.body.contains(messageOverlay)) {
                    document.body.removeChild(messageOverlay);
                }
                if (document.head.contains(style)) {
                    document.head.removeChild(style);
                }
            }, 500);
        }, 3000);
    }

    showFinalMessage() {
        // Create final message overlay
        const messageOverlay = document.createElement('div');
        messageOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            font-family: 'Courier New', monospace;
        `;
        
        const messageText = document.createElement('div');
        messageText.style.cssText = `
            font-size: 3rem;
            color: #ffffff;
            text-shadow: 0 0 20px #ffffff;
            text-align: center;
            animation: fadeInMessage 2s ease-in-out;
        `;
        
        messageText.innerHTML = `
            <div style="margin-bottom: 20px;">🕊️</div>
            <div>O ciclo se completou...</div>
            <div style="font-size: 1.5rem; margin-top: 20px; opacity: 0.8;">Fim</div>
        `;
        
        messageOverlay.appendChild(messageText);
        document.body.appendChild(messageOverlay);
        
        // Add fade in animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInMessage {
                0% { opacity: 0; transform: scale(0.8); }
                100% { opacity: 1; transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
        
        // Remove message after 5 seconds
        setTimeout(() => {
            document.body.removeChild(messageOverlay);
            document.head.removeChild(style);
            console.log('🎭 História completa!');
        }, 5000);
    }
    
    startConversationWith(npc) {
        if (npc === 'jovem') {
            this.showJovemDialog();
        } else if (npc === 'mago') {
            this.showMagoDialog();
        } else if (npc === 'father') {
            this.showFatherDialog();
        }
    }
    
    showJovemDialog() {
        let dialogText;
        let options = [];
        
        if (!this.conversationState.hasSpokenToJovem) {
            // First conversation
            dialogText = "Por favor, não me mate! Minha família achava minha existência lamentável, então os espíritos tomaram conta de mim, eu não matei ninguém por vontade própria, por favor, tenha piedade!";
            options = [
                { text: "Eu vou te poupar", action: () => this.spareJovem() },
                { text: "Vou conversar com o Mago Ancião antes...", action: () => this.talkToMagoFirst() }
            ];
            this.conversationState.hasSpokenToJovem = true;
        } else if (!this.conversationState.hasDecidedFate) {
            // After talking to mago, before deciding
            dialogText = "Você vai me perdoar?";
            options = [
                { text: "Sim, eu te perdoo", action: () => this.spareJovem() },
                { text: "Não posso te perdoar", action: () => this.closeDialog() }
            ];
        } else {
            // After decision made
            dialogText = "Você vai me perdoar?";
            options = [
                { text: "Fechar", action: () => this.closeDialog() }
            ];
        }
        
        this.showDialog("🧒 Jovem Lamentável", dialogText, options);
    }
    
    showMagoDialog() {
        let dialogText;
        let options = [];
        
        if (!this.isJovemLamentavel) {
            // Before Jovem Lamentável appears
            dialogText = "Olá, você parece novo por aqui... Tome cuidado, nesse mundo pessoas que são consumidas por sentimentos ruins são transformadas em Omvej's, e ficam sem controle atacando tudo e todos!";
            options = [
                { text: "Obrigado pelo aviso", action: () => this.closeDialog() },
                { text: "Como posso me proteger?", action: () => this.magoProtectionAdvice() }
            ];
        } else if (!this.conversationState.hasDecidedFate) {
            // After Jovem Lamentável appears but before choice
            dialogText = "Jovem aventureiro, vejo que encontrou o espírito atormentado. A escolha é sua: piedade ou justiça. Ambas têm suas consequências...";
            options = [
                { text: "O que você faria?", action: () => this.magoAdvice() },
                { text: "Obrigado pelo conselho", action: () => this.closeDialog() }
            ];
        } else {
            // After making the choice
            if (this.conversationState.jovemFate === 'spared') {
                dialogText = "Vejo que escolheu a misericórdia... Uma decisão sábia, jovem aventureiro. A compaixão é uma das maiores virtudes. O espírito encontrou paz através da sua bondade. Você fez o que muitos não teriam coragem de fazer - dar uma segunda chance.";
            } else if (this.conversationState.jovemFate === 'killed') {
                dialogText = "Vejo que escolheu acabar com o sofrimento... Uma decisão difícil, mas compreensível. Às vezes, a verdadeira piedade é libertar uma alma atormentada. Você trouxe paz onde havia apenas dor. Que essa experiência lhe ensine sobre o peso das escolhas.";
            }
            options = [
                { text: "Foi uma decisão difícil", action: () => this.magoReflection() },
                { text: "Obrigado pelas palavras", action: () => this.closeDialog() }
            ];
        }
        
        // Mark that player has spoken to mago (unlocks movement)
        if (!this.conversationState.hasSpokenToMago) {
            this.conversationState.hasSpokenToMago = true;
            this.showMessage("Agora você pode explorar o mundo! Use as setas ou WASD para se mover.");
        }
        
        this.showDialog("🧙‍♂️ Mago Ancião", dialogText, options);
        
        // Complete tutorial quest on first mago interaction
        if (this.questSystem.quests['tutorial'].status === 'active') {
            this.completeQuest('tutorial');
            this.activateQuest('explore-world');
            this.activateQuest('help-world');
        }
    }
    
    magoProtectionAdvice() {
        const dialogText = "Mantenha sua mente forte e seu coração puro. As magias que você possui são poderosas, mas use-as com sabedoria. Além disso, há um segredo importante: se você souber qual foi o sentimento que causou a transformação em Omvej, contrariar esse sentimento pode cancelar a transformação. Lembre-se: a verdadeira força vem do controle, não da destruição.";
        const options = [
            { text: "Entendi, obrigado", action: () => this.closeDialog() }
        ];
        
        this.showDialog("🧙‍♂️ Mago Ancião", dialogText, options);
    }
    
    magoAdvice() {
        const dialogText = "A verdadeira sabedoria não está em seguir conselhos alheios, mas em ouvir seu próprio coração. O que sua consciência lhe diz?";
        const options = [
            { text: "Entendo, obrigado", action: () => this.closeDialog() }
        ];
        
        this.showDialog("🧙‍♂️ Mago Ancião", dialogText, options);
    }

    magoReflection() {
        let dialogText;
        if (this.conversationState.jovemFate === 'spared') {
            dialogText = "Escolhas difíceis moldam nosso caráter. Você mostrou que a força verdadeira não está na destruição, mas na capacidade de perdoar e oferecer esperança mesmo nos momentos mais sombrios.";
        } else {
            dialogText = "Escolhas difíceis definem quem somos. Você entendeu que às vezes a maior bondade é acabar com um sofrimento sem fim. Carregue essa lição com sabedoria, não com peso.";
        }
        
        const options = [
            { text: "Levarei essa lição comigo", action: () => this.closeDialog() }
        ];
        
        this.showDialog("🧙‍♂️ Mago Ancião", dialogText, options);
    }

    showFatherDialog() {
        // Initialize father conversation state if not exists
        if (!this.conversationState.fatherState) {
            this.conversationState.fatherState = {
                hasSpokenOnce: false,
                heardLamentavelStory: false
            };
        }

        let dialogText;
        let options = [];

        if (!this.conversationState.fatherState.hasSpokenOnce) {
            // First conversation
            dialogText = "Por favor, você pode me ajudar? Meu filho desapareceu há alguns dias e estou desesperado para encontrá-lo!";
            options = [
                { text: "O que aconteceu com ele?", action: () => this.fatherTellsStory() },
                { text: "Como ele é? Descreva-o", action: () => this.fatherDescribesSON() },
                { text: "Sinto muito, não posso ajudar", action: () => this.closeDialog() }
            ];
            this.conversationState.fatherState.hasSpokenOnce = true;
        } else if (!this.conversationState.fatherState.heardLamentavelStory) {
            // Before hearing the full story
            dialogText = "Você pode me ajudar a encontrar meu filho? Ele era um jovem... difícil de lidar...";
            options = [
                { text: "Me conte mais sobre ele", action: () => this.fatherTellsStory() },
                { text: "Quando o viu pela última vez?", action: () => this.fatherLastSeen() },
                { text: "Vou procurar por ele", action: () => this.closeDialog() }
            ];
        } else if (!this.conversationState.hasDecidedFate) {
            // After hearing the story but before Jovem's fate is decided
            dialogText = "Agora você sabe a verdade... Foi minha culpa. Chamei meu próprio filho de lamentável numa discussão. E agora ele sumiu...";
            options = [
                { text: "Todos cometem erros", action: () => this.comfortFather() },
                { text: "Vou tentar encontrá-lo", action: () => this.closeDialog() }
            ];
        } else {
            // After Jovem's fate has been decided
            if (this.conversationState.jovemFate === 'spared') {
                dialogText = "Você... você encontrou meu filho? E o POUPOU? Obrigado! Obrigado por ter misericórdia dele! Eu sei que ele fez coisas terríveis como Omvej, mas... ele ainda era meu menino. Agora posso ter esperança de que sua alma encontrou paz. Você me deu o maior presente que um pai poderia receber.";
                options = [
                    { text: "Ele se arrependeu do que fez", action: () => this.fatherJoyfulResponse() },
                    { text: "Todos merecem uma segunda chance", action: () => this.fatherGratefulResponse() }
                ];
            } else if (this.conversationState.jovemFate === 'killed') {
                dialogText = "Você... você encontrou meu filho? E teve que... acabar com ele? *suspira pesadamente* Eu entendo... Como Omvej, ele causou muito sofrimento. Talvez... talvez essa tenha sido a única forma de dar paz a ele. Obrigado por libertá-lo da maldição que EU causei com minhas palavras cruéis.";
                options = [
                    { text: "Ele agradeceu antes de partir", action: () => this.fatherSorrowfulResponse() },
                    { text: "Ele não estava mais sofrendo", action: () => this.fatherAcceptanceResponse() }
                ];
            }
        }

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherTellsStory() {
        const dialogText = "Nós tivemos uma discussão terrível... Ele nunca conseguia fazer nada direito, sempre atrapalhava tudo que tentava. Na hora da raiva, eu... eu disse que ele era LAMENTÁVEL. Logo depois disso, ele desapareceu. Acho que magoei profundamente seus sentimentos...";
        const options = [
            { text: "Essa palavra pode ter sido decisiva...", action: () => this.fatherRealizesImpact() },
            { text: "Você se arrepende do que disse?", action: () => this.fatherRegret() }
        ];

        // Mark that player heard the "lamentável" story - this completes a quest
        if (!this.conversationState.fatherState.heardLamentavelStory) {
            this.conversationState.fatherState.heardLamentavelStory = true;
            this.onPlayerHearsLamentavelStory();
        }

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherDescribesSON() {
        const dialogText = "Ele é jovem, tem cabelos escuros, sempre pareceu triste... Nunca foi muito habilidoso em nada, mas era meu filho. Agora me arrependo de ter sido tão duro com ele...";
        const options = [
            { text: "O que vocês discutiram?", action: () => this.fatherTellsStory() },
            { text: "Vou ficar atento a qualquer jovem", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherLastSeen() {
        const dialogText = "Foi há três dias, depois da nossa briga. Ele saiu correndo de casa em lágrimas. Desde então, coisas estranhas começaram a acontecer na região...";
        const options = [
            { text: "Que tipo de coisas estranhas?", action: () => this.fatherStrangeThings() },
            { text: "Me conte sobre a briga", action: () => this.fatherTellsStory() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherStrangeThings() {
        const dialogText = "Pessoas relatam ter visto uma criatura sombria vagando por aí, como se fosse um espírito atormentado. Tenho medo de que meu filho tenha se transformado em algo terrível...";
        const options = [
            { text: "Transformado? Como assim?", action: () => this.fatherExplainsTransformation() },
            { text: "Vou investigar isso", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherExplainsTransformation() {
        const dialogText = "Dizem que quando alguém fica consumido por sentimentos muito negativos, pode se transformar em algo... monstruoso. Um Omvej. E tudo começou depois que eu o chamei de...";
        const options = [
            { text: "Do que você o chamou?", action: () => this.fatherTellsStory() },
            { text: "Vamos encontrar uma solução", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherRealizesImpact() {
        const dialogText = "Você tem razão... Aquela palavra pode ter sido o gatilho. Se ele realmente se transformou por causa do que eu disse, então eu sou o culpado por tudo isso...";
        const options = [
            { text: "O importante é corrigir o erro", action: () => this.closeDialog() },
            { text: "Ainda podemos salvá-lo", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherRegret() {
        const dialogText = "Claro que me arrependo! Ele é meu filho! Eu o amo, mesmo com todas suas limitações. Se eu pudesse voltar no tempo e engolir aquelas palavras... Por favor, se você encontrá-lo, diga que eu peço perdão!";
        const options = [
            { text: "Vou levar sua mensagem", action: () => this.closeDialog() },
            { text: "O amor ainda pode salvá-lo", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    comfortFather() {
        const dialogText = "Obrigado por suas palavras... Espero que não seja tarde demais para fazer as pazes com meu filho. Se você encontrá-lo, por favor, diga que eu o amo.";
        const options = [
            { text: "Vou fazer isso", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherJoyfulResponse() {
        const dialogText = "Ele se arrependeu? *lágrimas nos olhos* Meu menino ainda tinha bondade no coração... Obrigado por me dar essa esperança. Agora sei que ele encontrou paz e que nossa última memória não foi de raiva, mas de perdão.";
        const options = [
            { text: "Ele pediu para te dizer que te ama", action: () => this.fatherFinalPeace() },
            { text: "Ele estava em paz quando partiu", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherGratefulResponse() {
        const dialogText = "Sim... todos merecem uma segunda chance. Se ao menos eu tivesse dado essa chance a ele quando era tempo... Mas você deu, e isso me traz paz. Obrigado por ser a pessoa que eu deveria ter sido.";
        const options = [
            { text: "Você pode honrá-lo sendo melhor", action: () => this.fatherRedemption() },
            { text: "O que importa é o amor que vocês tinham", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherSorrowfulResponse() {
        const dialogText = "Ele agradeceu? *chora* Mesmo depois de tudo que fiz... ele ainda conseguiu perdoar. Você me deu um presente precioso - saber que meu filho morreu em paz, sem rancor no coração.";
        const options = [
            { text: "Ele entendeu que você o amava", action: () => this.fatherFinalPeace() },
            { text: "Ele estava livre do sofrimento", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherAcceptanceResponse() {
        const dialogText = "Não estava mais sofrendo? *suspiro de alívio* Então foi a coisa certa a fazer. Como pai, é doloroso aceitar, mas prefiro que ele tenha encontrado paz a que continue atormentado pela minha culpa.";
        const options = [
            { text: "Foi um ato de misericórdia", action: () => this.fatherUnderstanding() },
            { text: "Agora vocês dois podem seguir em frente", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherFinalPeace() {
        const dialogText = "Ele disse isso? *soluça* Eu também o amo... sempre amei. Que essa seja a mensagem que fica: não importa o que aconteceu, o amor entre pai e filho é eterno. Obrigado por me dar essa paz.";
        const options = [
            { text: "Guardarei sempre essa lição", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherRedemption() {
        const dialogText = "Você tem razão. Posso honrar a memória dele sendo o pai que ele mereceu ter. Vou ajudar outras pessoas, vou espalhar bondade em vez de palavras amargas. Essa será minha forma de pedir perdão.";
        const options = [
            { text: "Esse é o melhor memorial para ele", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    fatherUnderstanding() {
        const dialogText = "Foi misericórdia, sim. Às vezes amar alguém significa deixá-lo ir, mesmo quando dói. Você me ensinou que há diferentes formas de salvação. Obrigado por essa lição difícil mas necessária.";
        const options = [
            { text: "O amor verdadeiro às vezes é difícil", action: () => this.closeDialog() }
        ];

        this.showDialog("👨‍🦳 Pai Aflito", dialogText, options);
    }

    onPlayerHearsLamentavelStory() {
        console.log('🎭 Player descobriu a origem da palavra "lamentável" - quest atualizada!');
        
        // Complete the explore-world quest since player discovered the world's lore
        this.completeQuest('explore-world');
        this.updateQuestPanel();
        
        // Show message about quest completion
        this.showMessage('Quest Concluída: Agora você entende a origem da tragédia...');
    }
    
    showDialog(npcName, text, options) {
        // Create dialog overlay
        const dialogOverlay = document.createElement('div');
        dialogOverlay.className = 'dialog-overlay';
        dialogOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 15000;
            font-family: 'Courier New', monospace;
        `;
        
        // Create dialog box
        const dialogBox = document.createElement('div');
        dialogBox.style.cssText = `
            background: linear-gradient(135deg, #2c3e50, #34495e);
            border: 3px solid #f39c12;
            border-radius: 15px;
            padding: 30px;
            max-width: 600px;
            text-align: center;
            box-shadow: 0 0 30px rgba(243, 156, 18, 0.5);
        `;
        
        // NPC name
        const nameDiv = document.createElement('div');
        nameDiv.textContent = npcName;
        nameDiv.style.cssText = `
            font-size: 1.8rem;
            color: #f39c12;
            margin-bottom: 20px;
            font-weight: bold;
            text-shadow: 0 0 10px #f39c12;
        `;
        
        // Dialog text
        const textDiv = document.createElement('div');
        textDiv.textContent = text;
        textDiv.style.cssText = `
            font-size: 1.2rem;
            color: #ecf0f1;
            line-height: 1.6;
            margin-bottom: 30px;
            text-shadow: 0 0 5px rgba(255, 255, 255, 0.3);
        `;
        
        // Options container
        const optionsDiv = document.createElement('div');
        optionsDiv.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 15px;
        `;
        
        // Create option buttons
        options.forEach((option, index) => {
            const button = document.createElement('button');
            button.textContent = option.text;
            button.style.cssText = `
                background: linear-gradient(135deg, #e74c3c, #c0392b);
                color: white;
                border: 2px solid #e74c3c;
                border-radius: 8px;
                padding: 12px 20px;
                font-size: 1.1rem;
                font-family: 'Courier New', monospace;
                cursor: pointer;
                transition: all 0.3s ease;
                text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
            `;
            
            button.addEventListener('mouseenter', () => {
                button.style.background = 'linear-gradient(135deg, #c0392b, #a93226)';
                button.style.transform = 'scale(1.05)';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
                button.style.transform = 'scale(1)';
            });
            
            button.addEventListener('click', () => {
                document.body.removeChild(dialogOverlay);
                option.action();
            });
            
            optionsDiv.appendChild(button);
        });
        
        dialogBox.appendChild(nameDiv);
        dialogBox.appendChild(textDiv);
        dialogBox.appendChild(optionsDiv);
        dialogOverlay.appendChild(dialogBox);
        document.body.appendChild(dialogOverlay);
    }
    
    spareJovem() {
        this.conversationState.hasDecidedFate = true;
        this.showSpareAnimation();
    }
    
    talkToMagoFirst() {
        this.closeDialog();
        console.log('💭 Você decide conversar com o Mago Ancião antes de tomar uma decisão...');
    }
    
    closeDialog() {
        const existingDialog = document.querySelector('.dialog-overlay');
        if (existingDialog) {
            document.body.removeChild(existingDialog);
        }
    }
    
    showSpareAnimation() {
        // Create spare animation overlay
        const spareOverlay = document.createElement('div');
        spareOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: linear-gradient(45deg, #74b9ff, #0984e3);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 20000;
            font-family: 'Courier New', monospace;
        `;
        
        const spareText = document.createElement('div');
        spareText.style.cssText = `
            text-align: center;
            color: white;
            text-shadow: 0 0 20px rgba(255, 255, 255, 0.8);
            animation: spareGlow 3s ease-in-out infinite;
        `;
        
        spareText.innerHTML = `
            <div style="font-size: 4rem; margin-bottom: 30px;">🕊️</div>
            <div style="font-size: 3rem; margin-bottom: 20px;">Piedade Concedida</div>
            <div style="font-size: 1.8rem; opacity: 0.9;">"A verdadeira força está na compaixão"</div>
            <div style="font-size: 1.2rem; margin-top: 30px; opacity: 0.7;">Fim da Jornada</div>
        `;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes spareGlow {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.05); opacity: 0.8; }
            }
        `;
        document.head.appendChild(style);
        
        spareOverlay.appendChild(spareText);
        document.body.appendChild(spareOverlay);
        
        // Keep the ending screen
        console.log('🕊️ Você escolheu a piedade. O ciclo de violência foi quebrado.');
        
        // Complete final quest
        this.completeQuest('choose-fate');
        
        // Complete final quest
        this.completeQuest('choose-fate');
    }
    
    initializeWizardConversation() {
        if (this.wizardConversationInitialized) return;
        
        const wizard = document.getElementById('wizardNpc');
        if (wizard) {
            wizard.addEventListener('click', () => {
                this.startConversationWith('mago');
            });
            wizard.style.cursor = 'pointer';
            this.wizardConversationInitialized = true;
        }
    }
    
    setupQuestSystem() {
        // Setup quest panel toggle
        const questToggle = document.getElementById('questToggle');
        const questContent = document.getElementById('questContent');
        const questHeader = document.getElementById('questHeader');
        
        if (questToggle && questContent) {
            questHeader.addEventListener('click', () => {
                this.toggleQuestPanel();
            });
        }
        
        // Setup div3 (quest modal trigger)
        const div3 = document.querySelector('.div3');
        if (div3) {
            div3.addEventListener('click', () => {
                this.openQuestModal();
            });
        }
        
        // Setup quest modal
        const questModal = document.getElementById('questModal');
        const questModalClose = document.getElementById('questModalClose');
        
        if (questModal && questModalClose) {
            questModalClose.addEventListener('click', () => {
                this.closeQuestModal();
            });
            
            questModal.addEventListener('click', (e) => {
                if (e.target === questModal) {
                    this.closeQuestModal();
                }
            });
        }
        
        // Initial quest panel update
        this.updateQuestPanel();
        
        // Initialize quest markers system
        this.initializeQuestMarkers();
        
        // Initialize NPC quest indicators
        this.updateNPCQuestIndicators();
    }
    
    toggleQuestPanel() {
        const questToggle = document.getElementById('questToggle');
        const questContent = document.getElementById('questContent');
        
        if (questToggle && questContent) {
            this.questSystem.panelCollapsed = !this.questSystem.panelCollapsed;
            
            if (this.questSystem.panelCollapsed) {
                questContent.classList.add('collapsed');
                questToggle.classList.add('collapsed');
                questToggle.textContent = '▶';
            } else {
                questContent.classList.remove('collapsed');
                questToggle.classList.remove('collapsed');
                questToggle.textContent = '▼';
            }
        }
    }
    
    updateQuestPanel() {
        const questContent = document.getElementById('questContent');
        if (!questContent) return;
        
        // Clear current content
        questContent.innerHTML = '';
        
        // Add active quests to panel
        Object.values(this.questSystem.quests).forEach(quest => {
            if (quest.status === 'active') {
                const questElement = document.createElement('div');
                questElement.className = 'quest-item active';
                questElement.innerHTML = `<span>${quest.icon} ${quest.title}</span>`;
                questContent.appendChild(questElement);
            }
        });
        
        // If no active quests, show message
        if (questContent.children.length === 0) {
            const noQuests = document.createElement('div');
            noQuests.className = 'quest-item';
            noQuests.innerHTML = '<span>✅ Nenhuma missão ativa</span>';
            questContent.appendChild(noQuests);
        }
        
        // Update NPC quest indicators whenever quest panel is updated
        this.updateNPCQuestIndicators();
    }
    
    openQuestModal() {
        const questModal = document.getElementById('questModal');
        console.log('🎯 Opening quest modal...', questModal);
        
        if (questModal) {
            this.updateQuestModal();
            questModal.classList.add('open');
            console.log('✅ Quest modal opened - checking interactive map...');
            
            // Debug check for interactive map
            setTimeout(() => {
                const interactiveMap = document.getElementById('interactiveMap');
                console.log('🔍 Interactive map in modal:', interactiveMap);
                if (interactiveMap) {
                    console.log('📐 Interactive map dimensions:', {
                        width: interactiveMap.offsetWidth,
                        height: interactiveMap.offsetHeight,
                        display: getComputedStyle(interactiveMap).display,
                        visibility: getComputedStyle(interactiveMap).visibility
                    });
                }
            }, 100);
        } else {
            console.error('❌ Quest modal element not found!');
        }
    }
    
    closeQuestModal() {
        const questModal = document.getElementById('questModal');
        if (questModal) {
            questModal.classList.remove('open');
            console.log('Modal de quests fechado');
        }
    }
    
    updateQuestModal() {
        const activeQuestsList = document.getElementById('activeQuestsList');
        const completedQuestsList = document.getElementById('completedQuestsList');
        
        if (activeQuestsList) {
            activeQuestsList.innerHTML = '';
            Object.values(this.questSystem.quests).forEach(quest => {
                if (quest.status === 'active') {
                    const questElement = this.createQuestModalItem(quest);
                    activeQuestsList.appendChild(questElement);
                }
            });
            
            if (activeQuestsList.children.length === 0) {
                activeQuestsList.innerHTML = '<p style="color: #95a5a6; font-style: italic;">Nenhuma missão ativa no momento.</p>';
            }
        }
        
        if (completedQuestsList) {
            completedQuestsList.innerHTML = '';
            Object.values(this.questSystem.quests).forEach(quest => {
                if (quest.status === 'completed') {
                    const questElement = this.createQuestModalItem(quest);
                    completedQuestsList.appendChild(questElement);
                }
            });
            
            if (completedQuestsList.children.length === 0) {
                completedQuestsList.innerHTML = '<p style="color: #95a5a6; font-style: italic;">Nenhuma missão concluída ainda.</p>';
            }
        }
        
        // Update quest markers and player marks on the modal map
        this.updateQuestMarkers();
        this.renderPlayerMarks();
    }
    
    createQuestModalItem(quest) {
        const questElement = document.createElement('div');
        questElement.className = `quest-modal-item ${quest.status}`;
        questElement.innerHTML = `
            <div class="quest-title">${quest.icon} ${quest.title}</div>
            <div class="quest-description">${quest.description}</div>
            <div class="quest-status ${quest.status}">
                ${quest.status === 'active' ? 'ATIVA' : 'CONCLUÍDA'}
            </div>
        `;
        return questElement;
    }
    
    completeQuest(questId) {
        if (this.questSystem.quests[questId]) {
            this.questSystem.quests[questId].status = 'completed';
            this.updateQuestPanel();
            this.updateQuestMarkers(); // Update markers when quest status changes
            this.updateNPCQuestIndicators(); // Update NPC quest indicators
            console.log(`🏆 Quest completada: ${this.questSystem.quests[questId].title}`);
        }
    }
    
    activateQuest(questId) {
        if (this.questSystem.quests[questId]) {
            this.questSystem.quests[questId].status = 'active';
            this.updateQuestPanel();
            this.updateQuestMarkers(); // Update markers when quest status changes
            this.updateNPCQuestIndicators(); // Update NPC quest indicators
            console.log(`📋 Quest ativada: ${this.questSystem.quests[questId].title}`);
        }
    }

    initializeQuestMarkers() {
        // Define quest marker positions based on NPC locations
        this.questMarkerPositions = {
            'tutorial': { 
                minimap: { x: 50, y: 50 }, // Center for mago
                modal: { x: 50, y: 50 },
                color: 'yellow'
            },
            'explore-world': { 
                minimap: { x: 15, y: 50 }, // Left side for father
                modal: { x: 15, y: 50 },
                color: 'yellow'
            },
            'help-world': { 
                minimap: { x: 85, y: 50 }, // Right side - help world from omvej threat
                modal: { x: 85, y: 50 },
                color: 'red'
            },
            'defeat-omvej': { 
                minimap: { x: 85, y: 50 }, // Right side for monster
                modal: { x: 85, y: 50 },
                color: 'yellow'
            },
            'choose-fate': { 
                minimap: { x: 85, y: 50 }, // Right side for jovem lamentavel
                modal: { x: 85, y: 50 },
                color: 'yellow'
            }
        };
        
        // Initial markers update
        this.updateQuestMarkers();
    }

    updateQuestMarkers() {
        console.log('🔄 Updating quest markers...');
        this.clearQuestMarkers();
        
        // Get active quests
        const activeQuests = Object.values(this.questSystem.quests)
            .filter(quest => quest.status === 'active');
        
        console.log('🎯 Active quests found:', activeQuests.map(q => ({ id: q.id, title: q.title })));
        
        // Create markers for each active quest
        activeQuests.forEach(quest => {
            console.log(`🏷️ Creating marker for quest: ${quest.id}`);
            this.createQuestMarker(quest.id);
        });
        
        console.log('✅ Quest markers update completed');
    }

    clearQuestMarkers() {
        // Clear minimap markers
        const minimapContainer = document.getElementById('questMarkersMinima');
        if (minimapContainer) {
            minimapContainer.innerHTML = '';
        }
        
        // Clear modal markers
        const modalContainer = document.getElementById('questMarkersModal');
        if (modalContainer) {
            modalContainer.innerHTML = '';
        }
    }

    createQuestMarker(questId) {
        const position = this.questMarkerPositions[questId];
        if (!position) return;
        
        const isRed = position.color === 'red';
        
        // Create minimap marker
        const minimapContainer = document.getElementById('questMarkersMinima');
        if (minimapContainer) {
            const minimapMarker = document.createElement('div');
            minimapMarker.className = isRed ? 'quest-marker-mini red' : 'quest-marker-mini';
            minimapMarker.style.left = `${position.minimap.x}%`;
            minimapMarker.style.top = `${position.minimap.y}%`;
            minimapMarker.title = this.questSystem.quests[questId]?.title || 'Quest Ativa';
            minimapContainer.appendChild(minimapMarker);
        }
        
        // Create modal marker (clickable for teleport)
        const modalContainer = document.getElementById('questMarkersModal');
        console.log('🎯 Creating quest marker for modal:', { questId, modalContainer, position });
        
        if (modalContainer) {
            const modalMarker = document.createElement('div');
            modalMarker.className = isRed ? 'quest-marker-modal red clickable' : 'quest-marker-modal clickable';
            modalMarker.style.left = `${position.modal.x}%`;
            modalMarker.style.top = `${position.modal.y}%`;
            modalMarker.style.zIndex = '50'; // Ensure it's above other elements
            modalMarker.style.pointerEvents = 'all'; // Ensure it can receive clicks
            modalMarker.title = `${this.questSystem.quests[questId]?.title || 'Quest Ativa'} - Clique para teleportar!`;
            modalMarker.dataset.questId = questId;
            
            console.log('🔄 Quest marker created:', {
                className: modalMarker.className,
                position: `${position.modal.x}%, ${position.modal.y}%`,
                zIndex: modalMarker.style.zIndex,
                questId: questId
            });
            
            // Add multiple event handlers for better compatibility
            modalMarker.addEventListener('click', (event) => {
                console.log('🎯 Quest marker clicked!', { questId, event });
                event.preventDefault();
                event.stopPropagation(); // Prevent map click
                this.teleportToNPC(questId);
            });
            
            modalMarker.addEventListener('mousedown', (event) => {
                console.log('🔄 Quest marker mousedown:', questId);
                event.stopPropagation();
            });
            
            modalMarker.addEventListener('mouseenter', () => {
                console.log('✨ Hovering quest marker:', questId);
                modalMarker.style.transform = 'translate(-50%, -50%) scale(1.5)';
            });
            
            modalMarker.addEventListener('mouseleave', () => {
                modalMarker.style.transform = 'translate(-50%, -50%) scale(1)';
            });
            
            modalContainer.appendChild(modalMarker);
            console.log('✅ Quest marker added to container');
        } else {
            console.error('❌ Modal container not found for quest markers!');
        }
    }

    updateNPCQuestIndicators() {
        // Define which NPCs are associated with which quests
        const npcQuestMap = {
            'wizardQuestIndicator': ['tutorial', 'explore-world'], // Wizard has tutorial and explore-world quests
            'fatherQuestIndicator': ['explore-world'] // Father has explore-world quest
        };
        
        // Check each NPC's quest indicator
        Object.keys(npcQuestMap).forEach(indicatorId => {
            const indicator = document.getElementById(indicatorId);
            if (!indicator) return;
            
            const associatedQuests = npcQuestMap[indicatorId];
            
            // Check if any of the NPC's associated quests are active
            const hasActiveQuest = associatedQuests.some(questId => 
                this.questSystem.quests[questId] && 
                this.questSystem.quests[questId].status === 'active'
            );
            
            // Show or hide the indicator
            if (hasActiveQuest) {
                indicator.style.display = 'inline-block';
            } else {
                indicator.style.display = 'none';
            }
        });
    }

    // === TELEPORT SYSTEM ===
    
    teleportToNPC(questId) {
        console.log(`🎯 TELEPORT INITIATED for quest: ${questId}`);
        console.log('📍 Current background position:', this.backgroundPosition);
        console.log('📍 Max movement:', this.maxMovement);
        
        // Map quest IDs to NPC positions
        const npcPositions = {
            'tutorial': { 
                name: 'Mago Sabio', 
                position: 0.5, // Centro (50% do background)
                backgroundPosition: this.maxMovement / 2
            },
            'explore-world': { 
                name: 'Pai Aventureiro', 
                position: 0.02, // Bem mais à esquerda (2% do background) 
                backgroundPosition: this.maxMovement * 0.02
            },
            'help-world': { 
                name: 'Área de Perigo', 
                position: 0.85, // Direita (85% do background)
                backgroundPosition: this.maxMovement * 0.85
            },
            'defeat-omvej': { 
                name: 'Monstro Omvej', 
                position: 0.85, // Direita (85% do background)
                backgroundPosition: this.maxMovement * 0.85
            },
            'choose-fate': { 
                name: 'Jovem Lamentavel', 
                position: 0.85, // Direita (85% do background)
                backgroundPosition: this.maxMovement * 0.85
            }
        };
        
        const targetNPC = npcPositions[questId];
        if (!targetNPC) {
            console.warn(`⚠️ NPC não encontrado para quest: ${questId}`);
            this.showMessage('⚠️ Local de teleporte não encontrado!');
            return;
        }
        
        // Show teleport confirmation
        const confirmTeleport = confirm(`🎀 Teleportar para ${targetNPC.name}?\n\nIsso irá mover você diretamente até o NPC relacionado à sua missão.`);
        
        if (confirmTeleport) {
            this.performTeleport(targetNPC);
        }
    }
    
    performTeleport(targetNPC) {
        console.log(`✨ Executando teleporte para: ${targetNPC.name}`);
        
        // Close quest modal first
        this.closeQuestModal();
        
        // Block movement during teleport
        this.movementBlocked = true;
        
        // Create teleport animation
        this.createTeleportAnimation();
        
        // Wait for animation, then teleport
        setTimeout(() => {
            // Update background position
            this.backgroundPosition = targetNPC.backgroundPosition;
            this.updateBackgroundPosition();
            
            // Show success message
            this.showMessage(`✨ Teleportado para ${targetNPC.name}!`);
            
            // Unblock movement
            this.movementBlocked = false;
            
            console.log(`✅ Teleporte concluído! Nova posição: ${this.backgroundPosition}px`);
        }, 1500); // 1.5 seconds for teleport animation
    }
    
    createTeleportAnimation() {
        // Get div1 (viewport container) for animation
        const div1 = document.querySelector('.div1');
        const div1Rect = div1.getBoundingClientRect();
        
        // Create teleport effect
        const teleportEffect = document.createElement('div');
        teleportEffect.className = 'teleport-effect';
        teleportEffect.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: linear-gradient(45deg, 
                rgba(138, 43, 226, 0.8) 0%, 
                rgba(75, 0, 130, 0.9) 25%,
                rgba(255, 215, 0, 0.8) 50%,
                rgba(138, 43, 226, 0.9) 75%,
                rgba(75, 0, 130, 0.8) 100%);
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: teleportFlash 1.5s ease-in-out;
            pointer-events: none;
        `;
        
        // Add teleport text
        const teleportText = document.createElement('div');
        teleportText.style.cssText = `
            color: white;
            font-size: 48px;
            font-weight: bold;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
            animation: teleportPulse 1.5s ease-in-out;
        `;
        teleportText.textContent = '✨ TELEPORTANDO... ✨';
        
        teleportEffect.appendChild(teleportText);
        
        // Add particles
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: 6px;
                height: 6px;
                background: #FFD700;
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: teleportParticle${i % 4} 1.5s ease-out;
            `;
            teleportEffect.appendChild(particle);
        }
        
        // Add animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes teleportFlash {
                0% { opacity: 0; }
                20% { opacity: 1; }
                80% { opacity: 1; }
                100% { opacity: 0; }
            }
            @keyframes teleportPulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.2); opacity: 0.8; }
            }
            @keyframes teleportParticle0 {
                0% { transform: scale(0) rotate(0deg); opacity: 1; }
                100% { transform: scale(2) rotate(360deg); opacity: 0; }
            }
            @keyframes teleportParticle1 {
                0% { transform: scale(0) rotate(0deg); opacity: 1; }
                100% { transform: scale(1.5) rotate(-360deg); opacity: 0; }
            }
            @keyframes teleportParticle2 {
                0% { transform: scale(0) rotate(0deg); opacity: 1; }
                100% { transform: scale(2.5) rotate(180deg); opacity: 0; }
            }
            @keyframes teleportParticle3 {
                0% { transform: scale(0) rotate(0deg); opacity: 1; }
                100% { transform: scale(1.8) rotate(-180deg); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        // Add to body
        document.body.appendChild(teleportEffect);
        
        // Remove animation after completion
        setTimeout(() => {
            if (teleportEffect.parentNode) {
                teleportEffect.parentNode.removeChild(teleportEffect);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
        }, 1500);
    }

    // === PLAYER MARKS SYSTEM ===
    
    initializePlayerMarksSystem() {
        console.log('🗺️ Initializing Player Marks System...');
        
        // Initialize interactive map click handling
        const interactiveMap = document.getElementById('interactiveMap');
        console.log('🔍 Interactive map element:', interactiveMap);
        
        if (interactiveMap) {
            console.log('✅ Interactive map found, adding event listeners');
            
            // Primary event listeners
            interactiveMap.addEventListener('click', (event) => {
                console.log('🖱️ Map clicked!', event);
                this.handleMapClick(event);
            });
            interactiveMap.addEventListener('contextmenu', (event) => {
                console.log('🖱️ Map right-clicked!', event);
                this.handleMapRightClick(event);
            });
            
            // Debug: Add listeners to child elements too
            const mapBackground = interactiveMap.querySelector('.map-background');
            if (mapBackground) {
                console.log('🖼️ Adding listeners to map background');
                mapBackground.addEventListener('click', (event) => {
                    console.log('🖱️ Map background clicked!', event);
                    event.stopPropagation();
                    this.handleMapClick(event);
                });
            }
            
            // Add test click area
            interactiveMap.style.border = '2px dashed #f39c12';
            interactiveMap.title = 'Click me to place a mark!';
            
        } else {
            console.error('❌ Interactive map element not found!');
            
            // Try to find it with different methods
            setTimeout(() => {
                const mapById = document.getElementById('interactiveMap');
                const mapByClass = document.querySelector('.interactive-map');
                const mapContainer = document.querySelector('.interactive-map-container');
                console.log('🔍 Searching for map elements:', {
                    mapById,
                    mapByClass,
                    mapContainer
                });
            }, 1000);
        }
        
        // Initialize mark creation modal
        this.initializeMarkCreationModal();
        
        // Initialize context menu
        this.initializeContextMenu();
        
        // Initialize tooltip
        this.initializeTooltip();
        
        // Render existing marks
        this.renderPlayerMarks();
        
        // Initialize test button for debugging
        setTimeout(() => {
            const testButton = document.getElementById('testQuestMarkers');
            if (testButton) {
                testButton.addEventListener('click', () => {
                    this.testQuestMarkers();
                });
                console.log('✅ Test button initialized');
            }
        }, 500);
        
        console.log('✅ Player Marks System initialized');
    }
    
    testQuestMarkers() {
        console.log('🧪 Testing Quest Markers...');
        
        // Check if quest markers exist
        const modalContainer = document.getElementById('questMarkersModal');
        const markers = modalContainer ? modalContainer.querySelectorAll('.quest-marker-modal') : [];
        
        console.log('📊 Quest Markers Debug Info:', {
            modalContainer: modalContainer,
            markersFound: markers.length,
            markers: Array.from(markers).map(m => ({
                className: m.className,
                position: { left: m.style.left, top: m.style.top },
                questId: m.dataset.questId,
                zIndex: m.style.zIndex
            })),
            activeQuests: Object.values(this.questSystem.quests).filter(q => q.status === 'active')
        });
        
        // Force create test marker if none exist
        if (markers.length === 0) {
            console.log('⚠️ No markers found, creating test marker...');
            this.createTestMarker();
        } else {
            // Test click on first marker
            console.log('🎯 Testing click on first marker...');
            const firstMarker = markers[0];
            if (firstMarker) {
                firstMarker.click();
            }
        }
    }
    
    createTestMarker() {
        const modalContainer = document.getElementById('questMarkersModal');
        if (!modalContainer) {
            console.error('❌ No modal container found!');
            return;
        }
        
        console.log('🛠️ Creating test marker...');
        const testMarker = document.createElement('div');
        testMarker.className = 'quest-marker-modal clickable';
        testMarker.style.left = '50%';
        testMarker.style.top = '30%';
        testMarker.style.zIndex = '100';
        testMarker.style.pointerEvents = 'all';
        testMarker.style.background = '#00ff00'; // Green for visibility
        testMarker.title = 'TEST MARKER - Click to teleport!';
        testMarker.dataset.questId = 'tutorial';
        
        testMarker.addEventListener('click', (event) => {
            console.log('✅ TEST MARKER CLICKED!');
            event.preventDefault();
            event.stopPropagation();
            alert('Test marker clicked! Teleport would happen here.');
            this.teleportToNPC('tutorial');
        });
        
        modalContainer.appendChild(testMarker);
        console.log('✅ Test marker created');
    }
    
    handleMapClick(event) {
        console.log('🎯 handleMapClick called', {
            target: event.target,
            targetClasses: event.target.classList.toString(),
            clientX: event.clientX,
            clientY: event.clientY
        });
        
        // Prevent if clicking on existing marks
        if (event.target.classList.contains('player-mark') || 
            event.target.classList.contains('quest-marker-modal')) {
            console.log('🚫 Click ignored - clicked on existing mark');
            return;
        }
        
        event.preventDefault();
        const rect = event.target.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        
        console.log('📍 Calculated position:', { x, y, rect });
        
        // Store pending position and open mark creation modal
        this.pendingMarkPosition = { x, y };
        console.log('🎯 Opening player mark modal...');
        this.openPlayerMarkModal();
    }
    
    handleMapRightClick(event) {
        event.preventDefault();
        
        // Check if right-clicking on a player mark
        if (event.target.classList.contains('player-mark')) {
            const markId = event.target.dataset.markId;
            this.selectedMark = this.playerMarks.find(mark => mark.id == markId);
            this.showContextMenu(event.clientX, event.clientY);
        } else {
            this.hideContextMenu();
        }
    }
    
    openPlayerMarkModal(editingMark = null) {
        console.log('🎪 Opening player mark modal', { editingMark });
        
        const modal = document.getElementById('playerMarkModal');
        const titleInput = document.getElementById('markTitle');
        const descriptionInput = document.getElementById('markDescription');
        const iconSelect = document.getElementById('markIcon');
        
        console.log('🔍 Modal elements:', {
            modal,
            titleInput,
            descriptionInput,
            iconSelect
        });
        
        if (!modal) {
            console.error('❌ Player mark modal not found!');
            return;
        }
        
        if (editingMark) {
            console.log('✏️ Editing existing mark');
            titleInput.value = editingMark.title;
            descriptionInput.value = editingMark.description || '';
            iconSelect.value = editingMark.icon;
            modal.dataset.editingMarkId = editingMark.id;
        } else {
            console.log('➕ Creating new mark');
            titleInput.value = 'mark';
            descriptionInput.value = '';
            iconSelect.value = '📍';
            delete modal.dataset.editingMarkId;
        }
        
        modal.classList.add('open');
        if (titleInput) titleInput.focus();
        console.log('✅ Modal opened successfully');
    }
    
    closePlayerMarkModal() {
        const modal = document.getElementById('playerMarkModal');
        modal.classList.remove('open');
        this.pendingMarkPosition = null;
        delete modal.dataset.editingMarkId;
    }
    
    createOrUpdatePlayerMark() {
        const titleInput = document.getElementById('markTitle');
        const descriptionInput = document.getElementById('markDescription');
        const iconSelect = document.getElementById('markIcon');
        const modal = document.getElementById('playerMarkModal');
        
        const title = titleInput.value.trim();
        if (!title) {
            this.showMessage('⚠️ O título da marca é obrigatório!');
            titleInput.focus();
            return;
        }
        
        // Validate title input - only allow safe characters
        if (!this.validateMarkTitle(title)) {
            this.showMessage('⚠️ O título contém caracteres inválidos! Use apenas letras, números, espaços e pontuação básica.');
            titleInput.focus();
            return;
        }
        
        const markData = {
            title: title,
            description: descriptionInput.value.trim(),
            icon: iconSelect.value,
            createdAt: new Date().toISOString()
        };
        
        if (modal.dataset.editingMarkId) {
            // Update existing mark
            const markId = parseInt(modal.dataset.editingMarkId);
            const markIndex = this.playerMarks.findIndex(mark => mark.id === markId);
            if (markIndex !== -1) {
                this.playerMarks[markIndex] = { ...this.playerMarks[markIndex], ...markData };
                this.showMessage(`✅ Marca "${title}" atualizada!`);
            }
        } else {
            // Create new mark
            if (!this.pendingMarkPosition) return;
            
            const newMark = {
                id: this.currentMarkId++,
                ...markData,
                x: this.pendingMarkPosition.x,
                y: this.pendingMarkPosition.y
            };
            
            this.playerMarks.push(newMark);
            this.showMessage(`📍 Nova marca "${title}" criada!`);
        }
        
        this.savePlayerMarks();
        this.renderPlayerMarks();
        this.closePlayerMarkModal();
    }
    
    deletePlayerMark(markId) {
        const markIndex = this.playerMarks.findIndex(mark => mark.id === markId);
        if (markIndex !== -1) {
            const markTitle = this.playerMarks[markIndex].title;
            this.playerMarks.splice(markIndex, 1);
            this.savePlayerMarks();
            this.renderPlayerMarks();
            this.showMessage(`🗑️ Marca "${markTitle}" removida!`);
        }
        this.hideContextMenu();
    }
    
    validateMarkTitle(title) {
        // Allow letters (any language), numbers, spaces, and basic punctuation
        const allowedPattern = /^[a-zA-ZÀ-ÿ0-9\s\.,\!\?\-\(\)\[\]\'\"]*$/;
        
        // Check if the title matches the allowed pattern
        if (!allowedPattern.test(title)) {
            return false;
        }
        
        // Check for minimum and maximum length
        if (title.length < 1 || title.length > 50) {
            return false;
        }
        
        // Prevent potential XSS attempts - no HTML tags or script-like content
        const dangerousPatterns = [
            /<script/i,
            /<\/script>/i,
            /javascript:/i,
            /on\w+\s*=/i,
            /<iframe/i,
            /<embed/i,
            /<object/i
        ];
        
        for (const pattern of dangerousPatterns) {
            if (pattern.test(title)) {
                return false;
            }
        }
        
        return true;
    }
    
    renderPlayerMarks() {
        console.log('🎨 Rendering player marks...', this.playerMarks);
        
        const container = document.getElementById('playerMarksContainer');
        console.log('🔍 Player marks container:', container);
        
        if (!container) {
            console.error('❌ Player marks container not found!');
            return;
        }
        
        container.innerHTML = '';
        
        console.log(`📍 Rendering ${this.playerMarks.length} marks`);
        
        this.playerMarks.forEach((mark, index) => {
            console.log(`🏷️ Rendering mark ${index + 1}:`, mark);
            
            const markElement = document.createElement('div');
            markElement.className = 'player-mark';
            markElement.style.left = `${mark.x}%`;
            markElement.style.top = `${mark.y}%`;
            markElement.textContent = mark.icon;
            markElement.dataset.markId = mark.id;
            markElement.title = mark.title;
            
            // Add hover events
            markElement.addEventListener('mouseenter', (event) => this.showTooltip(event, mark));
            markElement.addEventListener('mouseleave', () => this.hideTooltip());
            
            container.appendChild(markElement);
        });
        
        console.log('✅ Player marks rendered successfully');
    }
    
    showTooltip(event, mark) {
        const tooltip = document.getElementById('playerMarkTooltip');
        if (!tooltip) return;
        
        const iconElement = tooltip.querySelector('.tooltip-icon');
        const titleElement = tooltip.querySelector('.tooltip-title');
        const descriptionElement = tooltip.querySelector('.tooltip-description');
        
        iconElement.textContent = mark.icon;
        titleElement.textContent = mark.title;
        descriptionElement.textContent = mark.description || 'Sem descrição';
        
        // Position tooltip
        const rect = event.target.getBoundingClientRect();
        tooltip.style.left = `${rect.right + 10}px`;
        tooltip.style.top = `${rect.top}px`;
        
        tooltip.classList.add('visible');
        
        // Setup tooltip buttons
        const editBtn = tooltip.querySelector('.edit-btn');
        const deleteBtn = tooltip.querySelector('.delete-btn');
        
        editBtn.onclick = () => {
            this.hideTooltip();
            this.openPlayerMarkModal(mark);
        };
        
        deleteBtn.onclick = () => {
            this.hideTooltip();
            if (confirm(`Tem certeza que deseja remover a marca "${mark.title}"?`)) {
                this.deletePlayerMark(mark.id);
            }
        };
    }
    
    hideTooltip() {
        const tooltip = document.getElementById('playerMarkTooltip');
        if (tooltip) {
            tooltip.classList.remove('visible');
        }
    }
    
    showContextMenu(x, y) {
        const contextMenu = document.getElementById('playerMarkContextMenu');
        if (!contextMenu) return;
        
        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
        contextMenu.classList.add('visible');
        
        // Add click-outside handler
        setTimeout(() => {
            document.addEventListener('click', this.handleContextMenuClickOutside.bind(this), { once: true });
        }, 0);
    }
    
    hideContextMenu() {
        const contextMenu = document.getElementById('playerMarkContextMenu');
        if (contextMenu) {
            contextMenu.classList.remove('visible');
        }
    }
    
    handleContextMenuClickOutside(event) {
        if (!event.target.closest('#playerMarkContextMenu')) {
            this.hideContextMenu();
        }
    }
    
    initializeMarkCreationModal() {
        const createBtn = document.getElementById('createMarkBtn');
        const cancelBtn = document.getElementById('cancelMarkBtn');
        const closeBtn = document.getElementById('playerMarkModalClose');
        
        if (createBtn) {
            createBtn.addEventListener('click', () => this.createOrUpdatePlayerMark());
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.closePlayerMarkModal());
        }
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closePlayerMarkModal());
        }
        
        // Enter key to create mark and input validation
        const titleInput = document.getElementById('markTitle');
        if (titleInput) {
            titleInput.addEventListener('keypress', (event) => {
                if (event.key === 'Enter') {
                    this.createOrUpdatePlayerMark();
                    return;
                }
                
                // Real-time validation - prevent invalid characters
                const char = event.key;
                const allowedPattern = /^[a-zA-ZÀ-ÿ0-9\s\.,\!\?\-\(\)\[\]\'\"]*$/;
                
                if (!allowedPattern.test(char)) {
                    event.preventDefault();
                    this.showMessage('⚠️ Caractere inválido! Use apenas letras, números e pontuação básica.');
                }
            });
            
            // Also validate on paste
            titleInput.addEventListener('paste', (event) => {
                setTimeout(() => {
                    const value = titleInput.value;
                    if (!this.validateMarkTitle(value)) {
                        titleInput.value = value.replace(/[^a-zA-ZÀ-ÿ0-9\s\.,\!\?\-\(\)\[\]\'\"]/g, '');
                        this.showMessage('⚠️ Alguns caracteres foram removidos por serem inválidos.');
                    }
                }, 0);
            });
        }
        
        // Validate description field as well
        const descriptionInput = document.getElementById('markDescription');
        if (descriptionInput) {
            descriptionInput.addEventListener('keypress', (event) => {
                const char = event.key;
                const allowedPattern = /^[a-zA-ZÀ-ÿ0-9\s\.,\!\?\-\(\)\[\]\'\"]*$/;
                
                if (!allowedPattern.test(char)) {
                    event.preventDefault();
                    this.showMessage('⚠️ Caractere inválido na descrição! Use apenas letras, números e pontuação básica.');
                }
            });
            
            descriptionInput.addEventListener('paste', (event) => {
                setTimeout(() => {
                    const value = descriptionInput.value;
                    const cleanValue = value.replace(/[^a-zA-ZÀ-ÿ0-9\s\.,\!\?\-\(\)\[\]\'\"]/g, '');
                    if (value !== cleanValue) {
                        descriptionInput.value = cleanValue;
                        this.showMessage('⚠️ Alguns caracteres foram removidos da descrição por serem inválidos.');
                    }
                }, 0);
            });
        }
    }
    
    initializeContextMenu() {
        const editOption = document.getElementById('editMarkOption');
        const deleteOption = document.getElementById('deleteMarkOption');
        
        if (editOption) {
            editOption.addEventListener('click', () => {
                if (this.selectedMark) {
                    this.hideContextMenu();
                    this.openPlayerMarkModal(this.selectedMark);
                }
            });
        }
        
        if (deleteOption) {
            deleteOption.addEventListener('click', () => {
                if (this.selectedMark) {
                    if (confirm(`Tem certeza que deseja remover a marca "${this.selectedMark.title}"?`)) {
                        this.deletePlayerMark(this.selectedMark.id);
                    }
                }
            });
        }
    }
    
    initializeTooltip() {
        // Tooltip is initialized per mark in renderPlayerMarks
    }
    
    savePlayerMarks() {
        try {
            localStorage.setItem('fantasyGame_playerMarks', JSON.stringify(this.playerMarks));
            localStorage.setItem('fantasyGame_currentMarkId', this.currentMarkId.toString());
        } catch (error) {
            console.warn('Failed to save player marks to localStorage:', error);
        }
    }
    
    loadPlayerMarks() {
        try {
            const savedMarks = localStorage.getItem('fantasyGame_playerMarks');
            const savedMarkId = localStorage.getItem('fantasyGame_currentMarkId');
            
            if (savedMarkId) {
                this.currentMarkId = parseInt(savedMarkId);
            }
            
            return savedMarks ? JSON.parse(savedMarks) : [];
        } catch (error) {
            console.warn('Failed to load player marks from localStorage:', error);
            return [];
        }
    }
    
    // Get spell element type
    getSpellElement(spellType) {
        switch (spellType) {
            case 'fireball': return 'fire';
            case 'blizzard': return 'ice';
            case 'thunder': return 'lightning';
            case 'wave': return 'water';
            case 'deathskull': return 'death';
            default: return 'neutral';
        }
    }
    
    resetMonster() {
        this.monsterCurrentHealth = this.monsterMaxHealth;
        this.updateMonsterHealthBar();
        
        if (this.monsterElement) {
            this.monsterElement.style.animation = 'monsterIdle 4s ease-in-out infinite';
            this.monsterElement.style.transform = 'translate(-50%, -50%)';
            this.monsterElement.style.opacity = '1';
        }
        
        console.log('Monstro ressurgiu com vida completa!');
    }
    
    // 🛡️ Habilidade: Verifica se o monstro está fora da tela (protegido)
    isMonsterOffScreen() {
        // Posição do monstro em % (configurado no CSS como left: 70%)
        const monsterLeftPercent = 70;
        
        // Converter para pixels na largura total do background
        const monsterPixelPosition = (monsterLeftPercent / 100) * this.backgroundWidth;
        
        // Calcular janela visível atual
        const visibleWindowStart = this.backgroundPosition;
        const visibleWindowEnd = this.backgroundPosition + this.viewportWidth;
        
        // Tamanho aproximado do monstro (área de proteção)
        const monsterSize = 150; // pixels
        const monsterStart = monsterPixelPosition - monsterSize / 2;
        const monsterEnd = monsterPixelPosition + monsterSize / 2;
        
        // Monstro está fora da tela se não há sobreposição com a janela visível
        const isOffScreen = (monsterEnd < visibleWindowStart || monsterStart > visibleWindowEnd);
        
        console.log(`🛡️ Verificação de proteção:`, {
            monsterLeftPercent,
            monsterPixelPosition,
            monsterStart,
            monsterEnd,
            visibleWindowStart,
            visibleWindowEnd,
            backgroundPosition: this.backgroundPosition,
            viewportWidth: this.viewportWidth,
            backgroundWidth: this.backgroundWidth,
            isOffScreen,
            protection: isOffScreen ? 'ATIVA' : 'INATIVA'
        });
        
        return isOffScreen;
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Fantasy Game Interface loaded successfully!');
    window.gameController = new GameController();
});

// Magic System Class
class MagicSystem {
    constructor(gameController) {
        this.gameController = gameController;
        this.lastHealCast = 0; // Track heal spell cooldown
        this.spells = {
            fireball: {
                name: 'Fireball',
                element: 'fire',
                damage: 50,
                manaCost: 15,
                cooldown: 6000, // 6 seconds
                lastCast: 0
            },
            blizzard: {
                name: 'Blizzard',
                element: 'ice',
                damage: 75,
                manaCost: 30,
                cooldown: 12000, // 12 seconds
                lastCast: 0,
                duration: 3000 // 3 seconds duration
            },
            thunder: {
                name: 'Thunder',
                element: 'lightning',
                damage: 90,
                manaCost: 25,
                cooldown: 9000, // 9 seconds
                lastCast: 0,
                duration: 1500 // 1.5 seconds duration
            },
            wave: {
                name: 'Wave',
                element: 'water',
                damage: 60,
                manaCost: 20,
                cooldown: 7500, // 7.5 seconds
                lastCast: 0,
                duration: 2000 // 2 seconds duration
            },
            heal: {
                name: 'Heal',
                element: 'holy',
                healAmount: 1000,
                manaCost: 25,
                cooldown: 8000, // 8 seconds
                lastCast: 0
            }
        };
        this.activeEffects = [];
    }
    
    castFireball() {
        const now = Date.now();
        const fireball = this.spells.fireball;
        
        // Check cooldown
        if (now - fireball.lastCast < fireball.cooldown) {
            console.log('Bola de Fogo está em recarga!');
            return false;
        }
        
        // Check mana
        if (this.gameController.playerStats.mana.current < fireball.manaCost) {
            console.log('Mana insuficiente para Bola de Fogo! Precisa de ' + fireball.manaCost + ' mana.');
            return false;
        }
        
        // Consume mana
        this.gameController.modifyMana(-fireball.manaCost);
        
        // Block movement during casting
        this.gameController.movementBlocked = true;
        
        // Update last cast time
        fireball.lastCast = now;
        
        // Create fireball animation
        this.createFireballAnimation();
        
        console.log('Bola de Fogo lançada!');
        
        // Start cooldown visual
        this.startCooldownVisual('fireball', 'div5');
        
        return true;
    }
    
    castBlizzard() {
        const now = Date.now();
        const blizzard = this.spells.blizzard;
        
        // Check cooldown
        if (now - blizzard.lastCast < blizzard.cooldown) {
            console.log('Nevasca está em recarga!');
            return false;
        }
        
        // Check mana
        if (this.gameController.playerStats.mana.current < blizzard.manaCost) {
            console.log('Mana insuficiente para Nevasca! Precisa de ' + blizzard.manaCost + ' mana.');
            return false;
        }
        
        // Consume mana
        this.gameController.modifyMana(-blizzard.manaCost);
        
        // Block movement during casting
        this.gameController.movementBlocked = true;
        
        // Update last cast time
        blizzard.lastCast = now;
        
        // Create blizzard animation
        this.createBlizzardAnimation();
        
        console.log('Nevasca lançada!');
        
        // Start cooldown visual
        this.startCooldownVisual('blizzard', 'div6');
        
        return true;
    }
    
    createWaveAnimation() {
        // Get div1 (viewport container) position
        const div1 = document.querySelector('.div1');
        const div1Rect = div1.getBoundingClientRect();
        
        // Create wave element
        const wave = document.createElement('div');
        wave.className = 'wave wave-animation';
        
        // Position at center of viewport (where enemies are)
        const centerX = div1Rect.left + div1Rect.width / 2;
        const centerY = div1Rect.top + div1Rect.height / 2;
        
        wave.style.left = (centerX - div1Rect.width / 2) + 'px';
        wave.style.top = (centerY - 50) + 'px'; // Center vertically with wave
        wave.style.width = div1Rect.width + 'px';
        
        // Add to body (not viewport to avoid clipping)
        document.body.appendChild(wave);
        
        // Initialize wizard conversation if not already done
        this.gameController.initializeWizardConversation();
        
        // Handle screen-wide spell collision
        this.handleScreenWideSpell('wave');
        
        // Restore movement after animation completes
        setTimeout(() => {
            if (wave.parentNode) {
                wave.parentNode.removeChild(wave);
            }
            // Unblock movement when spell ends
            this.gameController.movementBlocked = false;
            console.log('Movimento restaurado após Onda');
        }, 2200);
        
        // Add to active effects for collision detection
        this.activeEffects.push({
            type: 'wave',
            element: wave,
            startTime: Date.now(),
            damage: this.spells.wave.damage
        });
    }
    
    createDeathSkullAnimation() {
        // Get div1 (viewport container) position
        const div1 = document.querySelector('.div1');
        const div1Rect = div1.getBoundingClientRect();
        
        // Create death skull element
        const skull = document.createElement('div');
        skull.className = 'death-skull death-skull-animation';
        skull.innerHTML = '💀';
        skull.style.cssText = `
            position: fixed;
            font-size: 4rem;
            z-index: 9999;
            pointer-events: none;
            text-shadow: 0 0 20px #ff0000;
            animation: deathSkullMove 1.5s ease-out forwards;
        `;
        
        // Position at center X of div1, bottom Y of div1
        const centerX = div1Rect.left + div1Rect.width / 2;
        const bottomY = div1Rect.bottom;
        
        skull.style.left = (centerX - 32) + 'px'; // Center the skull
        skull.style.top = bottomY + 'px';
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes deathSkullMove {
                0% {
                    transform: translateY(0) rotate(0deg) scale(1);
                    opacity: 1;
                }
                50% {
                    transform: translateY(-200px) rotate(180deg) scale(1.5);
                    opacity: 1;
                }
                100% {
                    transform: translateY(-400px) rotate(360deg) scale(2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        // Add to body
        document.body.appendChild(skull);
        
        // Deal massive damage to monster using same system as other spells
        setTimeout(() => {
            const monster = document.querySelector('.monster-npc');
            if (monster && monster.style.display !== 'none') {
                console.log('💥 Caveira da Morte causou 1.000.000 de dano!');
                if (this.gameController && typeof this.gameController.onMonsterHit === 'function') {
                    // Use same system as other spells but with massive damage
                    this.gameController.onMonsterHit('deathskull');
                }
            }
        }, 750); // Hit at peak of animation
        
        // Cleanup
        setTimeout(() => {
            if (skull.parentNode) {
                skull.parentNode.removeChild(skull);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
            // Unblock movement
            this.gameController.movementBlocked = false;
            console.log('Movimento restaurado após Caveira da Morte');
        }, 1500);
    }
    
    castThunder() {
        const now = Date.now();
        const thunder = this.spells.thunder;
        
        // Check cooldown
        if (now - thunder.lastCast < thunder.cooldown) {
            console.log('Trovão está em recarga!');
            return false;
        }
        
        // Check mana
        if (this.gameController.playerStats.mana.current < thunder.manaCost) {
            console.log('Mana insuficiente para Trovão! Precisa de ' + thunder.manaCost + ' mana.');
            return false;
        }
        
        // Consume mana
        this.gameController.modifyMana(-thunder.manaCost);
        
        // Block movement during casting
        this.gameController.movementBlocked = true;
        
        // Update last cast time
        thunder.lastCast = now;
        
        // Create thunder animation
        this.createThunderAnimation();
        
        console.log('Trovão lançado!');
        
        // Start cooldown visual
        this.startCooldownVisual('thunder', 'div7');
        
        return true;
    }
    
    castWave() {
        const now = Date.now();
        const wave = this.spells.wave;
        
        // Check cooldown
        if (now - wave.lastCast < wave.cooldown) {
            console.log('Onda está em recarga!');
            return false;
        }
        
        // Check mana
        if (this.gameController.playerStats.mana.current < wave.manaCost) {
            console.log('Mana insuficiente para Onda! Precisa de ' + wave.manaCost + ' mana.');
            return false;
        }
        
        // Consume mana
        this.gameController.modifyMana(-wave.manaCost);
        
        // Block movement during casting
        this.gameController.movementBlocked = true;
        
        // Update last cast time
        wave.lastCast = now;
        
        // Create wave animation
        this.createWaveAnimation();
        
        console.log('Onda lançada!');
        
        // Start cooldown visual
        this.startCooldownVisual('wave', 'div8');
        
        return true;
    }
    
    castDeathSkull() {
        // Death skull spell with no cooldown or mana cost for testing
        console.log('💀 Caveira da Morte lançada!');
        
        // Block movement during casting
        this.gameController.movementBlocked = true;
        
        // Create death skull animation
        this.createDeathSkullAnimation();
        
        return true;
    }

    castHeal() {
        // Self-heal spell
        console.log('❤️ Magia de Cura lançada!');
        
        const now = Date.now();
        const heal = this.spells.heal;
        
        // Check cooldown
        if (heal.lastCast && now - heal.lastCast < heal.cooldown) {
            const remaining = Math.ceil((heal.cooldown - (now - heal.lastCast)) / 1000);
            console.log(`⏳ Cura em cooldown! Aguarde ${remaining} segundos.`);
            this.gameController.showMessage(`⏳ Aguarde ${remaining}s para usar Cura novamente!`);
            return false;
        }
        
        // Check if player is already at full health
        if (this.gameController.playerStats.health.current >= this.gameController.playerStats.health.max) {
            console.log('💚 Você já está com a vida cheia!');
            this.gameController.showMessage('💚 Sua vida já está completa!');
            return false;
        }
        
        // Check mana cost
        if (this.gameController.playerStats.mana.current < heal.manaCost) {
            console.log('⚡ Mana insuficiente para Cura!');
            this.gameController.showMessage('⚡ Mana insuficiente!');
            return false;
        }
        
        // Consume mana
        this.gameController.modifyMana(-heal.manaCost);
        
        // Block movement during casting
        this.gameController.movementBlocked = true;
        
        // Create heal animation
        this.createHealAnimation();
        
        // Heal the player
        const oldHealth = this.gameController.playerStats.health.current;
        
        // Use the existing modifyHealth method
        this.gameController.modifyHealth(heal.healAmount);
        
        const actualHeal = this.gameController.playerStats.health.current - oldHealth;
        console.log(`💚 Curado ${actualHeal} HP! Vida: ${this.gameController.playerStats.health.current}/${this.gameController.playerStats.health.max}`);
        
        // Show heal message
        this.gameController.showMessage(`💚 Você se curou em ${actualHeal} pontos de vida!`);
        
        // Set cooldown
        heal.lastCast = now;
        
        // Start cooldown visual using standard system
        this.startCooldownVisual('heal', 'div4');
        
        return true;
    }

    createHealAnimation() {
        // Get div1 (viewport container) position
        const div1 = document.querySelector('.div1');
        const div1Rect = div1.getBoundingClientRect();
        
        // Position: center of div1
        const centerX = div1Rect.left + div1Rect.width / 2;
        const centerY = div1Rect.top + div1Rect.height / 2;
        
        // Create heal effect
        const healEffect = document.createElement('div');
        healEffect.className = 'heal-effect';
        healEffect.style.cssText = `
            position: fixed;
            left: ${centerX}px;
            top: ${centerY}px;
            width: 100px;
            height: 100px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(46, 204, 113, 0.8) 0%, rgba(39, 174, 96, 0.6) 50%, rgba(46, 204, 113, 0.3) 100%);
            box-shadow: 0 0 50px rgba(46, 204, 113, 0.8), 0 0 100px rgba(39, 174, 96, 0.4);
            transform: translate(-50%, -50%) scale(0);
            animation: healPulse 2s ease-out forwards;
            z-index: 9999;
            pointer-events: none;
        `;
        
        // Create healing particles
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                left: ${centerX}px;
                top: ${centerY}px;
                width: 20px;
                height: 20px;
                background: radial-gradient(circle, #2ecc71, #27ae60);
                border-radius: 50%;
                transform: translate(-50%, -50%);
                animation: healParticle${i} 2s ease-out forwards;
                z-index: 9998;
                pointer-events: none;
            `;
            document.body.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 2000);
        }
        
        // Add heal animation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes healPulse {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
                50% { transform: translate(-50%, -50%) scale(1.5); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
            }
            @keyframes healParticle0 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-50%, -150%) scale(1); opacity: 0; } }
            @keyframes healParticle1 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(0%, -50%) scale(1); opacity: 0; } }
            @keyframes healParticle2 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-50%, 50%) scale(1); opacity: 0; } }
            @keyframes healParticle3 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-100%, -50%) scale(1); opacity: 0; } }
            @keyframes healParticle4 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-25%, -100%) scale(1); opacity: 0; } }
            @keyframes healParticle5 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-75%, -100%) scale(1); opacity: 0; } }
            @keyframes healParticle6 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-25%, 0%) scale(1); opacity: 0; } }
            @keyframes healParticle7 { 0% { transform: translate(-50%, -50%) scale(0); } 100% { transform: translate(-75%, 0%) scale(1); opacity: 0; } }
        `;
        document.head.appendChild(style);
        
        // Add to body
        document.body.appendChild(healEffect);
        
        // Restore movement after animation completes
        setTimeout(() => {
            if (healEffect.parentNode) {
                healEffect.parentNode.removeChild(healEffect);
            }
            if (style.parentNode) {
                style.parentNode.removeChild(style);
            }
            // Unblock movement when spell ends
            this.gameController.movementBlocked = false;
            console.log('Movimento restaurado após Cura');
        }, 2000);
    }
    
    createFireballAnimation() {
        // Get div1 (viewport container) position
        const div1 = document.querySelector('.div1');
        const div1Rect = div1.getBoundingClientRect();
        
        // Position: center X of div1, bottom Y of div1
        const centerX = div1Rect.left + div1Rect.width / 2;
        const bottomY = div1Rect.bottom;
        
        // Create fireball element
        const fireball = document.createElement('div');
        fireball.className = 'fireball fireball-animation';
        
        // Position at center X, bottom Y of div1
        fireball.style.left = centerX + 'px';
        fireball.style.top = bottomY + 'px';
        
        // Add to body (not viewport to avoid clipping)
        document.body.appendChild(fireball);
        
        // Restore movement after animation completes
        setTimeout(() => {
            if (fireball.parentNode) {
                fireball.parentNode.removeChild(fireball);
            }
            // Unblock movement when spell ends
            this.gameController.movementBlocked = false;
            console.log('Movimento restaurado após Bola de Fogo');
        }, 4200); // Match new 4s animation + buffer
        
        // Add to active effects for collision detection
        this.activeEffects.push({
            type: 'fireball',
            element: fireball,
            startTime: Date.now(),
            damage: this.spells.fireball.damage
        });
        
        // Start collision detection for fireball
        this.startFireballCollisionDetection(fireball);
    }
    
    createBlizzardAnimation() {
        // Create blizzard container
        const blizzardContainer = document.createElement('div');
        blizzardContainer.className = 'blizzard-container';
        
        // Create background effect
        const blizzardEffect = document.createElement('div');
        blizzardEffect.className = 'blizzard-effect';
        
        // Create frozen screen overlay
        const frozenOverlay = document.createElement('div');
        frozenOverlay.className = 'frozen-screen-overlay';
        
        // Add to body
        document.body.appendChild(blizzardContainer);
        document.body.appendChild(blizzardEffect);
        document.body.appendChild(frozenOverlay);
        
        // Handle screen-wide spell collision
        this.handleScreenWideSpell('blizzard');
        
        // Create multiple ice flakes
        const numFlakes = 200;
        for (let i = 0; i < numFlakes; i++) {
            setTimeout(() => {
                const iceFlake = document.createElement('div');
                iceFlake.className = 'ice-flake';
                iceFlake.textContent = '❄️';
                
                // Random horizontal position within container
                iceFlake.style.left = Math.random() * 100 + '%';
                iceFlake.style.animationDuration = (Math.random() * 2 + 1) + 's';
                iceFlake.style.animationDelay = Math.random() * 0.5 + 's';
                
                blizzardContainer.appendChild(iceFlake);
                
                // Remove individual flake after animation
                setTimeout(() => {
                    if (iceFlake.parentNode) {
                        iceFlake.parentNode.removeChild(iceFlake);
                    }
                }, 3000);
            }, i * 25); // Faster stagger for 200 flakes
        }
        
        // Remove containers and restore movement after duration
        setTimeout(() => {
            if (blizzardContainer.parentNode) {
                blizzardContainer.parentNode.removeChild(blizzardContainer);
            }
            if (blizzardEffect.parentNode) {
                blizzardEffect.parentNode.removeChild(blizzardEffect);
            }
            if (frozenOverlay.parentNode) {
                frozenOverlay.parentNode.removeChild(frozenOverlay);
            }
            // Unblock movement when spell ends
            this.gameController.movementBlocked = false;
            console.log('Movimento restaurado após Nevasca');
        }, this.spells.blizzard.duration);
        
        // Add to active effects
        this.activeEffects.push({
            type: 'blizzard',
            element: blizzardContainer,
            startTime: Date.now(),
            damage: this.spells.blizzard.damage
        });
    }
    
    createThunderAnimation() {
        // Create thunder container
        const thunderContainer = document.createElement('div');
        thunderContainer.className = 'thunder-container';
        
        // Create lightning strikes
        const numStrikes = 15;
        document.body.appendChild(thunderContainer);
        
        // Handle screen-wide spell collision
        this.handleScreenWideSpell('thunder');
        
        for (let i = 0; i < numStrikes; i++) {
            setTimeout(() => {
                const lightning = document.createElement('div');
                lightning.className = 'lightning-strike';
                lightning.innerHTML = '⚡';
                
                // Random position across the screen
                lightning.style.left = Math.random() * 80 + 10 + '%';
                lightning.style.top = Math.random() * 60 + 10 + '%';
                lightning.style.animationDelay = Math.random() * 0.3 + 's';
                
                thunderContainer.appendChild(lightning);
                
                // Remove individual strike after animation
                setTimeout(() => {
                    if (lightning.parentNode) {
                        lightning.parentNode.removeChild(lightning);
                    }
                }, 800);
            }, i * 200); // Stagger lightning strikes
        }
        
        // Create big initial screen flash effect
        const screenFlash = document.createElement('div');
        screenFlash.className = 'thunder-flash big-flash';
        document.body.appendChild(screenFlash);
        
        // Create mini thunders around the screen
        const numMiniThunders = 8;
        for (let j = 0; j < numMiniThunders; j++) {
            setTimeout(() => {
                const miniThunder = document.createElement('div');
                miniThunder.className = 'mini-thunder';
                miniThunder.innerHTML = '⚡';
                
                // Position mini thunders around screen edges
                const side = j % 4;
                switch(side) {
                    case 0: // Top
                        miniThunder.style.left = Math.random() * 100 + '%';
                        miniThunder.style.top = '5%';
                        break;
                    case 1: // Right
                        miniThunder.style.left = '95%';
                        miniThunder.style.top = Math.random() * 100 + '%';
                        break;
                    case 2: // Bottom
                        miniThunder.style.left = Math.random() * 100 + '%';
                        miniThunder.style.top = '95%';
                        break;
                    case 3: // Left
                        miniThunder.style.left = '5%';
                        miniThunder.style.top = Math.random() * 100 + '%';
                        break;
                }
                
                thunderContainer.appendChild(miniThunder);
                
                // Remove mini thunder after animation
                setTimeout(() => {
                    if (miniThunder.parentNode) {
                        miniThunder.parentNode.removeChild(miniThunder);
                    }
                }, 600);
            }, j * 150);
        }
        
        // Remove flash after brief moment
        setTimeout(() => {
            if (screenFlash.parentNode) {
                screenFlash.parentNode.removeChild(screenFlash);
            }
        }, 500);
        
        // Remove container and restore movement after duration
        setTimeout(() => {
            if (thunderContainer.parentNode) {
                thunderContainer.parentNode.removeChild(thunderContainer);
            }
            // Unblock movement when spell ends
            this.gameController.movementBlocked = false;
            console.log('Movimento restaurado após Trovão');
        }, this.spells.thunder.duration);
        
        // Add to active effects
        this.activeEffects.push({
            type: 'thunder',
            element: thunderContainer,
            startTime: Date.now(),
            damage: this.spells.thunder.damage
        });
    }
    
    // Method to add new spells in the future
    addSpell(spellName, spellData) {
        this.spells[spellName] = spellData;
    }
    
    // Check if spell is on cooldown
    isOnCooldown(spellName) {
        const spell = this.spells[spellName];
        if (!spell) return false;
        
        const now = Date.now();
        return (now - spell.lastCast) < spell.cooldown;
    }
    
    // Start cooldown visual with counter
    startCooldownVisual(spellName, divClass) {
        const spell = this.spells[spellName];
        const div = document.querySelector(`.${divClass}`);
        
        if (!spell || !div) return;
        
        // Add cooldown class
        div.classList.add('cooldown');
        
        // Create cooldown counter element
        const counter = document.createElement('div');
        counter.className = 'cooldown-counter';
        div.appendChild(counter);
        
        const updateCounter = () => {
            const now = Date.now();
            const timeLeft = spell.cooldown - (now - spell.lastCast);
            
            if (timeLeft <= 0) {
                // Cooldown finished
                div.classList.remove('cooldown');
                if (counter.parentNode) {
                    counter.parentNode.removeChild(counter);
                }
                return;
            }
            
            // Update counter display
            const secondsLeft = Math.ceil(timeLeft / 1000);
            counter.textContent = secondsLeft;
            
            // Continue updating
            setTimeout(updateCounter, 100);
        };
        
        updateCounter();
    }
    
    // Collision Detection System
    startFireballCollisionDetection(fireball) {
        const hitTargets = new Set(); // Track already hit targets to avoid multiple hits
        
        const checkCollision = () => {
            // Check if fireball still exists
            if (!fireball.parentNode) {
                return;
            }
            
            // Get fireball position
            const fireballRect = fireball.getBoundingClientRect();
            
            // Check if fireball is off-screen (went too far up)
            if (fireballRect.bottom < -100) {
                console.log('Fireball went off-screen, removing...');
                if (fireball.parentNode) {
                    fireball.parentNode.removeChild(fireball);
                }
                return; // Stop checking when off-screen
            }
            
            // Check collision with wizard (only hit once)
            const wizard = document.getElementById('wizardNpc');
            if (wizard && wizard.style.display !== 'none' && !hitTargets.has('wizard')) {
                const wizardRect = wizard.getBoundingClientRect();
                
                // Check if rectangles overlap (collision detection)
                if (this.isColliding(fireballRect, wizardRect)) {
                    console.log('Fireball hit wizard!');
                    this.onWizardHit('fireball');
                    hitTargets.add('wizard'); // Mark wizard as hit
                }
            }
            
            // Check collision with monster (only hit once)
            const monster = document.querySelector('.monster-npc');
            if (monster && monster.style.display !== 'none' && !hitTargets.has('monster')) {
                const monsterRect = monster.getBoundingClientRect();
                
                // Check if rectangles overlap (collision detection)  
                if (this.isColliding(fireballRect, monsterRect)) {
                    console.log('Fireball hit monster!');
                    // Access GameController through window reference
                    if (window.gameController && typeof window.gameController.onMonsterHit === 'function') {
                        window.gameController.onMonsterHit('fireball');
                    } else {
                        console.error('❌ Não foi possível acessar gameController.onMonsterHit');
                    }
                    hitTargets.add('monster'); // Mark monster as hit
                }
            }
            
            // Continue checking collision every frame until fireball is off-screen
            setTimeout(checkCollision, 16); // ~60fps
        };
        
        // Start collision checking after a small delay (fireball needs to travel)
        setTimeout(checkCollision, 100);
    }
    
    isColliding(rect1, rect2) {
        return !(rect1.right < rect2.left || 
                rect1.left > rect2.right || 
                rect1.bottom < rect2.top || 
                rect1.top > rect2.bottom);
    }
    
    onWizardHit(spellType) {
        console.log(`Wizard hit by ${spellType}!`);
        
        // Check if wizard is frozen (can't create barrier if frozen)
        if (this.gameController && this.gameController.isTargetFrozen('wizard')) {
            console.log('❄️ Wizard is frozen and cannot create barrier!');
            return;
        }
        
        this.createMagicalBarrier(spellType);
        
        // Apply elemental effects
        if (this.gameController) {
            const element = this.getSpellElement(spellType);
            this.gameController.checkElementalReaction('wizard', element, 0);
        }
        
        console.log('🧙‍♂️ Wizard creates protective barrier against your magic!');
    }
    
    // Get spell element type
    getSpellElement(spellType) {
        switch (spellType) {
            case 'fireball': return 'fire';
            case 'blizzard': return 'ice';
            case 'thunder': return 'lightning';
            case 'wave': return 'water';
            case 'deathskull': return 'death';
            default: return 'neutral';
        }
    }
    
    createMagicalBarrier(spellType) {
        const wizard = document.getElementById('wizardNpc');
        if (!wizard) return;
        
        // Remove any existing barrier
        const existingBarrier = wizard.querySelector('.magical-barrier');
        if (existingBarrier) {
            existingBarrier.remove();
        }
        
        // Create new barrier
        const barrier = document.createElement('div');
        barrier.className = 'magical-barrier';
        
        // Add barrier to wizard (as child element)
        wizard.appendChild(barrier);
        
        // Calculate barrier duration based on spell type
        let barrierDuration = 1500; // Default duration
        
        if (spellType && this.spells[spellType] && this.spells[spellType].duration) {
            // For spells with duration, barrier lasts for the entire spell duration + animation time
            barrierDuration = this.spells[spellType].duration + 500; // +500ms buffer for animation
        } else if (spellType === 'fireball') {
            // For fireball (projectile), barrier lasts longer since fireball travels
            barrierDuration = 2500; // 2.5 seconds to cover travel time
        }
        
        console.log(`Barrier duration for ${spellType}: ${barrierDuration}ms`);
        
        // Remove barrier after spell completes
        setTimeout(() => {
            if (barrier.parentNode) {
                barrier.parentNode.removeChild(barrier);
            }
        }, barrierDuration);
        
        // Add screen shake effect
        this.addScreenShake();
    }
    
    addScreenShake() {
        const viewport = document.getElementById('viewport');
        if (!viewport) return;
        
        // Store the current transform value
        const currentTransform = viewport.style.transform || '';
        const currentTranslateX = this.gameController.backgroundPosition;
        
        // Apply screen shake without disrupting the translateX
        let shakeFrame = 0;
        const shakePositions = [
            { x: -2, y: -1 }, { x: 2, y: 1 }, { x: -1, y: -2 }, { x: 1, y: 2 },
            { x: -2, y: 1 }, { x: 2, y: -1 }, { x: -1, y: 2 }, { x: 1, y: -2 },
            { x: -2, y: -1 }, { x: 0, y: 0 }
        ];
        
        const shakeInterval = setInterval(() => {
            if (shakeFrame >= shakePositions.length) {
                // Reset to original position
                viewport.style.transform = `translateX(-${currentTranslateX}px)`;
                clearInterval(shakeInterval);
                return;
            }
            
            const shake = shakePositions[shakeFrame];
            viewport.style.transform = `translateX(-${currentTranslateX}px) translate(${shake.x}px, ${shake.y}px)`;
            shakeFrame++;
        }, 50); // 50ms intervals for smooth shake
    }
    
    // Handle screen-wide spells (Blizzard and Thunder)
    handleScreenWideSpell(spellType) {
        console.log(`🌨️⚡ Processando magia de área: ${spellType}`);
        
        // These spells attempt to hit everything (protection is handled in individual hit methods)
        const wizard = document.getElementById('wizardNpc');
        if (wizard && wizard.style.display !== 'none') {
            console.log(`${spellType} attempting to hit wizard!`);
            this.onWizardHit(spellType);
        }
        
        // Attempt to hit monster (protection handled in GameController.onMonsterHit)
        const monster = document.querySelector('.monster-npc');
        if (monster && monster.style.display !== 'none') {
            console.log(`💥 ${spellType} attempting to hit monster!`);
            // Call GameController method through gameController reference
            if (this.gameController && typeof this.gameController.onMonsterHit === 'function') {
                this.gameController.onMonsterHit(spellType);
            } else {
                console.error('❌ Não foi possível acessar gameController.onMonsterHit');
                console.log('gameController disponível:', !!this.gameController);
            }
        }
    }
    
    // Helper method to check if element is visible in current viewport
    isElementVisibleInViewport(element) {
        // Get the element's style position (assumes position is in %)
        const elementStyle = window.getComputedStyle(element);
        const leftPercent = parseFloat(elementStyle.left) || 0;
        
        console.log(`🔍 Verificando visibilidade baseada em posição:`, {
            element: element.className || element.id,
            leftPercent: leftPercent,
            backgroundPosition: this.backgroundPosition,
            maxMovement: this.maxMovement,
            viewportWidth: this.viewportWidth
        });
        
        // Calculate element's actual position relative to the viewport
        // The viewport shows a "window" of the total background
        // backgroundPosition = 0 means we see the leftmost part
        // backgroundPosition = maxMovement means we see the rightmost part
        
        // Convert element position from % to pixels in the total background
        const elementPixelPosition = (leftPercent / 100) * this.backgroundWidth;
        
        // Calculate visible window bounds
        const visibleWindowStart = this.backgroundPosition;
        const visibleWindowEnd = this.backgroundPosition + this.viewportWidth;
        
        // Check if element is within visible window
        const elementSize = 100; // Approximate element width in pixels
        const elementStart = elementPixelPosition - elementSize / 2;
        const elementEnd = elementPixelPosition + elementSize / 2;
        
        const isVisible = !(elementEnd < visibleWindowStart || elementStart > visibleWindowEnd);
        
        console.log(`🎯 Cálculo de visibilidade:`, {
            elementPixelPosition,
            elementStart,
            elementEnd,
            visibleWindowStart,
            visibleWindowEnd,
            isVisible
        });
        
        return isVisible;
    }
}

// Utility functions
function getBackgroundPosition() {
    return window.gameController ? window.gameController.backgroundPosition : 0;
}

function setBackgroundPosition(position) {
    if (window.gameController) {
        window.gameController.backgroundPosition = Math.max(
            -window.gameController.maxMovement,
            Math.min(window.gameController.maxMovement, position)
        );
        window.gameController.updateBackgroundPosition();
    }
}