/**
 * ADV_SARASTE - User Data Fetching Application (Redesigned)
 * Fetches user data from JSONPlaceholder API with search, filter, and sort capabilities
 * Uses async/await with comprehensive error handling
 */

// Application State
const AppState = {
    users: [],
    filteredUsers: [],
    isLoading: false,
    searchTerm: '',
    sortBy: 'name'
};

// DOM Elements
const DOM = {
    fetchButton: null,
    searchInput: null,
    sortSelect: null,
    loadingElement: null,
    errorElement: null,
    userContainer: null,
    userCount: null
};

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 ADV_PAPAGAYO Application Started (Redesigned)');
    initializeApp();
});

/**
 * Initialize the application
 */
function initializeApp() {
    cacheDOMElements();
    attachEventListeners();
}

/**
 * Cache DOM element references
 */
function cacheDOMElements() {
    DOM.fetchButton = document.getElementById('fetchUsersBtn');
    DOM.searchInput = document.getElementById('searchInput');
    DOM.sortSelect = document.getElementById('sortSelect');
    DOM.loadingElement = document.getElementById('loading');
    DOM.errorElement = document.getElementById('errorMessage');
    DOM.userContainer = document.getElementById('userContainer');
    DOM.userCount = document.getElementById('userCount');
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
    DOM.fetchButton.addEventListener('click', fetchAndDisplayUsers);
    
    // Debounced search
    let searchTimeout;
    DOM.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            AppState.searchTerm = e.target.value.toLowerCase().trim();
            filterAndSortUsers();
        }, 300);
    });
    
    // Sort change handler
    DOM.sortSelect.addEventListener('change', (e) => {
        AppState.sortBy = e.target.value;
        filterAndSortUsers();
    });
}

/**
 * Main function to fetch and display user data
 */
async function fetchAndDisplayUsers() {
    // Show loading, hide previous results/errors
    showLoading();
    hideError();
    clearContainer();

    try {
        console.log('📡 Fetching users from API...');
        
        // Disable button during fetch
        setButtonLoading(true);
        
        // Fetch user data from the API
        const users = await fetchUsers();
        
        // Update application state
        AppState.users = users;
        
        // Apply current filters and sorting
        filterAndSortUsers();
        
        console.log(`✅ Successfully fetched ${users.length} users`);
        
    } catch (error) {
        console.error('❌ Error in fetchAndDisplayUsers:', error);
        handleError(error);
    } finally {
        // Hide loading indicator
        hideLoading();
        setButtonLoading(false);
    }
}

/**
 * Fetches user data from the JSONPlaceholder API
 * @returns {Promise<Array>} Array of user objects
 * @throws {Error} If the network request fails or response is not OK
 */
async function fetchUsers() {
    const apiUrl = 'https://jsonplaceholder.typicode.com/users';
    
    try {
        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        const response = await fetch(apiUrl, {
            signal: controller.signal,
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });
        
        clearTimeout(timeoutId);
        
        // Check if response is successful
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const users = await response.json();
        
        // Validate data format
        if (!Array.isArray(users)) {
            throw new Error('Invalid data format: Expected an array of users');
        }
        
        return users;
        
    } catch (error) {
        // Handle specific error types
        if (error.name === 'AbortError') {
            throw new Error('Request timeout: The server took too long to respond');
        } else if (error.name === 'TypeError') {
            throw new Error('Network error: Please check your internet connection');
        } else {
            throw new Error(`Failed to fetch users: ${error.message}`);
        }
    }
}

/**
 * Filter and sort users based on current state
 */
function filterAndSortUsers() {
    let filtered = [...AppState.users];
    
    // Apply search filter
    if (AppState.searchTerm) {
        filtered = filtered.filter(user => {
            const name = user.name?.toLowerCase() || '';
            const email = user.email?.toLowerCase() || '';
            const city = user.address?.city?.toLowerCase() || '';
            const username = user.username?.toLowerCase() || '';
            
            return name.includes(AppState.searchTerm) ||
                   email.includes(AppState.searchTerm) ||
                   city.includes(AppState.searchTerm) ||
                   username.includes(AppState.searchTerm);
        });
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
        let valueA, valueB;
        
        switch (AppState.sortBy) {
            case 'name':
                valueA = a.name?.toLowerCase() || '';
                valueB = b.name?.toLowerCase() || '';
                break;
            case 'city':
                valueA = a.address?.city?.toLowerCase() || '';
                valueB = b.address?.city?.toLowerCase() || '';
                break;
            case 'email':
                valueA = a.email?.toLowerCase() || '';
                valueB = b.email?.toLowerCase() || '';
                break;
            default:
                return 0;
        }
        
        return valueA.localeCompare(valueB);
    });
    
    AppState.filteredUsers = filtered;
    
    // Update UI
    displayUsers(filtered);
    updateUserCount(filtered.length);
}

