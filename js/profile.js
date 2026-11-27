import { Utils } from "/js/utils.js";

class Profile {
    constructor() {
        this.loginInput = document.querySelector('#login');
        this.passwordInput = document.querySelector('#password');
        this.confirmInput = document.querySelector('#confirm');
        this.generateCheck = document.querySelector('#generate');
        this.showPassCheck = document.querySelector('#showPassword');
        this.saveBtn = document.querySelector('#save');
        this.exitBtn = document.querySelector('#exite');
        
        this.users = JSON.parse(localStorage.getItem('users')) || [];
        this.currentSession = JSON.parse(localStorage.getItem('current')) || [];
        
        
        this.targetUserId = localStorage.getItem('ChangeUser') 
            ? JSON.parse(localStorage.getItem('ChangeUser')) 
            : (this.currentSession[0]?.id);
    }

    loadUserData() {
        const user = this.users.find(u => u.id == this.targetUserId);
        if (user) {
            this.loginInput.value = user.login;
            this.passwordInput.value = user.password;
            this.confirmInput.value = user.password;
        }
    }

    setupControls() {
        // Password visibility
        this.showPassCheck.addEventListener('change', (e) => {
            const type = e.target.checked ? 'text' : 'password';
            this.passwordInput.type = type;
            this.confirmInput.type = type;
        });

        // Password generation
        this.generateCheck.addEventListener('change', (e) => {
            if (e.target.checked) {
                const newPass = new Utils().generatePass();
                this.passwordInput.value = newPass;
                this.confirmInput.value = newPass;
            }
        });
    }

    saveChanges() {
        this.saveBtn.addEventListener('click', () => {
            const login = this.loginInput.value.trim();
            if (!login || !this.passwordInput.value) {
                alert("Login and password cannot be empty.");
                return;
            }
            if (this.passwordInput.value !== this.confirmInput.value) {
                alert("Passwords do not match!");
                return;
            }
            if (this.users.some(u => u.id != this.targetUserId && u.login.toLowerCase() === login.toLowerCase())) {
                alert("This login is already in use.");
                return;
            }

            // Update the user in the main array
            this.users = this.users.map(u => {
                if (u.id == this.targetUserId) {
                    u.login = login;
                    u.password = this.passwordInput.value;
                }
                return u;
            });

            localStorage.setItem('users', JSON.stringify(this.users));

            // If the user edited their OWN profile, update the current session too
            if (this.currentSession[0]?.id == this.targetUserId) {
                const updatedUser = this.users.find(u => u.id == this.targetUserId);
                localStorage.setItem('current', JSON.stringify([updatedUser]));
            }

            alert("Profile updated successfully!");
        });
    }

    exit() {
        this.exitBtn.addEventListener('click', () => {
            // Clear the "editing" state so the next visit is fresh
            localStorage.removeItem('ChangeUser');
            window.location.href = 'note.html';
        });
    }

    init() {
        if (!this.targetUserId) {
            window.location.replace('/auth.html');
            return;
        }
        this.loadUserData();
        this.setupControls();
        this.saveChanges();
        this.exit();
    }
}

new Profile().init();

