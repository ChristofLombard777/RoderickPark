// Multi-step form functionality
let currentStep = 1;
let selectedUserType = '';

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    initializeScrollEffects();
    initializeMedia();
});

// Form initialization
function initializeMedia() {
    const userTypeButtons = document.querySelectorAll('.user-type-btn');
    const form = document.getElementById('investmentForm');
    const nextButtons = document.querySelectorAll('.next-step');
    
    // User type selection
{{ ... }}
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const imgObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                const ds = img.getAttribute('data-src');
                if (ds) img.src = ds;
                img.addEventListener('load', () => {
                    hideSiblingPlaceholder(img);
                    observer.unobserve(img);
                });
                img.removeAttribute('data-src');
            }
        });
    }, { rootMargin: '0px 0px 200px 0px', threshold: 0.01 });
    
    // Observe all glass cards for animation
    document.querySelectorAll('.glass-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
{{ ... }}
        observer.observe(card);
    });
}

// Utility functions
function scrollToForm() {
    const form = document.getElementById('lead-form');
    if (form) {
        form.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function bookCall() {
    // In a real implementation, this would open a calendar booking widget
    // For now, we'll show an alert with contact information
    alert(`To book a call or site visit, please contact:\n\nDaniel Lombard\nPhone: +27 82 425 6835\nEmail: daniel@assistgroup.co.za\n\nOr submit the form above and we'll contact you within 24 hours.`);
}

// Add smooth hover effects to buttons
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn, .user-type-btn');
    
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.01)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
});

// Form validation
function validateForm() {
    const requiredFields = document.querySelectorAll('input[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#ff4444';
            isValid = false;
        } else {
            field.style.borderColor = 'var(--glass-border)';
        }
    });
    
    return isValid;
}

// Email validation
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation (South African format)
function validatePhone(phone) {
    const phoneRegex = /^(\+27|0)[0-9]{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Add real-time validation
document.addEventListener('DOMContentLoaded', function() {
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.style.borderColor = '#ff4444';
                showFieldError(this, 'Please enter a valid email address');
            } else {
                this.style.borderColor = 'var(--glass-border)';
                hideFieldError(this);
            }
        });
    }
    
    if (phoneInput) {
        phoneInput.addEventListener('blur', function() {
            if (this.value && !validatePhone(this.value)) {
                this.style.borderColor = '#ff4444';
                showFieldError(this, 'Please enter a valid South African phone number');
            } else {
                this.style.borderColor = 'var(--glass-border)';
                hideFieldError(this);
            }
        });
    }
});

function showFieldError(field, message) {
    hideFieldError(field); // Remove existing error
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.style.color = '#ff4444';
    errorDiv.style.fontSize = '0.8rem';
    errorDiv.style.marginTop = '0.25rem';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

function hideFieldError(field) {
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add scroll-based header effects (if header is added later)
const debouncedScroll = debounce(() => {
    const scrolled = window.scrollY > 100;
    // Add any scroll-based effects here
}, 10);

window.addEventListener('scroll', debouncedScroll);
