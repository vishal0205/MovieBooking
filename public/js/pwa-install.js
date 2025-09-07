// PWA Installation and Service Worker Registration
class PWAInstaller {
    constructor() {
        this.deferredPrompt = null;
        this.installButton = null;
        this.init();
    }

    init() {
        this.registerServiceWorker();
        this.setupInstallPrompt();
        this.createInstallButton();
        this.requestNotificationPermission();
    }

    // Register Service Worker
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered successfully:', registration);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    console.log('New service worker available');
                    this.showUpdateAvailable();
                });
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    // Setup install prompt
    setupInstallPrompt() {
        window.addEventListener('beforeinstallprompt', (e) => {
            // Prevent Chrome 67 and earlier from automatically showing the prompt
            e.preventDefault();
            // Stash the event so it can be triggered later
            this.deferredPrompt = e;
            // Show install button
            this.showInstallButton();
        });

        window.addEventListener('appinstalled', () => {
            console.log('PWA was installed');
            this.hideInstallButton();
            this.showInstallSuccess();
        });
    }

    // Create install button
    createInstallButton() {
        const installBtn = document.createElement('button');
        installBtn.id = 'pwa-install-btn';
        installBtn.innerHTML = '📱 Install App';
        installBtn.className = 'pwa-install-btn hidden';
        installBtn.addEventListener('click', () => this.installApp());
        
        // Add to page
        document.body.appendChild(installBtn);
        this.installButton = installBtn;
    }

    // Show install button
    showInstallButton() {
        if (this.installButton) {
            this.installButton.classList.remove('hidden');
            
            // Show install banner after 3 seconds
            setTimeout(() => {
                this.showInstallBanner();
            }, 3000);
        }
    }

    // Hide install button
    hideInstallButton() {
        if (this.installButton) {
            this.installButton.classList.add('hidden');
        }
        this.hideInstallBanner();
    }

    // Install app
    async installApp() {
        if (this.deferredPrompt) {
            // Show the prompt
            this.deferredPrompt.prompt();
            
            // Wait for the user to respond to the prompt
            const { outcome } = await this.deferredPrompt.userChoice;
            console.log(`User response to the install prompt: ${outcome}`);
            
            // Clear the prompt
            this.deferredPrompt = null;
            this.hideInstallButton();
        }
    }

    // Show install banner
    showInstallBanner() {
        const banner = document.createElement('div');
        banner.id = 'install-banner';
        banner.className = 'install-banner';
        banner.innerHTML = `
            <div class="banner-content">
                <div class="banner-text">
                    <strong>Install Movie Booking App</strong>
                    <p>Get quick access and offline features!</p>
                </div>
                <div class="banner-actions">
                    <button onclick="pwaInstaller.installApp()" class="banner-install-btn">Install</button>
                    <button onclick="pwaInstaller.hideInstallBanner()" class="banner-close-btn">×</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(banner);
        
        // Auto hide after 10 seconds
        setTimeout(() => {
            this.hideInstallBanner();
        }, 10000);
    }

    // Hide install banner
    hideInstallBanner() {
        const banner = document.getElementById('install-banner');
        if (banner) {
            banner.remove();
        }
    }

    // Show update available notification
    showUpdateAvailable() {
        const updateBanner = document.createElement('div');
        updateBanner.className = 'update-banner';
        updateBanner.innerHTML = `
            <div class="banner-content">
                <div class="banner-text">
                    <strong>App Update Available</strong>
                    <p>Refresh to get the latest features!</p>
                </div>
                <div class="banner-actions">
                    <button onclick="window.location.reload()" class="banner-install-btn">Refresh</button>
                    <button onclick="this.parentElement.parentElement.parentElement.remove()" class="banner-close-btn">×</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(updateBanner);
    }

    // Show install success
    showInstallSuccess() {
        const successBanner = document.createElement('div');
        successBanner.className = 'success-banner';
        successBanner.innerHTML = `
            <div class="banner-content">
                <div class="banner-text">
                    <strong>🎉 App Installed Successfully!</strong>
                    <p>You can now access the app from your home screen.</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(successBanner);
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            successBanner.remove();
        }, 5000);
    }

    // Request notification permission
    async requestNotificationPermission() {
        if ('Notification' in window && 'serviceWorker' in navigator) {
            const permission = await Notification.requestPermission();
            console.log('Notification permission:', permission);
            
            if (permission === 'granted') {
                this.setupPushNotifications();
            }
        }
    }

    // Setup push notifications (basic version)
    async setupPushNotifications() {
        try {
            const registration = await navigator.serviceWorker.ready;
            
            // You would typically get this from your backend
            const publicVapidKey = 'YOUR_VAPID_PUBLIC_KEY_HERE'; // We'll skip this for now
            
            console.log('Push notifications setup completed');
        } catch (error) {
            console.error('Push notification setup failed:', error);
        }
    }

    // Send local notification (for demo)
    sendLocalNotification(title, body, options = {}) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(title, {
                body,
                icon: '/icons/icon-192x192.png',
                badge: '/icons/badge-72x72.png',
                ...options
            });
            
            // Auto close after 5 seconds
            setTimeout(() => {
                notification.close();
            }, 5000);
            
            return notification;
        }
    }
}

// Initialize PWA installer
const pwaInstaller = new PWAInstaller();

// Export for global access
window.pwaInstaller = pwaInstaller;
