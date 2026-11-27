import { Utils } from "/js/utils.js"

class Per {
    constructor() {
        this.list = document.querySelector('.user-from_list')
        this.users = this.readUsers()
        this.addUserbtn = document.querySelector('#addUserbtn')
        this.logIn = document.querySelector('#login')
        this.password = document.querySelector('#password')
        this.confirm = document.querySelector('#confirm')
        this.showPassword = document.querySelector('#showPassword')
        this.generateCheck = document.querySelector('#generate')
        this.makeAdminbtn = document.querySelector('#makeAdmin')
        this.modalGenerate = document.querySelector('#modal-generate')
        this.modal = document.querySelector('.modal')
        this.modalExite = document.querySelector('#modal-exite')
        this.modalSave = document.querySelector('#modal-save')
        this.modalLogin = document.querySelector('#modal-login')
        this.modalPassword = document.querySelector('#modal-password')
        this.modalShowPassword = document.querySelector('#modal-showPassword')
        this.modalMakeA = document.querySelector('#modal-makeAdmin')
        this.activeList = document.querySelector('#active-list')
        this.availableList = document.querySelector('#available-list')
        this.exite = document.querySelector('#exite')
    }

    readUsers() {
        try {
            const users = JSON.parse(localStorage.getItem('users'));
            return Array.isArray(users) ? users : [];
        } catch {
            return [];
        }
    }

    addList() {
        this.list.innerHTML = ''
        this.users.forEach((item) => {
            this.list.insertAdjacentHTML('afterbegin', `
                <div class="user-from-list-item" id="${item.id}">
                    <span>${item.login}</span>
                    <div class="user-from-list-item-btn">
                        <input type="button" class="list-btn delete-btn" value="delete">
                        <input type="button" class="list-btn change-btn" value="change">
                    </div>
                </div>`)
        })
    }

    addUser() {
        this.addUserbtn.addEventListener('click', () => {
            const login = this.logIn.value.trim();
            if (!login || !this.password.value || this.password.value !== this.confirm.value) {
                alert('Enter a login and matching passwords.');
                return;
            }
            if (this.users.some(user => user.login.toLowerCase() === login.toLowerCase())) {
                alert('This login is already in use.');
                return;
            }
            {
                const isAdmin = this.makeAdminbtn.checked
                const newUser = {
                    id: Date.now(),
                    login,
                    password: this.password.value,
                    status: isAdmin ? "admin" : "user",
                    canEdit: isAdmin,
                    canDelete: isAdmin,
                    canAdd: isAdmin
                }
                this.users.push(newUser)
                localStorage.setItem('users', JSON.stringify(this.users))
                this.addList()
                this.clear()
            }
        })
    }

    setupPasswordToggle(toggle, password, confirm = null) {
        toggle.addEventListener('click', (e) => {
            const type = e.target.checked ? 'text' : 'password'
            password.type = type
            if (confirm) confirm.type = type
        })
    }

    setupGenerator(toggle, password, confirm = null) {
        toggle.addEventListener('click', (e) => {
            if (e.target.checked) {
                const pass = new Utils().generatePass()
                password.value = pass
                if (confirm) confirm.value = pass
            }
        })
    }

