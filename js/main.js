/**
 * 鑫鼎铝模 - 企业官网交互逻辑
 * 建筑铝模板设计·生产·销售·租赁
 */

(function () {
    'use strict';

    // ============================================================
    // DOM 引用
    // ============================================================
    var header = document.getElementById('header');
    var nav = document.getElementById('nav');
    var menuBtn = document.getElementById('menuBtn');
    var backToTop = document.getElementById('backToTop');
    var contactForm = document.getElementById('contactForm');
    var navLinks = document.querySelectorAll('.header__nav-link');
    var statNumbers = document.querySelectorAll('.about__stat-number[data-count]');

    // ============================================================
    // 1. 导航栏滚动效果
    // ============================================================
    var SCROLL_THRESHOLD = 50;

    function updateHeader() {
        if (window.scrollY > SCROLL_THRESHOLD) {
            header.classList.add('header--scrolled');
        } else {
            header.classList.remove('header--scrolled');
        }
    }

    window.addEventListener('scroll', updateHeader, { passive: true });
    // 初始检查
    updateHeader();

    // ============================================================
    // 2. 移动端菜单
    // ============================================================
    var menuOpen = false;
    var overlayEl = null;

    function createOverlay() {
        overlayEl = document.createElement('div');
        overlayEl.className = 'header__nav-overlay';
        document.body.appendChild(overlayEl);

        overlayEl.addEventListener('click', closeMenu);
    }

    function openMenu() {
        menuOpen = true;
        nav.classList.add('header__nav--open');
        menuBtn.classList.add('header__menu-btn--open');
        if (!overlayEl) createOverlay();
        overlayEl.classList.add('header__nav-overlay--visible');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        menuOpen = false;
        nav.classList.remove('header__nav--open');
        menuBtn.classList.remove('header__menu-btn--open');
        if (overlayEl) overlayEl.classList.remove('header__nav-overlay--visible');
        document.body.style.overflow = '';
    }

    menuBtn.addEventListener('click', function () {
        if (menuOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    // 点击导航链接时关闭菜单
    navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            if (menuOpen) closeMenu();
        });
    });

    // Esc 键关闭菜单
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menuOpen) {
            closeMenu();
        }
    });

    // ============================================================
    // 3. 活跃导航链接高亮（基于滚动位置）
    // ============================================================
    var sections = [];
    navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            var target = document.getElementById(href.substring(1));
            if (target) sections.push({ link: link, section: target });
        }
    });

    function updateActiveLink() {
        var scrollPos = window.scrollY + 120;
        var activeLink = null;

        sections.forEach(function (item) {
            if (item.section.offsetTop <= scrollPos) {
                activeLink = item.link;
            }
        });

        navLinks.forEach(function (link) {
            link.classList.remove('active');
        });

        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });

    // ============================================================
    // 4. 数字递增动画
    // ============================================================
    var statsAnimated = false;

    function animateNumbers() {
        if (statsAnimated) return;
        statsAnimated = true;

        statNumbers.forEach(function (el) {
            var target = parseInt(el.getAttribute('data-count'), 10);
            var duration = 2000; // 动画持续 2 秒
            var startTime = null;
            var startVal = 0;

            function step(timestamp) {
                if (!startTime) startTime = timestamp;
                var progress = Math.min((timestamp - startTime) / duration, 1);
                // easeOutCubic
                var eased = 1 - Math.pow(1 - progress, 3);
                var current = Math.round(startVal + (target - startVal) * eased);
                el.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(step);
                } else {
                    el.textContent = target;
                }
            }

            requestAnimationFrame(step);
        });
    }

    // ============================================================
    // 5. 滚动动画 (Intersection Observer)
    // ============================================================
    function setupScrollAnimations() {
        var animatedElements = document.querySelectorAll(
            '.service-card, .about__stat-item, .section__header, .about__text, .contact__form, .contact__info-card'
        );

        animatedElements.forEach(function (el) {
            el.classList.add('animate-on-scroll');
        });

        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        // 延迟以产生级联效果
                        var el = entry.target;
                        var delay = 0;

                        if (el.classList.contains('service-card')) {
                            var cards = Array.from(document.querySelectorAll('.service-card'));
                            delay = cards.indexOf(el) * 100;
                        }
                        if (el.classList.contains('about__stat-item')) {
                            var stats = Array.from(document.querySelectorAll('.about__stat-item'));
                            delay = stats.indexOf(el) * 150;
                        }

                        setTimeout(function () {
                            el.classList.add('animated');
                        }, delay);

                        observer.unobserve(el);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );

        animatedElements.forEach(function (el) {
            observer.observe(el);
        });

        // 数字统计单独监听
        var statsSection = document.getElementById('about');
        if (statsSection) {
            var statsObserver = new IntersectionObserver(
                function (entries) {
                    if (entries[0].isIntersecting) {
                        animateNumbers();
                        statsObserver.unobserve(statsSection);
                    }
                },
                { threshold: 0.3 }
            );
            statsObserver.observe(statsSection);
        }
    }

    setupScrollAnimations();

    // ============================================================
    // 6. 表单验证
    // ============================================================
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var isValid = true;
            var nameInput = document.getElementById('name');
            var phoneInput = document.getElementById('phone');
            var emailInput = document.getElementById('email');
            var messageInput = document.getElementById('message');

            // 清除之前的错误
            clearErrors();

            // 验证姓名
            if (!nameInput.value.trim()) {
                showError(nameInput, '请输入您的姓名');
                isValid = false;
            }

            // 验证电话
            if (!phoneInput.value.trim()) {
                showError(phoneInput, '请输入您的联系电话');
                isValid = false;
            } else if (!/^[\d\-+() ]{7,20}$/.test(phoneInput.value.trim())) {
                showError(phoneInput, '请输入有效的电话号码');
                isValid = false;
            }

            // 验证邮箱（可选但如有填写需格式正确）
            if (emailInput.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
                showError(emailInput, '请输入有效的邮箱地址');
                isValid = false;
            }

            // 验证留言
            if (!messageInput.value.trim()) {
                showError(messageInput, '请输入您的需求描述');
                isValid = false;
            }

            if (isValid) {
                // 显示成功消息
                var successEl = document.getElementById('formSuccess');
                if (successEl) {
                    successEl.classList.add('form-success--visible');
                }
                contactForm.reset();

                // 3秒后隐藏成功消息
                setTimeout(function () {
                    successEl.classList.remove('form-success--visible');
                }, 5000);
            }
        });

        // 输入时清除错误
        contactForm.querySelectorAll('.form-input').forEach(function (input) {
            input.addEventListener('input', function () {
                input.classList.remove('input--error');
                var errorEl = input.parentElement.querySelector('.form-error');
                if (errorEl) errorEl.textContent = '';
            });
        });
    }

    function showError(input, message) {
        input.classList.add('input--error');
        var errorEl = input.parentElement.querySelector('.form-error');
        if (errorEl) errorEl.textContent = message;
    }

    function clearErrors() {
        contactForm.querySelectorAll('.form-input').forEach(function (input) {
            input.classList.remove('input--error');
        });
        contactForm.querySelectorAll('.form-error').forEach(function (el) {
            el.textContent = '';
        });
        var successEl = document.getElementById('formSuccess');
        if (successEl) successEl.classList.remove('form-success--visible');
    }

    // ============================================================
    // 7. 回到顶部按钮
    // ============================================================
    function updateBackToTop() {
        if (window.scrollY > 500) {
            backToTop.classList.add('back-to-top--visible');
        } else {
            backToTop.classList.remove('back-to-top--visible');
        }
    }

    window.addEventListener('scroll', updateBackToTop, { passive: true });

    backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 初始检查
    updateBackToTop();

})();
