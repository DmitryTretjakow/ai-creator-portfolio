// ============================================
// main.js для Ai-Creator
// Управление бургер-меню, каруселью и модальным окном
// ============================================
console.log('🚀 Script.js загружается...');
console.log('🔍 Текущий URL:', window.location.href);
console.log('🔍 Страница:', window.location.pathname);

// ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
let currentSlide = 0;
let carouselSlides = [];
let mediaItems = [];
let currentMediaIndex = 0;
let currentClientIndex = 0;
let clientCards, track, dots;

// ===== ФУНКЦИИ ДЛЯ БУРГЕР-МЕНЮ =====
function toggleMenu() {
    console.log('Клик по бургер-меню');
    const nav = document.querySelector('.nav');
    const menuToggle = document.querySelector('.menu-toggle');
    const body = document.body;
    
    if (!nav || !menuToggle) return;
    
    nav.classList.toggle('active');
    menuToggle.classList.toggle('active');
    
    if (nav.classList.contains('active')) {
        body.style.overflow = 'hidden';
        console.log('Меню открыто, скролл заблокирован');
    } else {
        body.style.overflow = '';
        console.log('Меню закрыто, скролл разблокирован');
    }
}

function closeMenu() {
    console.log('Закрытие меню');
    const nav = document.querySelector('.nav');
    const menuToggle = document.querySelector('.menu-toggle');
    const body = document.body;
    
    if (nav) nav.classList.remove('active');
    if (menuToggle) menuToggle.classList.remove('active');
    body.style.overflow = '';
}

// ===== ФУНКЦИИ ДЛЯ КАРУСЕЛИ =====
function initCarousel() {
    console.log('Инициализация карусели...');
    const slides = document.querySelectorAll('.work-detail .carousel-slide');
    console.log('Найдено слайдов:', slides.length);
    
    carouselSlides = slides;
    
    if (slides.length > 0) {
        slides.forEach(slide => slide.classList.remove('active'));
        slides[0].classList.add('active');
        currentSlide = 0;
        updateIndicators();
        console.log('Карусель инициализирована, текущий слайд:', currentSlide);
    } else {
        console.log('Слайды не найдены!');
    }
}

function changeSlide(direction) {
    console.log('Смена слайда, направление:', direction);
    if (carouselSlides.length === 0) {
        console.log('Нет слайдов для переключения');
        return;
    }
    
    carouselSlides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + direction + carouselSlides.length) % carouselSlides.length;
    carouselSlides[currentSlide].classList.add('active');
    updateIndicators();
}

function goToSlide(index) {
    console.log('Переход к слайду:', index);
    if (carouselSlides.length === 0) return;
    
    carouselSlides[currentSlide].classList.remove('active');
    currentSlide = index;
    carouselSlides[currentSlide].classList.add('active');
    updateIndicators();
}

