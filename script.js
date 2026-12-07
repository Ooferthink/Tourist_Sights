// Load saved cart from localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Sync cart counter badge on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCountBadge();

    const searchQuery = new URLSearchParams(window.location.search).get('search');
    if (searchQuery) {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = searchQuery;
        filterServices(searchQuery);
    }
});

// Save cart to browser storage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCountBadge();
}

function updateCartCountBadge() {
    const countBadge = document.getElementById('cart-count');
    if (countBadge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countBadge.innerText = totalItems;
        countBadge.style.display = totalItems > 0 ? 'block' : 'none';
    }
}

// Add item quantity
function addToCart(serviceName, price) {
    const existingIndex = cart.findIndex(item => item.name === serviceName);
    
    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({ name: serviceName, price: price, quantity: 1 });
    }
    
    saveCart();
    
    // Notification
    showToast(serviceName + " added to your booking!");
    
    updateCartUI();
}

// Increase or decrease item quantity from inside cart
function changeQuantity(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

// Side navigation logic
function openNav() {
    document.getElementById("mySidenav").style.width = "250px";
    let mainEl = document.getElementById("main") || document.querySelector("main");
    if (mainEl) mainEl.style.marginLeft = "0";
    document.body.style.backgroundColor = "rgba(0,0,0,0.4)";
}

function closeNav() {
    document.getElementById("mySidenav").style.width = "0";
    let mainEl = document.getElementById("main") || document.querySelector("main");
    if (mainEl) mainEl.style.marginLeft = "0";
    document.body.style.backgroundColor = "white";
}

// Booking cart logic
function openCart() {
    document.getElementById("cartModal").style.display = "block";
    updateCartUI();
}

function closeCart() {
    document.getElementById("cartModal").style.display = "none";
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById("cartItems");
    const cartTotalElement = document.getElementById("cartTotal");
    
    if (!cartItemsContainer || !cartTotalElement) return;

    cartItemsContainer.innerHTML = ""; 
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p style='text-align: center; color: #666; padding: 20px 0;'>Your cart is empty.</p>";
    } else {
        cart.forEach((item, index) => {
            const itemSubtotal = item.price * item.quantity;
            total += itemSubtotal;
            
            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <strong>${item.name}</strong>
                        <div>₱${item.price.toFixed(2)} x ${item.quantity} = <strong>₱${itemSubtotal.toFixed(2)}</strong></div>
                    </div>
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="changeQuantity(${index}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQuantity(${index}, 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart(${index})">✕</button>
                    </div>
                </div>
            `;
        });
    }
    cartTotalElement.innerText = "₱" + total.toFixed(2);
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        showToast("Your cart is empty!");
    } else {
        showToast("Thank you for booking! Your travel service request is being processed.");
        cart = []; 
        saveCart();
        updateCartUI();
        closeCart();
    }
}

// Live service search filter
function filterServices(query) {
    const filter = query.toLowerCase().trim();
    const cards = document.querySelectorAll('.service-card');
    let matchingServices = 0;
    
    cards.forEach(card => {
        const titleElement = card.querySelector('.service-title');
        if (titleElement) {
            const titleText = titleElement.innerText.toLowerCase();
            if (titleText.includes(filter)) {
                card.style.display = "";
                matchingServices += 1;
            } else {
                card.style.display = "none";
            }
        }
    });

    const noResults = document.getElementById('noResults');
    if (noResults) noResults.style.display = matchingServices === 0 ? "block" : "none";
}

// Displays notification
function showToast(message) {
    const toast = document.getElementById("toast-notification");
    if (!toast) return;
    
    toast.innerText = message;
    toast.classList.add("show");
    
    // Hide the notification after 3 seconds
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// Search Modal logic
function submitSearch(event) {
    event.preventDefault();
    const query = document.getElementById('searchInput').value.trim();
    window.location.href = `services.html?search=${encodeURIComponent(query)}`;
}

function openSearch() {
    document.getElementById("searchModal").style.display = "block";
}

function closeSearch() {
    document.getElementById("searchModal").style.display = "none";
}

// Service details modal logic
const serviceDescriptions = {
    "Antipolo": "A pilgrimage destination known for its cathedral, mountain views, and local art.",
    "Baguio": "A mountain city known for its cool climate, pine forests, and scenic parks.",
    "Intramuros": "Manila's historic walled city, with colonial-era landmarks and museums.",
    "Ilocos Norte": "Explore coastal scenery, historic architecture, and the region's wind farms.",
    "Boracay": "A tropical island known for its white-sand beaches and clear waters.",
    "Palawan": "Discover limestone cliffs, lagoons, coral reefs, and island landscapes."
};

function openServiceDetails(serviceName, price) {
    const serviceModal = document.getElementById("serviceModal");
    const serviceDetails = document.getElementById("serviceDetails");
    const serviceAddButton = document.getElementById("serviceAddButton");

    if (serviceModal && serviceDetails) {
        serviceDetails.innerHTML = `
            <h3>${serviceName}</h3>
            <p>Price: ₱${price.toFixed(2)}</p>
            <p>${serviceDescriptions[serviceName] || "Discover this destination with Tourist Sights."}</p>
        `;
        if (serviceAddButton) {
            serviceAddButton.onclick = () => {
                addToCart(serviceName, price);
                closeService();
            };
        }
        serviceModal.style.display = "block";
    }
}

function closeService() {
    document.getElementById("serviceModal").style.display = "none";
}