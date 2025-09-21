Hooks.once('init', () => {
    console.log('Countdown Transitions | Initializing');
    
    // Register module settings
    game.settings.register('countdown-transitions', 'useSceneName', {
        name: 'Use Scene Name',
        hint: 'Use the scene name for transitions instead of default title',
        scope: 'world',
        config: true,
        type: Boolean,
        default: true
    });
    
    game.settings.register('countdown-transitions', 'defaultTitle', {
        name: 'Default Title',
        hint: 'Default title to display if not using scene names',
        scope: 'world',
        config: true,
        type: String,
        default: 'DELTA GREEN'
    });
    
    game.settings.register('countdown-transitions', 'animationDuration', {
        name: 'Animation Duration (ms)',
        hint: 'How long the transition animation should take',
        scope: 'world',
        config: true,
        type: Number,
        default: 3000
    });
    
    game.settings.register('countdown-transitions', 'fontSize', {
        name: 'Font Size Scale',
        hint: 'Adjust the relative size of the text (1 = default, 2 = double)',
        scope: 'world',
        config: true,
        type: Number,
        default: 1,
        range: {
            min: 0.5,
            max: 3,
            step: 0.1
        }
    });
});

Hooks.on('canvasReady', () => {
    console.log('Countdown Transitions | Canvas ready');
});

Hooks.on('preUpdateScene', (scene, updates) => {
    // Trigger when scene is about to become active
    if (updates.active === true && game.user.isGM) {
        const useSceneName = game.settings.get('countdown-transitions', 'useSceneName');
        const defaultTitle = game.settings.get('countdown-transitions', 'defaultTitle');
        const title = useSceneName ? scene.name : defaultTitle;
        
        CountdownTransition.play(title);
    }
});

class CountdownTransition {
    static play(text) {
        // Remove any existing transition
        const existing = document.getElementById('countdown-transition-container');
        if (existing) existing.remove();
        
        // Create the transition elements
        const container = document.createElement('div');
        container.id = 'countdown-transition-container';
        
        const textElement = document.createElement('div');
        textElement.id = 'countdown-transition-text';
        textElement.textContent = text.toUpperCase();
        
        container.appendChild(textElement);
        document.body.appendChild(container);
        
        // Apply styles
        this.applyStyles(container, textElement);
        
        // Trigger animation
        requestAnimationFrame(() => {
            textElement.classList.add('animate');
            
            // Remove after animation completes
            const duration = game.settings.get('countdown-transitions', 'animationDuration');
            setTimeout(() => {
                container.remove();
            }, duration + 500);
        });
    }
    
    static applyStyles(container, textElement) {
        const duration = game.settings.get('countdown-transitions', 'animationDuration');
        const fontScale = game.settings.get('countdown-transitions', 'fontSize');
        
        // Container styles
        container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: 999999;
            pointer-events: none;
            overflow: hidden;
            background: transparent;
        `;
        
        // Calculate responsive font size
        const baseFontSize = Math.min(window.innerWidth, window.innerHeight) * 0.15 * fontScale;
        
        // Text element styles
        textElement.style.cssText = `
            position: absolute;
            top: 50%;
            right: -200%;
            transform: translateY(-50%);
            font-family: 'Arial Black', 'Helvetica Neue', Arial, sans-serif;
            font-size: ${baseFontSize}px;
            font-weight: 900;
            letter-spacing: -0.05em;
            white-space: nowrap;
            color: transparent;
            background: linear-gradient(to right, 
                rgba(0,0,0,0) 0%,
                rgba(0,0,0,0.95) 5%,
                rgba(0,0,0,1) 10%,
                rgba(0,0,0,1) 90%,
                rgba(0,0,0,0.95) 95%,
                rgba(0,0,0,0) 100%
            );
            -webkit-background-clip: text;
            background-clip: text;
            text-shadow: 0 0 100px rgba(0,0,0,0.8);
            padding: 0 ${baseFontSize * 2}px;
            transition: none;
            opacity: 0;
        `;
        
        // Create and inject animation styles
        const styleSheet = document.createElement('style');
        styleSheet.textContent = `
            #countdown-transition-text {
                animation: none !important;
            }
            
            #countdown-transition-text.animate {
                animation: slideAndReveal ${duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards !important;
            }
            
            @keyframes slideAndReveal {
                0% {
                    right: -200%;
                    opacity: 0;
                    filter: blur(20px);
                }
                
                10% {
                    opacity: 1;
                    filter: blur(10px);
                }
                
                30% {
                    right: 50%;
                    transform: translateY(-50%) translateX(50%) scale(1.2);
                    filter: blur(5px);
                }
                
                50% {
                    right: 50%;
                    transform: translateY(-50%) translateX(50%) scale(1.5);
                    filter: blur(0px);
                }
                
                70% {
                    right: 50%;
                    transform: translateY(-50%) translateX(50%) scale(1.5);
                    filter: blur(0px);
                }
                
                90% {
                    right: 50%;
                    transform: translateY(-50%) translateX(50%) scale(8);
                    opacity: 1;
                    filter: blur(10px);
                }
                
                100% {
                    right: 50%;
                    transform: translateY(-50%) translateX(50%) scale(15);
                    opacity: 0;
                    filter: blur(30px);
                }
            }
            
            /* Additional overlay effect */
            #countdown-transition-container::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(ellipse at center, 
                    transparent 0%,
                    rgba(0,0,0,0.3) 50%,
                    rgba(0,0,0,0.7) 100%);
                pointer-events: none;
                opacity: 0;
                animation: fadeOverlay ${duration}ms ease-out forwards;
            }
            
            @keyframes fadeOverlay {
                0%, 30% {
                    opacity: 0;
                }
                50% {
                    opacity: 1;
                }
                90%, 100% {
                    opacity: 0;
                }
            }
        `;
        
        // Remove old stylesheet if exists
        const oldStyle = document.getElementById('countdown-transition-styles');
        if (oldStyle) oldStyle.remove();
        
        styleSheet.id = 'countdown-transition-styles';
        document.head.appendChild(styleSheet);
    }
}

// Manual trigger for testing (GM only)
Hooks.on('renderSceneControls', (app, html) => {
    if (!game.user.isGM) return;
    
    const button = $(`
        <li class="scene-control" title="Test Countdown Transition">
            <i class="fas fa-film"></i>
        </li>
    `);
    
    button.click(() => {
        const useSceneName = game.settings.get('countdown-transitions', 'useSceneName');
        const defaultTitle = game.settings.get('countdown-transitions', 'defaultTitle');
        const currentScene = game.scenes.active;
        const title = useSceneName && currentScene ? currentScene.name : defaultTitle;
        
        CountdownTransition.play(title);
    });
    
    html.find('.main-controls').append(button);
});

console.log('Countdown Transitions | Module loaded successfully');