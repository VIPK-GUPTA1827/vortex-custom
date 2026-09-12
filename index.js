/* ----------------------------------------------------------------
   VORTEX DIGITAL - INTERACTIVE ENGINE LOGIC
-----------------------------------------------------------------*/

document.addEventListener('DOMContentLoaded', () => {

    // --------------------------------------------------
    // 1. STARFIELD PARTICLES BACKGROUND CANVAS
    // --------------------------------------------------
    const canvas = document.getElementById('starfield');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let stars = [];
        const numStars = 120;

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 1.5,
                alpha: Math.random(),
                speed: 0.15 + Math.random() * 0.3
            });
        }

        function animateStarfield() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 240, 255, ${s.alpha})`;
                ctx.fill();

                s.y -= s.speed;
                if (s.y < 0) {
                    s.y = canvas.height;
                    s.x = Math.random() * canvas.width;
                }
            }
            requestAnimationFrame(animateStarfield);
        }
        animateStarfield();
    }


    // --------------------------------------------------
    // 2. MOBILE MENU DRAWER LOGIC
    // --------------------------------------------------
    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const mobileNav = document.getElementById('mobile-nav');

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.add('active');
        });
    }

    if (menuClose && mobileNav) {
        menuClose.addEventListener('click', () => {
            mobileNav.classList.remove('active');
        });
    }

    const mobileLinks = document.querySelectorAll('.mobile-nav-item');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileNav) mobileNav.classList.remove('active');
        });
    });


    // --------------------------------------------------
    // 3. PORTFOLIO FILTER ALGORITHM
    // --------------------------------------------------
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(12px)';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                        card.style.transition = 'all 0.4s ease';
                    }, 40);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });


    // --------------------------------------------------
    // 4. CURRENCY SWITCHER LOGIC ($ USD / ₹ INR)
    // --------------------------------------------------
    let currentCurrency = 'USD';
    const currButtons = document.querySelectorAll('.curr-btn');

    currButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCurrency = btn.getAttribute('data-curr');
            updatePriceLabels();
            calculateEstimate();
        });
    });

    function updatePriceLabels() {
        const isINR = currentCurrency === 'INR';
        const symbol = isINR ? '₹' : '$';

        // Update radios display labels
        document.querySelectorAll('input[name="project-type"]').forEach(radio => {
            const price = isINR ? radio.getAttribute('data-price-inr') : radio.getAttribute('data-price-usd');
            const labelSpan = radio.closest('.calc-radio-card').querySelector('.display-curr-price');
            if (labelSpan && price !== null) {
                labelSpan.innerText = `Base: ${symbol}${parseInt(price).toLocaleString()}`;
            }
        });

        // Update checkboxes display labels
        document.querySelectorAll('input[name="addons"]').forEach(chk => {
            const price = isINR ? chk.getAttribute('data-price-inr') : chk.getAttribute('data-price-usd');
            const labelSpan = chk.closest('.calc-checkbox-card').querySelector('.display-curr-price');
            if (labelSpan && price !== null) {
                labelSpan.innerText = `+${symbol}${parseInt(price).toLocaleString()}`;
            }
        });
    }


    // --------------------------------------------------
    // 5. INTERACTIVE COST ESTIMATOR ENGINE
    // --------------------------------------------------
    const radioInputs = document.querySelectorAll('input[name="project-type"]');
    const checkboxInputs = document.querySelectorAll('input[name="addons"]');
    const pageSlider = document.getElementById('page-slider');
    const pageCountValTag = document.getElementById('page-count-val');
    const expressToggle = document.getElementById('express-delivery');

    const baseDisplay = document.getElementById('display-base-price');
    const pagesDisplay = document.getElementById('display-pages-price');
    const addonsDisplay = document.getElementById('display-addons-price');
    const expressDisplay = document.getElementById('display-express-price');
    const rowExpress = document.getElementById('row-express');
    const totalDisplay = document.getElementById('display-total-price');

    function calculateEstimate() {
        const isINR = currentCurrency === 'INR';
        const symbol = isINR ? '₹' : '$';

        // 1. Base Project Type
        const selectedTypeRadio = document.querySelector('input[name="project-type"]:checked') || radioInputs[0];
        const basePrice = parseInt(isINR ? selectedTypeRadio.getAttribute('data-price-inr') : selectedTypeRadio.getAttribute('data-price-usd')) || 99;
        const selectedType = selectedTypeRadio.value;

        // 2. Page Count Range Surcharge
        const pagesCount = parseInt(pageSlider ? pageSlider.value : 1);
        if (pageCountValTag) pageCountValTag.innerText = pagesCount;
        const perExtraPagePrice = isINR ? 1500 : 30;
        const pagesPrice = (pagesCount - 1) * perExtraPagePrice;

        // 3. Add-on Checkboxes Surcharge
        let addonsPrice = 0;
        const checkedAddons = document.querySelectorAll('input[name="addons"]:checked');
        checkedAddons.forEach(chk => {
            const price = parseInt(isINR ? chk.getAttribute('data-price-inr') : chk.getAttribute('data-price-usd')) || 0;
            addonsPrice += price;
        });

        // 4. Express Priority Surcharge (25%)
        let expressPrice = 0;
        const isExpress = expressToggle && expressToggle.checked;
        if (isExpress) {
            expressPrice = Math.round((basePrice + pagesPrice + addonsPrice) * 0.25);
            if (rowExpress) rowExpress.classList.remove('hidden-field');
        } else {
            if (rowExpress) rowExpress.classList.add('hidden-field');
        }

        const totalPrice = basePrice + pagesPrice + addonsPrice + expressPrice;

        // Update DOM Displays
        if (baseDisplay) baseDisplay.innerText = `${symbol}${basePrice.toLocaleString()}`;
        if (pagesDisplay) pagesDisplay.innerText = `${symbol}${pagesPrice.toLocaleString()}`;
        if (addonsDisplay) addonsDisplay.innerText = `${symbol}${addonsPrice.toLocaleString()}`;
        if (expressDisplay) expressDisplay.innerText = `${symbol}${expressPrice.toLocaleString()}`;
        if (totalDisplay) totalDisplay.innerText = `${symbol}${totalPrice.toLocaleString()}`;

        return {
            total: totalPrice,
            currency: symbol,
            type: selectedType,
            pages: pagesCount,
            addons: Array.from(checkedAddons).map(chk => chk.nextElementSibling.innerText).join(', ')
        };
    }

    // Radio Card listeners
    radioInputs.forEach(radio => {
        radio.addEventListener('change', () => {
            radioInputs.forEach(r => r.closest('.calc-radio-card').classList.remove('selected'));
            if (radio.checked) radio.closest('.calc-radio-card').classList.add('selected');
            calculateEstimate();
        });
    });

    // Checkbox Card listeners
    checkboxInputs.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                checkbox.closest('.calc-checkbox-card').classList.add('selected');
            } else {
                checkbox.closest('.calc-checkbox-card').classList.remove('selected');
            }
            calculateEstimate();
        });
    });

    // Slider & Toggle listeners
    if (pageSlider) pageSlider.addEventListener('input', calculateEstimate);
    if (expressToggle) expressToggle.addEventListener('change', calculateEstimate);

    // Initial calculation
    updatePriceLabels();
    calculateEstimate();


    // --------------------------------------------------
    // 6. APPLY ESTIMATE TO CONTACT FORM
    // --------------------------------------------------
    const applyEstimateBtn = document.getElementById('apply-estimate-btn');
    const leadServiceSelect = document.getElementById('lead-service');
    const estimateFieldContainer = document.getElementById('estimate-input-field');
    const estimateInput = document.getElementById('lead-estimate');

    if (applyEstimateBtn) {
        applyEstimateBtn.addEventListener('click', (e) => {
            e.preventDefault();

            const estData = calculateEstimate();

            if (leadServiceSelect) {
                leadServiceSelect.value = estData.type;
            }

            if (estimateFieldContainer && estimateInput) {
                estimateFieldContainer.classList.remove('hidden-field');
                
                let summaryText = `${estData.currency}${estData.total.toLocaleString()} (Type: ${estData.type.toUpperCase()}, Pages: ${estData.pages}`;
                if (estData.addons) {
                    summaryText += `, Add-ons: ${estData.addons}`;
                }
                summaryText += ')';

                estimateInput.value = summaryText;
            }

            const contactSection = document.getElementById('contact');
            if (contactSection) {
                contactSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }


    // --------------------------------------------------
    // 7. INQUIRY FORM SUBMISSION & RECEIPT MODAL
    // --------------------------------------------------
    const leadForm = document.getElementById('lead-form');
    const successModal = document.getElementById('success-modal');
    const successCloseBtn = document.getElementById('success-close-btn');

    if (leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('lead-name').value;
            const service = leadServiceSelect ? leadServiceSelect.value : 'landing';
            const estimateVal = estimateInput ? estimateInput.value : '';

            const refNum = 'VTX-' + Math.floor(10000 + Math.random() * 90000);

            document.getElementById('receipt-ref').innerText = refNum;
            document.getElementById('receipt-name').innerText = name;

            const serviceNames = {
                landing: 'Landing Page Build',
                booking: 'Booking Web Application',
                ecommerce: 'E-Commerce Storefront',
                custom: 'Custom Web Platform'
            };
            document.getElementById('receipt-service-type').innerText = serviceNames[service] || 'Web Design';

            const receiptPriceRow = document.getElementById('receipt-price-row');
            if (estimateVal && receiptPriceRow) {
                document.getElementById('receipt-cost').innerText = estimateVal;
                receiptPriceRow.classList.remove('hidden-field');
            } else {
                if (receiptPriceRow) receiptPriceRow.classList.add('hidden-field');
            }

            if (successModal) {
                successModal.classList.add('active');
            }
        });
    }

    if (successCloseBtn) {
        successCloseBtn.addEventListener('click', () => {
            if (successModal) {
                successModal.classList.remove('active');
            }

            if (leadForm) leadForm.reset();
            if (estimateFieldContainer) estimateFieldContainer.classList.add('hidden-field');
            if (estimateInput) estimateInput.value = '';

            // Reset calculator
            if (radioInputs[0]) radioInputs[0].checked = true;
            if (pageSlider) pageSlider.value = 1;
            if (expressToggle) expressToggle.checked = false;
            checkboxInputs.forEach(chk => chk.checked = false);

            radioInputs.forEach(r => {
                const parent = r.closest('.calc-radio-card');
                if (r.checked) parent.classList.add('selected');
                else parent.classList.remove('selected');
            });
            checkboxInputs.forEach(chk => chk.closest('.calc-checkbox-card').classList.remove('selected'));

            calculateEstimate();
        });
    }


    // --------------------------------------------------
    // 8. INTERSECTION OBSERVER FOR MULTI-DIRECTIONAL ANIMATIONS
    // --------------------------------------------------
    const revealElements = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-pop, .reveal-rotate');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            } else {
                entry.target.classList.remove('active');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -20px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));




    // --------------------------------------------------
    // 9. THREE.JS 3D WEBGL INTERACTIVE ENGINE (3D Web Experience Skill)
    // --------------------------------------------------
    const threeCanvas = document.getElementById('three-canvas');
    if (threeCanvas && typeof THREE !== 'undefined') {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 24;

        const renderer = new THREE.WebGLRenderer({ canvas: threeCanvas, alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // --------------------------------------------------
        // 1. 3D CYBER HOLOGRAPHIC GLOBE (Futuristic Planet - Option 1)
        // --------------------------------------------------
        const globeGroup = new THREE.Group();
        globeGroup.position.set(5.5, 0, 0);
        scene.add(globeGroup);

        // A. Holographic Latitude & Longitude Wireframe Globe
        const globeGeo = new THREE.SphereGeometry(4.8, 36, 24);
        const globeMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            wireframe: true,
            transparent: true,
            opacity: 0.35
        });
        const globeMesh = new THREE.Mesh(globeGeo, globeMat);
        globeGroup.add(globeMesh);

        // B. Inner Glowing Core Atmosphere
        const coreGeo = new THREE.SphereGeometry(4.4, 24, 24);
        const coreMat = new THREE.MeshBasicMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.18
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        globeGroup.add(coreMesh);

        // C. Equatorial Cyber Pulse Ring
        const ringGeo = new THREE.TorusGeometry(6.2, 0.12, 16, 100);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.5 });
        const equatorRing = new THREE.Mesh(ringGeo, ringMat);
        equatorRing.rotation.x = Math.PI / 2.5;
        globeGroup.add(equatorRing);

        // D. Orbiting Satellite Particles Swarm
        const particleCount = 140;
        const particleGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = 5.6 + Math.random() * 2.2;

            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = r * Math.cos(phi);
        }

        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0x00f0ff,
            size: 0.25,
            transparent: true,
            opacity: 0.8
        });
        const satellites = new THREE.Points(particleGeo, particleMat);
        globeGroup.add(satellites);

        // Dynamic Mouse Interaction Tracking
        let targetX = 0, targetY = 0;
        let mouseX = 0, mouseY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX - window.innerWidth / 2) * 0.0008;
            mouseY = (e.clientY - window.innerHeight / 2) * 0.0008;
        });

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        function animateThree() {
            requestAnimationFrame(animateThree);
            
            targetX += (mouseX - targetX) * 0.05;
            targetY += (mouseY - targetY) * 0.05;

            // Globe & Satellite Rotations
            globeMesh.rotation.y += 0.005;
            globeMesh.rotation.x += 0.001;
            equatorRing.rotation.z += 0.006;
            satellites.rotation.y -= 0.004;

            globeGroup.rotation.y = targetX * 1.8;
            globeGroup.rotation.x = targetY * 1.8;

            renderer.render(scene, camera);
        }
        animateThree();
    }

    // --------------------------------------------------
    // 10. NEON CURSOR SPOTLIGHT TRACKER (UI/UX Pro Max)
    // --------------------------------------------------
    const spotlight = document.getElementById('cursor-spotlight');
    if (spotlight) {
        let spotX = window.innerWidth / 2, spotY = window.innerHeight / 2;
        let curX = spotX, curY = spotY;

        window.addEventListener('mousemove', (e) => {
            spotX = e.clientX;
            spotY = e.clientY;
        });

        function updateSpotlight() {
            curX += (spotX - curX) * 0.12;
            curY += (spotY - curY) * 0.12;
            spotlight.style.left = `${curX}px`;
            spotlight.style.top = `${curY}px`;
            requestAnimationFrame(updateSpotlight);
        }
        updateSpotlight();
    }

    // --------------------------------------------------
    // 11. ENHANCED 3D PARALLAX TILT PHYSICS FOR CARDS
    // --------------------------------------------------
    const tiltCards = document.querySelectorAll('.service-card, .project-card, .calc-inputs-card, .calc-display-card');
    
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -12;
            const rotateY = ((x - centerX) / centerX) * 12;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(12px)`;
            card.style.borderColor = 'rgba(0, 240, 255, 0.55)';
            card.style.boxShadow = '0 20px 48px -10px rgba(0, 240, 255, 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.2)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
            card.style.borderColor = '';
            card.style.boxShadow = '';
            card.style.transition = 'all 0.5s cubic-bezier(0.2, 0, 0.2, 1)';
        });
    });
});