    removeUser() {
        this.list.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-btn')) {
                const id = e.target.closest('.user-from-list-item').id
                this.users = this.users.filter(item => item.id != id)
                localStorage.setItem('users', JSON.stringify(this.users))
                this.addList()
            }
        })
    }

    showModal() {
        this.list.addEventListener('click', (e) => {
            if (e.target.classList.contains('change-btn')) {
                const id = e.target.closest('.user-from-list-item').id
                const targetUser = this.users.find(u => u.id == id)
                if (targetUser) {
                    localStorage.setItem('ChangeUser', JSON.stringify(id))
                    this.modalLogin.value = targetUser.login
                    this.modalPassword.value = targetUser.password
                    this.modalMakeA.checked = targetUser.status === 'admin'
                    this.modal.style.display = 'block'
                    this.ruler()
                }
            }
        })
    }

    saveUserChange() {
        this.modalSave.addEventListener('click', () => {
            const changeId = JSON.parse(localStorage.getItem('ChangeUser'))
            const currentUser = JSON.parse(localStorage.getItem('current'))
            this.users = this.users.map(item => {
                if (item.id == changeId) {
                    item.login = this.modalLogin.value
                    item.password = this.modalPassword.value
                    const makeAdmin = this.modalMakeA.checked;
                    item.status = makeAdmin ? 'admin' : 'user';
                    if (makeAdmin) {
                        item.canAdd = true;
                        item.canEdit = true;
                        item.canDelete = true;
                    }
                    if (currentUser && item.id == currentUser[0].id) {
                        localStorage.setItem('current', JSON.stringify([item]))
                    }
                }
                return item
            })
            localStorage.setItem('users', JSON.stringify(this.users))
            this.addList()
            this.modal.style.display = 'none'
            this.clear()
        })
    }

    ruler() {
        const changeId = JSON.parse(localStorage.getItem('ChangeUser'))
        const user = this.users.find(u => u.id == changeId)
        if (!user) return
        this.activeList.innerHTML = ''
        this.availableList.innerHTML = ''
        const perms = [
            { id: 'canAdd', label: 'Can Add', val: user.canAdd },
            { id: 'canEdit', label: 'Can Edit', val: user.canEdit },
            { id: 'canDelete', label: 'Can Delete', val: user.canDelete }
        ]
        perms.forEach(p => {
            const html = `<li class='rules' id="${p.id}" draggable="true">${p.label}</li>`
            p.val ? this.activeList.insertAdjacentHTML('afterbegin', html) 
                  : this.availableList.insertAdjacentHTML('afterbegin', html)
        })
        this.setupDragEvents()
    }

    setupDragEvents() {
        document.querySelectorAll('.rules').forEach(rule => {
            rule.addEventListener('dragstart', (e) => e.dataTransfer.setData('permId', e.target.id))
        })
    }

    dropLogic() {
        const handleDrop = (zone, state) => {
            zone.addEventListener('dragover', e => e.preventDefault())
            zone.addEventListener('drop', (e) => {
                const permId = e.dataTransfer.getData('permId')
                const changeId = JSON.parse(localStorage.getItem('ChangeUser'))
                this.users = this.users.map(u => {
                    if (u.id == changeId) {
                        u[permId] = state;
                        if (u.status !== 'admin') {
                            u.status = (u.canAdd && u.canEdit && u.canDelete) ? 'admin' : 'user';
                        }
                    }
                    return u;
                });
                localStorage.setItem('users', JSON.stringify(this.users));
                const session = JSON.parse(localStorage.getItem('current') || '[]');
                const updatedUser = this.users.find(user => user.id == changeId);
                if (updatedUser && session[0]?.id == changeId) {
                    localStorage.setItem('current', JSON.stringify([updatedUser]));
                }
                this.ruler()
            })
        }
        handleDrop(this.activeList, true)
        handleDrop(this.availableList, false)
    }

    exitLogic() {
        this.exite.addEventListener('click', () => {
            
            const changeId = localStorage.getItem('ChangeUser');
           
            window.location.href = changeId ? 'profile.html' : 'note.html';
        });
    }

    clear() {
        [this.logIn, this.password, this.confirm, this.modalLogin, this.modalPassword].forEach(i => i.value = '')
        this.password.type = 'password'
        this.confirm.type = 'password'
        this.modalPassword.type = 'password'
        this.generateCheck.checked = false;
        this.showPassword.checked = false;
        this.modalGenerate.checked = false;
        this.modalShowPassword.checked = false;
        this.makeAdminbtn.checked = false;
        this.modalMakeA.checked = false;
    }

    init() {
        this.addList()
        this.addUser()
        this.removeUser()
        this.setupGenerator(this.generateCheck, this.password, this.confirm)
        this.setupGenerator(this.modalGenerate, this.modalPassword)
        this.setupPasswordToggle(this.showPassword, this.password, this.confirm)
        this.setupPasswordToggle(this.modalShowPassword, this.modalPassword)
        this.showModal()
        this.saveUserChange()
        this.dropLogic()
        this.exitLogic()
        this.modalExite.addEventListener('click', () => this.modal.style.display = 'none')
    }
}

new Per().init()