function updateIndicators() {
    const indicators = document.querySelectorAll('.indicator');
    indicators.forEach((indicator, index) => {
        if (index === currentSlide) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

// ===== ФУНКЦИИ ДЛЯ МОДАЛЬНОГО ОКНА =====
function openModal(index = 0) {
    console.log('Открытие модального окна, индекс:', index);
    const modal = document.getElementById('mediaModal');
    const modalContent = document.getElementById('modalContent');
    
    if (!modal) {
        console.error('Модальное окно не найдено!');
        return;
    }
    
    const slides = document.querySelectorAll('.work-detail .carousel-slide');
    console.log('Найдено слайдов:', slides.length);
    
    mediaItems = [];
    
    slides.forEach((slide, i) => {
        const img = slide.querySelector('img');
        const video = slide.querySelector('video');
        
        if (img) {
            mediaItems.push({
                type: 'img',
                src: img.src,
                alt: img.alt || 'Image'
            });
        } else if (video) {
            mediaItems.push({
                type: 'video',
                src: video.src,
                poster: video.poster || null
            });
        }
    });
    
    if (mediaItems.length === 0) {
        console.error('Нет медиа-файлов для отображения');
        return;
    }
    
    currentMediaIndex = Math.min(index, mediaItems.length - 1);
    modalContent.innerHTML = '';
    updateModalContent();
    
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    console.log('Закрытие модального окна');
    const modal = document.getElementById('mediaModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
        
        const videos = modal.querySelectorAll('video');
        videos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });
        
        const modalContent = document.getElementById('modalContent');
        if (modalContent) modalContent.innerHTML = '';
    }
}

function updateModalContent() {
    const modalContent = document.getElementById('modalContent');
    if (!modalContent) return;
    
    const media = mediaItems[currentMediaIndex];
    if (!media) return;
    
    console.log('Обновление модального окна, индекс:', currentMediaIndex, media.type);
    
    if (media.type === 'img') {
        modalContent.innerHTML = `<img src="${media.src}" alt="${media.alt || 'Media'}" style="width: 100%; height: 100%; object-fit: contain;">`;
    } else {
        let videoPath = media.src.split('/media/')[1];
        if (videoPath) {
            const streamUrl = `/stream/${videoPath}`;
            modalContent.innerHTML = `<video src="${streamUrl}" controls style="width: 100%; height: 100%; object-fit: contain; background: black;"></video>`;
        } else {
            modalContent.innerHTML = `<video src="${media.src}" controls style="width: 100%; height: 100%; object-fit: contain; background: black;"></video>`;
        }
        
        setTimeout(() => {
            const video = modalContent.querySelector('video');
            if (video) {
                video.controls = true;
                video.play().catch(error => {
                    console.log('Автовоспроизведение не удалось:', error);
                });
            }
        }, 200);
    }
    
    updateModalIndicators();
}

function updateModalIndicators() {
    let indicators = document.querySelector('.modal__indicators');
    if (!indicators) {
        const modal = document.getElementById('mediaModal');
        if (!modal) return;
        indicators = document.createElement('div');
        indicators.className = 'modal__indicators';
        modal.appendChild(indicators);
    }
    indicators.textContent = `${currentMediaIndex + 1} / ${mediaItems.length}`;
}

function prevMedia() {
    if (mediaItems.length > 1) {
        currentMediaIndex = (currentMediaIndex - 1 + mediaItems.length) % mediaItems.length;
        updateModalContent();
    }
}

function nextMedia() {
    if (mediaItems.length > 1) {
        currentMediaIndex = (currentMediaIndex + 1) % mediaItems.length;
        updateModalContent();
    }
}

// ===== ФУНКЦИИ ДЛЯ ЛАЙКОВ =====
function getCSRFToken() {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, 'csrftoken'.length + 1) === ('csrftoken' + '=')) {
                cookieValue = decodeURIComponent(cookie.substring('csrftoken'.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

function likeWork(workId) {
    console.log('Лайк работы ID:', workId);
    
    const likeSpan = document.querySelector(`#like-count-${workId}`);
    if (!likeSpan) {
        alert('Элемент не найден');
        return;
    }
    
    const csrftoken = getCSRFToken();
    console.log('CSRF токен:', csrftoken);
    
    if (!csrftoken) {
        alert('CSRF токен не найден! Обновите страницу.');
        return;
    }
    
    fetch(`/like/${workId}/`, {
        method: 'POST',
        headers: {
            'X-CSRFToken': csrftoken,
            'Content-Type': 'application/json',
        },
        credentials: 'same-origin'
    })
    .then(response => {
        console.log('Статус:', response.status);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        console.log('Ответ:', data);
        if (data.success) {
            likeSpan.textContent = data.likes;
            
            likeSpan.style.color = '#e74c3c';
            likeSpan.style.fontSize = '1.3em';
            setTimeout(() => {
                likeSpan.style.color = '';
                likeSpan.style.fontSize = '';
            }, 300);
        } else {
            alert('Ошибка: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Ошибка:', error);
        alert('Не удалось поставить лайк. Ошибка: ' + error.message);
    });
}

function likeWorkFromCard(workId, element, event) {
    console.log('Лайк работы из карточки ID:', workId);
    
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    const likeCount = element.querySelector('.like-count');
    if (!likeCount) return;
    
    const csrftoken = getCSRFToken();
    
    fetch(`/like/${workId}/`, {
        method: 'POST',
        headers: {
            'X-CSRFToken': csrftoken,
            'Content-Type': 'application/json',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            likeCount.textContent = data.likes;
            
            likeCount.style.transition = 'transform 0.3s ease';
            likeCount.style.transform = 'scale(1.3)';
            setTimeout(() => {
                likeCount.style.transform = 'scale(1)';
            }, 300);
            
            element.style.color = '#e74c3c';
            setTimeout(() => {
                element.style.color = '';
            }, 500);
        }
    })
    .catch(error => {
        console.error('Ошибка при добавлении лайка:', error);
        alert('Не удалось поставить лайк. Попробуйте еще раз.');
    });
}

// ===== ФУНКЦИЯ ДЛЯ ВИДЕО НА СТРАНИЦЕ ABOUT =====
function playVideo(thumbnail) {
    console.log('Клик по видео, запуск воспроизведения');
    
    const videoCard = thumbnail.closest('.video-card');
    const videoPlayer = videoCard.querySelector('.video-player');
    const videoThumbnail = videoCard.querySelector('.video-thumbnail');
    
    if (!videoPlayer || !videoThumbnail) {
        console.error('Элементы видео не найдены');
        return;
    }
    
    videoThumbnail.style.display = 'none';
    videoPlayer.style.display = 'block';
    
    videoPlayer.play()
        .then(() => console.log('Видео воспроизводится'))
        .catch(error => {
            console.log('Ошибка воспроизведения:', error);
            const playButton = document.createElement('button');
            playButton.textContent = '▶ Воспроизвести';
            playButton.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                padding: 12px 24px;
                background: rgba(102, 126, 234, 0.9);
                color: white;
                border: none;
                border-radius: 30px;
                cursor: pointer;
                z-index: 100;
            `;
            playButton.onclick = function(e) {
                e.stopPropagation();
                videoPlayer.play();
                this.remove();
            };
            videoCard.appendChild(playButton);
        });
}

// ===== КАРУСЕЛЬ ЗАКАЗЧИКОВ =====
function initClientsCarousel() {
    console.log('Инициализация карусели заказчиков');
    
    clientCards = document.querySelectorAll('.client-card');
    track = document.getElementById('clientsTrack');
    dots = document.querySelectorAll('.dot');
    
    if (!track || clientCards.length === 0) {
        console.log('Карусель заказчиков не найдена на этой странице');
        return;
    }
    
    console.log('Найдено карточек:', clientCards.length);
    
    // Функция для определения количества карточек на экране
    window.getCardsPerView = function() {
        if (window.innerWidth <= 576) return 1;      // Телефоны
        if (window.innerWidth <= 768) return 2;      // Планшеты
        return 3;                                     // Десктоп
    };
    
    // Функция для обновления количества точек
    function updateDotsCount() {
        const cardsPerView = window.getCardsPerView();
        const totalCards = clientCards.length;
        const totalDots = Math.ceil(totalCards / cardsPerView);
        
        const dotsContainer = document.querySelector('.carousel-dots');
        if (!dotsContainer) return;
        
        dotsContainer.innerHTML = '';
        
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('span');
            dot.className = 'dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('onclick', `goToClient(${i})`);
            dotsContainer.appendChild(dot);
        }
        
        dots = document.querySelectorAll('.dot');
        currentClientIndex = 0;
    }
    
    // Функция обновления активной точки
    window.updateActiveDot = function() {
        if (!track) return;
        
        const scrollPosition = track.scrollLeft;
        const cardWidth = track.querySelector('.client-card')?.offsetWidth || 200;
        const gap = 20;
        const cardsPerView = window.getCardsPerView();
        const newIndex = Math.round(scrollPosition / ((cardWidth + gap) * cardsPerView));
        
        if (newIndex !== currentClientIndex && newIndex >= 0 && newIndex < dots.length) {
            currentClientIndex = newIndex;
            updateDots(newIndex);
        }
    };
    
    // Функция прокрутки
    window.scrollClients = function(direction) {
        if (!track) {
            console.error('Трек не найден');
            return;
        }
        
        const cardWidth = track.querySelector('.client-card')?.offsetWidth || 200;
        const gap = 20;
        const cardsPerView = window.getCardsPerView();
        const scrollAmount = (cardWidth + gap) * cardsPerView * direction;
        const maxScroll = track.scrollWidth - track.clientWidth;
        
        let newScrollLeft = track.scrollLeft + scrollAmount;
        
        // Ограничиваем прокрутку
        if (newScrollLeft < 0) newScrollLeft = 0;
        if (newScrollLeft > maxScroll) newScrollLeft = maxScroll;
        
        track.scrollTo({
            left: newScrollLeft,
            behavior: 'smooth'
        });
        
        setTimeout(window.updateActiveDot, 300);
    };
    
    // Функция перехода к конкретному индексу
    window.goToClient = function(index) {
        if (!track) return;
        
        const cardWidth = track.querySelector('.client-card')?.offsetWidth || 200;
        const gap = 20;
        const cardsPerView = window.getCardsPerView();
        const scrollTo = index * (cardWidth + gap) * cardsPerView;
        
        track.scrollTo({
            left: scrollTo,
            behavior: 'smooth'
        });
        
        currentClientIndex = index;
        updateDots(index);
    };
    
    function updateDots(index) {
        if (!dots) return;
        
        dots.forEach((dot, i) => {
            if (i === index) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    // Инициализация
    updateDotsCount();
    track.addEventListener('scroll', window.updateActiveDot);
    
    // Обновляем при изменении размера окна
    window.addEventListener('resize', function() {
        updateDotsCount();
        track.scrollTo({ left: 0, behavior: 'auto' });
        currentClientIndex = 0;
        updateDots(0);
    });
}

// ===== ФУНКЦИЯ ОТПРАВКИ СООБЩЕНИЯ (ГЛОБАЛЬНАЯ) =====
function sendMessage(event) {
    event.preventDefault();
    console.log('📤 Функция sendMessage вызвана!');
    
    // Получаем элементы формы
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');
    const originalButtonText = submitBtn.querySelector('.btn-text').textContent;
    
    // Получаем данные из формы
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const message = document.getElementById('message').value.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    
    console.log('📝 Данные:', { name, email, phone, message });
    
    // Валидация
    if (!name || !email || !phone || !message) {
        showFormStatus('❌ Заполните все поля!', 'error');
        return;
    }
    
    if (name.length < 2) {
        showFormStatus('❌ Имя должно содержать минимум 2 символа', 'error');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showFormStatus('❌ Введите корректный email', 'error');
        return;
    }
    
    if (phoneDigits.length < 11) { // +7 и 10 цифр = 11 цифр
        showFormStatus('❌ Введите полный номер телефона (10 цифр после +7)', 'error');
        return;
    }
    
    if (message.length < 10) {
        showFormStatus('❌ Сообщение должно содержать минимум 10 символов', 'error');
        return;
    }
    
    // Блокируем кнопку
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Отправка...';
    
    // Получаем CSRF токен
    const csrftoken = getCSRFToken();
    console.log('🔑 CSRF токен:', csrftoken);
    
    // Отправляем данные
    fetch('/send-message/', {
        method: 'POST',
        headers: {
            'X-CSRFToken': csrftoken,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            name: name,
            email: email,
            phone: phone,
            message: message
        })
    })
    .then(response => {
        console.log('📥 Статус ответа:', response.status);
        return response.json();
    })
    .then(data => {
        console.log('📦 Данные ответа:', data);
        
        if (data.success) {
            showFormStatus('✅ ' + data.message, 'success');
            form.reset();
            document.getElementById('charCount').textContent = '0';
            
            // Сбрасываем телефон на +7 после очистки
            const phoneInput = document.getElementById('phone');
            if (phoneInput) phoneInput.value = '+7 ';
        } else {
            showFormStatus('❌ ' + (data.message || 'Ошибка отправки'), 'error');
        }
    })
    .catch(error => {
        console.error('❌ Ошибка:', error);
        showFormStatus('❌ Ошибка соединения с сервером', 'error');
    })
    .finally(() => {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = originalButtonText;
    });
}

// ===== МАСКА ДЛЯ ТЕЛЕФОНА =====
function initPhoneMask() {
    const phoneInput = document.getElementById('phone');
    if (!phoneInput) return;
    
    // Устанавливаем начальное значение +7
    if (!phoneInput.value) {
        phoneInput.value = '+7 ';
    }
    
    phoneInput.addEventListener('input', function(e) {
        let value = this.value.replace(/[^\d]/g, ''); // Удаляем всё кроме цифр
        
        if (value.length === 0) {
            this.value = '+7 ';
            return;
        }
        
        // Форматируем: +7 999 999-99-99
        let formattedValue = '+7';
        
        if (value.length > 1) {
            formattedValue += ' ' + value.substring(1, 4);
        }
        if (value.length >= 5) {
            formattedValue += ' ' + value.substring(4, 7);
        }
        if (value.length >= 8) {
            formattedValue += '-' + value.substring(7, 9);
        }
        if (value.length >= 10) {
            formattedValue += '-' + value.substring(9, 11);
        }
        
        this.value = formattedValue;
        
        // Ограничиваем длину
        if (this.value.length > 16) {
            this.value = this.value.substring(0, 16);
        }
    });
    
    // Обработка клавиш
    phoneInput.addEventListener('keydown', function(e) {
        const allowedKeys = [
            'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 
            'ArrowUp', 'ArrowDown', 'Tab', 'Home', 'End'
        ];
        
        if (allowedKeys.includes(e.key)) return;
        
        if (e.ctrlKey && ['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) return;
        
        if (!/^\d$/.test(e.key)) {
            e.preventDefault();
        }
    });
    
    // При потере фокуса
    phoneInput.addEventListener('blur', function() {
        const digits = this.value.replace(/\D/g, '');
        if (digits.length < 11) {
            this.value = '+7 ';
        }
    });
}

// ===== ВСПОМОГАТЕЛЬНАЯ ФУНКЦИЯ ДЛЯ СТАТУСА =====
function showFormStatus(message, type) {
    const formStatus = document.getElementById('formStatus');
    formStatus.textContent = message;
    formStatus.className = `form-status ${type}`;
    formStatus.style.display = 'block';
    
    if (type === 'success') {
        setTimeout(() => {
            formStatus.style.display = 'none';
        }, 5000);
    }
}

// ===== ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔥 DOM загружен - инициализация...');
    
    // Бургер-меню
    const menuToggle = document.querySelector('.menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMenu);
    }
    
    // Закрытие меню по клику на ссылку
    document.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });
    
    // Закрытие меню при ресайзе
    window.addEventListener('resize', function() {
        const nav = document.querySelector('.nav');
        if (window.innerWidth > 768 && nav?.classList.contains('active')) {
            closeMenu();
        }
    });
    
    // Инициализация карусели работ
    if (document.querySelector('.work-detail .carousel-container')) {
        setTimeout(initCarousel, 100);
    }
    
    // Инициализация карусели заказчиков
    setTimeout(initClientsCarousel, 200);
    
    // Инициализация маски телефона
    initPhoneMask();

    // Счетчик символов
    console.log('🔍 Инициализация счетчика символов...');
    const messageField = document.getElementById('message');
    const charCountSpan = document.getElementById('charCount');
    const maxLength = 1000;
    
    if (messageField && charCountSpan) {
        console.log('✅ Счетчик символов НАЙДЕН');
        
        function updateCharCounter() {
            const currentLength = messageField.value.length;
            charCountSpan.textContent = currentLength;
            
            if (currentLength >= maxLength) {
                charCountSpan.style.color = '#c0392b';
                charCountSpan.style.fontWeight = 'bold';
            } else if (currentLength > maxLength * 0.9) {
                charCountSpan.style.color = '#e74c3c';
                charCountSpan.style.fontWeight = 'normal';
            } else if (currentLength > maxLength * 0.7) {
                charCountSpan.style.color = '#f39c12';
                charCountSpan.style.fontWeight = 'normal';
            } else {
                charCountSpan.style.color = '#667eea';
                charCountSpan.style.fontWeight = 'normal';
            }
        }
        
        messageField.addEventListener('input', updateCharCounter);
        updateCharCounter();
        console.log('✅ Счетчик символов готов');
    } else {
        console.log('❌ Счетчик символов НЕ НАЙДЕН');
    }
});

// Динамическая инициализация при клике на карточку
document.addEventListener('click', function(e) {
    if (e.target.closest('.work-card')) {
        console.log('Клик по карточке работы');
        setTimeout(initCarousel, 300);
    }
});

// Закрытие модального окна по ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modal = document.getElementById('mediaModal');
        if (modal?.classList.contains('show')) {
            closeModal();
        }
    }
});

console.log('🎉 Script.js полностью загружен и готов к работе!');