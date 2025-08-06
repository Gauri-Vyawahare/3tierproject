let users = [];
let totalUsers = 0;
let offset = 0;
const limit = 5;
let searchTerm = '';
const API_BASE = 'http://192.168.0.146:3000';

async function fetchUsers(reset = false) {
    if (reset) {
        offset = 0;
        document.querySelector('#userTable tbody').innerHTML = '';
    }
    const res = await fetch(`${API_BASE}/users?search=${encodeURIComponent(searchTerm)}&offset=${offset}&limit=${limit}`);
    const data = await res.json();
    totalUsers = data.total;
    users = reset ? data.users : users.concat(data.users);
    const tbody = document.querySelector('#userTable tbody');
    data.users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.id}</td>
            <td><input type="text" value="${user.name}" data-id="${user.id}" class="edit-name"></td>
            <td><input type="email" value="${user.email}" data-id="${user.id}" class="edit-email"></td>
            <td>
                <button class="update-btn" data-id="${user.id}">Update</button>
                <button class="delete-btn" data-id="${user.id}">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    document.getElementById('totalUsers').textContent = `Total users: ${totalUsers}`;
    // Show or hide Load More button
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (users.length < totalUsers) {
        loadMoreBtn.style.display = 'block';
    } else {
        loadMoreBtn.style.display = 'none';
    }
}

// Initial fetch
fetchUsers(true);

document.getElementById('loadMoreBtn').onclick = function() {
    offset += limit;
    fetchUsers();
};

document.getElementById('searchBox').addEventListener('input', function(e) {
    searchTerm = e.target.value;
    users = [];
    fetchUsers(true);
});

// Modal logic
const modal = document.getElementById('userModal');
const addUserBtn = document.getElementById('addUserBtn');
const closeModal = document.getElementById('closeModal');
const userForm = document.getElementById('userForm');

addUserBtn.onclick = function() {
    modal.style.display = 'block';
}
closeModal.onclick = function() {
    modal.style.display = 'none';
    userForm.reset();
}
window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = 'none';
        userForm.reset();
    }
}

userForm.onsubmit = async function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
    });
    const result = await response.json();
    document.getElementById('message').textContent = result.message || 'User added!';
    userForm.reset();
    modal.style.display = 'none';
    users = [];
    fetchUsers(true);
};

document.querySelector('#userTable').addEventListener('click', async function(e) {
    if (e.target.classList.contains('delete-btn')) {
        const id = e.target.getAttribute('data-id');
        const response = await fetch(`${API_BASE}/users/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        document.getElementById('message').textContent = result.message;
        users = [];
        fetchUsers(true);
    } else if (e.target.classList.contains('update-btn')) {
        const id = e.target.getAttribute('data-id');
        const name = document.querySelector(`.edit-name[data-id='${id}']`).value;
        const email = document.querySelector(`.edit-email[data-id='${id}']`).value;
        const response = await fetch(`${API_BASE}/users/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });
        const result = await response.json();
        document.getElementById('message').textContent = result.message;
        users = [];
        fetchUsers(true);
    }
});