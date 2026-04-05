document.addEventListener('DOMContentLoaded', () => {

    // --- Mock Database (Multi-Student System) ---
    const USERS_V2 = [
        {
            id: 'ANON-B7X9',
            score: 8450,
            level: 'Level 14 Guardian',
            rank: 'Elite Guardian',
            progress: 84,
            pointsText: '8,450',
            theme: { color: '#b794f4', bg: 'rgba(128, 90, 213, 0.1)', glow: 'rgba(128, 90, 213, 0.3)' },
            rewardText: 'Alert Confirmed! Your prompt reporting was validated by the community.'
        },
        {
            id: 'ANON-K2R1',
            score: 1200,
            level: 'Level 3 Resident',
            rank: 'New Resident',
            progress: 20,
            pointsText: '1,200',
            theme: { color: '#63b3ed', bg: 'rgba(66, 153, 225, 0.1)', glow: 'rgba(66, 153, 225, 0.3)' },
            rewardText: 'Incident Verified! Your vigilance helps keep the campus safe for everyone.'
        },
        {
            id: 'ANON-Z9P1',
            score: 25900,
            level: 'Level 42 Hero',
            rank: 'Campus Hero',
            progress: 95,
            pointsText: '25,900',
            theme: { color: '#48bb78', bg: 'rgba(72, 187, 120, 0.1)', glow: 'rgba(72, 187, 120, 0.3)' },
            rewardText: 'Legendary Action! Your reporting carries high community trust/weight.'
        }
    ];

    const initDB = () => {
        if (!localStorage.getItem('safecamp_users')) {
            localStorage.setItem('safecamp_users', JSON.stringify(USERS_V2));
            localStorage.setItem('safecamp_active_index', '0');
        }
        if (!localStorage.getItem('safecamp_alerts')) {
            localStorage.setItem('safecamp_alerts', JSON.stringify([]));
        }
        if (!localStorage.getItem('safecamp_alert_status')) {
            localStorage.setItem('safecamp_alert_status', 'none');
        }
    };
    initDB();

    const getActiveUser = () => {
        const users = JSON.parse(localStorage.getItem('safecamp_users')) || USERS_V2;
        const index = parseInt(localStorage.getItem('safecamp_active_index') || '0');
        return users[index] || users[0];
    };

    const setAlertStatus = (status) => {
        localStorage.setItem('safecamp_alert_status', status);
        syncUserUI();
    };

    const getAlertStatus = () => localStorage.getItem('safecamp_alert_status') || 'none';

    // Synchronize All UI elements with active user
    const syncUserUI = () => {
        const user = getActiveUser();
        const activeIndex = localStorage.getItem('safecamp_active_index') || '0';
        const status = getAlertStatus();

        // Update Theme Colors (CSS Variables)
        document.documentElement.style.setProperty('--user-color', user.theme.color);
        document.documentElement.style.setProperty('--user-bg', user.theme.bg);
        document.documentElement.style.setProperty('--user-glow', user.theme.glow);

        // Sidebar Update
        const sidebarId = document.getElementById('sidebar-id');
        if (sidebarId) { 
            sidebarId.innerText = user.id; 
            sidebarId.style.color = user.theme.color; 
        }
        
        // Profile Page Update
        const profileId = document.querySelector('.anon-id');
        if (profileId) profileId.innerText = `ID: ${user.id}`;
        
        const rankBadge = document.getElementById('user-rank-badge');
        if (rankBadge) { 
            rankBadge.innerText = user.level; 
            rankBadge.style.background = user.theme.color; 
        }

        const scoreVal = document.querySelector('.score-val');
        if (scoreVal) {
            scoreVal.innerText = user.pointsText;
            scoreVal.style.color = user.theme.color;
        }

        const progressFill = document.getElementById('user-progress-fill');
        if (progressFill) {
            progressFill.style.width = user.progress + '%';
            progressFill.style.background = `linear-gradient(90deg, #4299e1, ${user.theme.color})`;
        }

        // Toggle Active Card in Switcher
        document.querySelectorAll('.id-card').forEach((card, idx) => {
            if (idx.toString() === activeIndex) card.classList.add('active');
            else card.classList.remove('active');
        });

        // Reward Page Dynamic Content
        const rewardTitle = document.getElementById('reward-title');
        const rewardDesc = document.getElementById('reward-desc');
        if (rewardTitle) rewardTitle.innerHTML = `<span style="color:${user.theme.color}">Identity Synced!</span> ${user.rank} Mission Active.`;
        if (rewardDesc) rewardDesc.innerText = user.rewardText;
    };

    // 1. Navigation Logic
    const navigateTo = (targetId) => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

        const activeBtns = document.querySelectorAll(`.nav-btn[data-target="${targetId}"]`);
        activeBtns.forEach(btn => btn.classList.add('active'));
        
        const targetPage = document.getElementById(targetId);
        if (targetPage) targetPage.classList.add('active');
        
        if (targetId === 'page-rewards') triggerRewardAnimation();
        if (targetId === 'page-map') renderMapAlerts();
        if (targetId === 'page-analytics') syncDashboard();
        if (targetId === 'page-community') syncCommunityFeed();
    };

    const syncCommunityFeed = () => {
        const feed = document.getElementById('community-feed');
        if (!feed) return;
        
        const alerts = JSON.parse(localStorage.getItem('safecamp_alerts')) || [];
        if (alerts.length === 0) return;

        // User generated alert
        alerts.reverse().forEach((alert, i) => {
            const card = document.createElement('div');
            card.className = 'feed-card animate-fade-up';
            card.style.animationDelay = `${i * 0.1}s`;
            card.innerHTML = `
                <div class="feed-header">
                    <span class="badg-type">${alert.type.toUpperCase()} ALERT</span>
                    <span class="text-dim">Just now</span>
                </div>
                <p>New incident reported at <strong>${alert.location}</strong>. Awaiting peer confirmation.</p>
                <div class="vote-actions">
                    <button class="btn btn-outline btn-sm vote-btn" onclick="window.handleConfirmAction(${alerts.length - 1 - i}, this)">
                        Confirm Evidence
                    </button>
                    <button class="btn btn-outline btn-sm vote-btn" onclick="window.handleFlagAction(${alerts.length - 1 - i}, this)">Flag False</button>
                </div>
            `;
            feed.prepend(card);
        });

        // Simple Node Pulsing
        document.querySelectorAll('.node').forEach((node, i) => {
            if(!node.classList.contains('center-node')) {
                node.style.animationDelay = `${i * 0.5}s`;
            }
        });
    };

    window.handleFlagAction = (index, btn) => {
        const card = btn.closest('.feed-card');
        if (card) card.classList.add('eliminating');

        setTimeout(() => {
            const alerts = JSON.parse(localStorage.getItem('safecamp_alerts')) || [];
            alerts.splice(index, 1);
            localStorage.setItem('safecamp_alerts', JSON.stringify(alerts));
            syncCommunityFeed();
            renderMapAlerts();
            if (document.getElementById('page-analytics').classList.contains('active')) syncDashboard();
        }, 600);
    };

    window.handleConfirmAction = (index, btn) => {
        btn.innerHTML = '<i class="ph-fill ph-check-circle"></i> Evidence Confirmed';
        btn.classList.add('voted-up');
        
        setTimeout(() => {
            // After confirmation, navigate to REWARDS
            navigateTo('page-rewards');
        }, 800);
    };



    const syncDashboard = () => {
        const alerts = JSON.parse(localStorage.getItem('safecamp_alerts')) || [];
        const kpiScore = document.getElementById('kpi-score');
        const gauge = document.getElementById('safety-gauge');
        const gaugeVal = gauge?.querySelector('.gauge-val');
        
        // Calculate dynamic safety score
        let score = 94 - (alerts.length * 4);
        if (score < 10) score = 10;
        
        if (kpiScore) kpiScore.innerText = `${score}%`;
        if (gaugeVal) gaugeVal.innerText = score;
        if (gauge) {
            gauge.style.background = `conic-gradient(${score < 70 ? '#dd6b20' : '#48bb78'} 0% ${score}%, rgba(0,0,0,0.2) ${score}% 100%)`;
        }

        // Update Risk Table Status
        const tableBody = document.getElementById('risk-table-body');
        if (tableBody) {
            const locations = ['Tech Library', 'Main Stadium', 'Tech Hall', 'South Cafe', 'Bio-Foundry X'];
            tableBody.innerHTML = locations.map(loc => {
                const count = alerts.filter(a => a.location === loc).length;
                const status = count > 0 ? (count > 1 ? 'CRITICAL' : 'WARNING') : 'SAFE';
                const badgeClass = count > 0 ? (count > 1 ? 'badge-danger' : 'badge-warning') : 'badge-safe';
                return `
                    <tr>
                        <td>${loc}</td>
                        <td>${10 + count}</td>
                        <td>${98 - (count * 10)}%</td>
                        <td><span class="badge ${badgeClass}">${status}</span></td>
                    </tr>
                `;
            }).join('');
        }
    };


    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-target')));
    });

    // 2. Identity Switcher Logic
    const initSwitcher = () => {
        document.querySelectorAll('.id-card').forEach(card => {
            card.addEventListener('click', () => {
                const index = card.getAttribute('data-index');
                localStorage.setItem('safecamp_active_index', index);
                syncUserUI();
                
                // Visual Pulse
                card.classList.add('switching');
                setTimeout(() => card.classList.remove('switching'), 400);
            });
        });
    };

    // 3. Map Rendering (High fidelity preservation)
    const renderMapAlerts = () => {
        const mapArea = document.getElementById('live-map-area');
        if (!mapArea) return;
        
        // Clear pins AND dynamic heat blobs
        mapArea.querySelectorAll('.map-pin.dynamic, .heat-blob.dynamic').forEach(p => p.remove());

        const alerts = JSON.parse(localStorage.getItem('safecamp_alerts')) || [];
        alerts.forEach(alert => {
            // Render Pin
            const pin = document.createElement('div');
            pin.className = 'map-pin danger-pin dynamic animate-fade-up';
            pin.style.top = alert.y; pin.style.left = alert.x;
            pin.innerHTML = `
                <div class="pin-icon"><i class="ph-fill ph-${getIconForType(alert.type)}"></i></div>
                <div class="pin-tooltip"><strong>${alert.location}</strong>: ${alert.type.toUpperCase()}</div>
            `;
            mapArea.appendChild(pin);

            // Render Dynamic Heat Blob
            const blob = document.createElement('div');
            const intensity = (alert.type === 'fire' || alert.type === 'harassment') ? 'severe' : 'moderate';
            blob.className = `heat-blob ${intensity} dynamic`;
            blob.style.top = alert.y; blob.style.left = alert.x;
            mapArea.appendChild(blob);
        });

        updateBuildingHighlights(alerts);
    };

    const updateBuildingHighlights = (alerts) => {
        // Reset all buildings to neutral first
        document.querySelectorAll('.building').forEach(b => {
            b.classList.remove('danger-zone', 'safe-zone');
            b.classList.add('neutral-zone');
        });

        // Highlight buildings tied to alerts
        alerts.forEach(alert => {
            const buildingId = `b-${alert.location.replace(/\s+/g, '-')}`;
            const buildingEl = document.getElementById(buildingId);
            if (buildingEl) {
                buildingEl.classList.remove('neutral-zone');
                buildingEl.classList.add('danger-zone');
            }
        });
    };


    const getIconForType = (type) => ({ theft: 'hand-swipe-right', harassment: 'hand-palm', fire: 'fire', medical: 'first-aid' }[type] || 'warning');

    // 4. Alert Generation
    const incidentBtns = document.querySelectorAll('.incident-btn');
    const locationSelect = document.getElementById('alert-location');
    const sendAlertBtn = document.getElementById('send-alert-btn');
    let selectedIncident = null;

    incidentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            incidentBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedIncident = btn.getAttribute('data-type');
        });
    });

    sendAlertBtn?.addEventListener('click', () => {
        if (!selectedIncident || !locationSelect || !locationSelect.value) return;
        const selectedOption = locationSelect.options[locationSelect.selectedIndex];
        
        const user = getActiveUser();
        const alert = {
            type: selectedIncident,
            location: locationSelect.value,
            x: selectedOption.getAttribute('data-x'),
            y: selectedOption.getAttribute('data-y'),
            reporter: user.id
        };

        const alerts = JSON.parse(localStorage.getItem('safecamp_alerts')) || [];
        alerts.push(alert);
        localStorage.setItem('safecamp_alerts', JSON.stringify(alerts));
        
        sendAlertBtn.innerHTML = '<i class="ph-bold ph-check"></i> Alert Broadcasted';
        setTimeout(() => {
            sendAlertBtn.innerHTML = '<i class="ph-bold ph-paper-plane-tilt"></i> Broadcast Alert';
            // NEW FLOW: Redirect to COMMUNITY instead of rewards
            navigateTo('page-community');
        }, 800);
    });

    // 5. Rewards Animation
    const triggerRewardAnimation = () => {
        const pointsEl = document.getElementById('reward-points-val');
        if(!pointsEl) return;
        pointsEl.innerText = '0';
        let current = 0; const target = 500; const step = 10;
        const interval = setInterval(() => {
            current += step;
            if(current >= target) { pointsEl.innerText = '500'; clearInterval(interval); }
            else { pointsEl.innerText = current; }
        }, 20);
        createConfetti();
    };

    const createConfetti = () => {
        const container = document.getElementById('confetti');
        if(!container) return;
        container.innerHTML = '';
        const colors = ['#805ad5', '#4299e1', '#38a169', '#f6e05e', '#fff'];
        for(let i=0; i<50; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.left = Math.random() * 100 + '%';
            piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            piece.style.animationDuration = (Math.random() * 2 + 1) + 's';
            container.appendChild(piece);
        }
    };

    // 6. Visual Utilities
    const generateQR = (containerId, numDots) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        for (let i = 0; i < numDots; i++) {
            const dot = document.createElement('div');
            dot.className = 'qr-dot';
            if (Math.random() > 0.6) dot.classList.add('off');
            container.appendChild(dot);
        }
    };

    // Initialize
    generateQR('qr-profile', 144);
    setInterval(() => generateQR('qr-profile', 144), 3000);
    initSwitcher();
    syncUserUI();
    renderMapAlerts();
});
