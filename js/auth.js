import { Utils } from "/js/utils.js"
import { user } from "/js/data.js";

class Auth {
    constructor() {
        this.auth = document.querySelector('.auth')
        this.register = document.querySelector('#register')
        this.signIn = document.querySelector('#signIn')
        this.signUp = document.querySelector('#signUp')
        this.logInBtn = document.querySelector('#logInBtn')
        this.confirmGroup = document.querySelector('.confirm-group')
        this.checkboxes = document.querySelector('.form-checkboxes')
        this.generateCheck = document.querySelector('#generate')
        this.logIn = document.querySelector('#login')
        this.password = document.querySelector('#password')
        this.confirm = document.querySelector('#confirm')
        this.showPassword = document.querySelector('#showPassword')
    }

    linkChange(block, value1, value2, w, h) {
        block.addEventListener('click', () => {
            this.signIn.style.display = value1
            this.register.style.display = value1
            this.signUp.style.display = value2
            this.logInBtn.style.display = value2
            this.confirmGroup.style.display = value2
            this.checkboxes.style.display = value2
            this.auth.style.height = h
            this.auth.style.width = w
            this.clear()
        })
    }

    clear() {
        this.logIn.value = ''
        this.password.value = ''
        this.confirm.value = ''
        this.generateCheck.checked = false
        this.showPassword.checked = false
        this.password.type = 'password'
        this.confirm.type = 'password'
    }

    generate() {
        this.generateCheck.addEventListener('click', (e) => {
            if (e.target.checked) {
                let pass = new Utils().generatePass()
                this.password.value = pass
                this.confirm.value = pass
            }
        })

        this.showPassword.addEventListener('click', (e) => {
            const type = e.target.checked ? 'text' : 'password'
            this.password.type = type
            this.confirm.type = type
        })
    }

    addUser() {
        if (!localStorage.getItem('users')) {
            localStorage.setItem("users", JSON.stringify(user));
        }

        this.signUp.addEventListener('click', () => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            if (users.find(u => u.login === this.logIn.value)) {
                alert("User already exists!");
                return;
            }

            if (this.password.value !== this.confirm.value || !this.logIn.value) {
                alert("Please check your input fields");
                return;
            }

            const newUser = {
                id: Date.now(),
                login: this.logIn.value,
                password: this.password.value,
                status: "user",
                canEdit: false,
                canDelete: false,
                canAdd: false
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            this.clear();
            alert("Account created! Please sign in.");
            location.reload(); 
        });
    }

    join() {
        this.signIn.addEventListener('click', () => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const foundUser = users.find(u => u.login === this.logIn.value && u.password === this.password.value);
            
            if (foundUser) {
                localStorage.setItem('current', JSON.stringify([foundUser]));
                window.location.href = '/note.html';
            } else {
                alert("Invalid login or password");
            }
        });
    }

    init() {
        this.linkChange(this.register, 'none', 'block', '350px', '450px')
        this.linkChange(this.logInBtn, 'block', 'none', '300px', '350px')
        this.generate()
        this.clear()
        this.addUser()
        this.join()
    }
}

new Auth().init()