/**
 * Display users in the container
 * @param {Array} users - Array of user objects to display
 */
function displayUsers(users) {
    clearContainer();
    
    if (!users || users.length === 0) {
        showNoResultsMessage();
        return;
    }
    
    // Create document fragment for better performance
    const fragment = document.createDocumentFragment();
    
    // Create a card for each user with staggered animation
    users.forEach((user, index) => {
        const userCard = createUserCard(user);
        userCard.style.animationDelay = `${index * 0.05}s`;
        fragment.appendChild(userCard);
    });
    
    DOM.userContainer.appendChild(fragment);
    
    console.log(`👥 Displayed ${users.length} users`);
}

/**
 * Creates a formatted card element for a single user
 * @param {Object} user - User object containing user details
 * @returns {HTMLElement} Card element with user information
 */
function createUserCard(user) {
    const card = document.createElement('div');
    card.className = 'user-card';
    
    // Add user ID badge
    const userId = document.createElement('span');
    userId.className = 'user-id';
    userId.textContent = `ID: ${user.id || 'N/A'}`;
    card.appendChild(userId);
    
    // Extract user information with fallbacks
    const name = user.name || 'Name not available';
    const email = user.email || 'Email not available';
    const city = user.address?.city || 'City not available';
    const username = user.username || 'Username not available';
    
    // Create card content
    const nameElement = document.createElement('h3');
    nameElement.textContent = escapeHTML(name);
    
    const emailElement = document.createElement('p');
    emailElement.innerHTML = `<span class="icon">📧</span> ${escapeHTML(email)}`;
    
    const cityElement = document.createElement('p');
    cityElement.innerHTML = `<span class="icon">🏙️</span> ${escapeHTML(city)}`;
    
    const usernameElement = document.createElement('p');
    usernameElement.innerHTML = `<span class="icon">🔰</span> ${escapeHTML(username)}`;
    
    // Append all elements
    card.appendChild(nameElement);
    card.appendChild(emailElement);
    card.appendChild(cityElement);
    card.appendChild(usernameElement);
    
    return card;
}

/**
 * Update user count display
 * @param {number} count - Number of users
 */
function updateUserCount(count) {
    const text = count === 1 ? '1 user found' : `${count} users found`;
    DOM.userCount.textContent = text;
}

/**
 * Show loading indicator with skeleton animation
 */
function showLoading() {
    AppState.isLoading = true;
    DOM.loadingElement.classList.remove('hidden');
}

function hideLoading() {
    AppState.isLoading = false;
    DOM.loadingElement.classList.add('hidden');
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showError(message) {
    DOM.errorElement.textContent = message;
    DOM.errorElement.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    DOM.errorElement.classList.add('hidden');
}

/**
 * Clear the user container
 */
function clearContainer() {
    DOM.userContainer.innerHTML = '';
}

/**
 * Show no results message
 */
function showNoResultsMessage() {
    DOM.userContainer.innerHTML = '<p class="no-results">No users match your search criteria.</p>';
    updateUserCount(0);
}

/**
 * Handle button loading state
 * @param {boolean} isLoading - Whether the button is in loading state
 */
function setButtonLoading(isLoading) {
    if (isLoading) {
        DOM.fetchButton.disabled = true;
        DOM.fetchButton.classList.add('loading');
        DOM.fetchButton.querySelector('.btn-text').textContent = 'Loading...';
    } else {
        DOM.fetchButton.disabled = false;
        DOM.fetchButton.classList.remove('loading');
        DOM.fetchButton.querySelector('.btn-text').textContent = 'Fetch Users';
    }
}

/**
 * Handles errors by displaying them to the user
 * @param {Error} error - The error object to handle
 */
function handleError(error) {
    let userMessage = 'An unexpected error occurred. Please try again.';
    
    if (error.message.includes('Failed to fetch') || error.message.includes('Network error')) {
        userMessage = 'Unable to connect to the server. Please check your internet connection.';
    } else if (error.message.includes('HTTP')) {
        userMessage = 'Server error. Please try again later.';
    } else if (error.message.includes('timeout')) {
        userMessage = 'Request timed out. Please check your connection and try again.';
    }
    
    showError(`⚠️ ${userMessage}`);
    console.error('Technical details:', error);
}

/**
 * Escape HTML special characters to prevent XSS attacks
 * @param {string} unsafe - The unsafe string to escape
 * @returns {string} Escaped safe string
 */
function escapeHTML(unsafe) {
    if (!unsafe) return '';
    
    return String(unsafe)
        .replace(/&/g, '&amp;')
        .replace(/</g, '<')
        .replace(/>/g, '>')
        .replace(/"/g, '"')
        .replace(/'/g, '&#039;')
        .replace(/`/g, '&#96;')
        .replace(/\//g, '&#47;');
}
